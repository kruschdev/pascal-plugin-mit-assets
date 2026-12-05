/**
 * Clean-room MIT procedural PCM Float32 DSP audio synthesizer & WAV encoder
 * for all 38 Pascal Editor SFX cues (`MIT_SFX_SPECS`).
 *
 * Purity invariant: ZERO imports from react, three, @pascal-app/*, next, or node:*.
 * Pure deterministic TypeScript math and typed arrays.
 */

export type SynthesizedSfx = {
  readonly id: string
  readonly samples: Float32Array
  readonly sampleRate: number
  readonly durationSec: number
  readonly peak: number
  readonly rms: number
}

const TWO_PI = Math.PI * 2

// ---------------------------------------------------------------------------
// Deterministic PRNG & Math Helpers
// ---------------------------------------------------------------------------

function hashString32(str: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

function createMulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function expLerp(a: number, b: number, t: number): number {
  if (a <= 0 || b <= 0) return lerp(a, b, t)
  return a * Math.pow(b / a, t)
}

// ---------------------------------------------------------------------------
// Biquad IIR Filter (Audio EQ Cookbook, RBJ)
// ---------------------------------------------------------------------------

type BiquadType = 'lowpass' | 'highpass' | 'bandpass'

function applyBiquad(
  input: Float32Array,
  sampleRate: number,
  type: BiquadType,
  cutoffHz: number,
  q: number,
): Float32Array {
  const f = clamp(cutoffHz, 20, sampleRate * 0.45)
  const qSafe = clamp(q, 0.2, 20)
  const w0 = (TWO_PI * f) / sampleRate
  const cosW0 = Math.cos(w0)
  const sinW0 = Math.sin(w0)
  const alpha = sinW0 / (2 * qSafe)

  let b0 = 0
  let b1 = 0
  let b2 = 0
  const a0 = 1 + alpha
  const a1 = -2 * cosW0
  const a2 = 1 - alpha

  if (type === 'lowpass') {
    b0 = (1 - cosW0) * 0.5
    b1 = 1 - cosW0
    b2 = (1 - cosW0) * 0.5
  } else if (type === 'highpass') {
    b0 = (1 + cosW0) * 0.5
    b1 = -(1 + cosW0)
    b2 = (1 + cosW0) * 0.5
  } else {
    // Constant 0 dB peak gain bandpass
    b0 = alpha
    b1 = 0
    b2 = -alpha
  }

  const nb0 = b0 / a0
  const nb1 = b1 / a0
  const nb2 = b2 / a0
  const na1 = a1 / a0
  const na2 = a2 / a0

  const out = new Float32Array(input.length)
  let x1 = 0
  let x2 = 0
  let y1 = 0
  let y2 = 0

  for (let i = 0; i < input.length; i++) {
    const x0 = input[i] ?? 0
    const y0 = nb0 * x0 + nb1 * x1 + nb2 * x2 - na1 * y1 - na2 * y2
    out[i] = y0
    x2 = x1
    x1 = x0
    y2 = y1
    y1 = y0
  }
  return out
}

/**
 * Time-varying Chamberlin state-variable filter for smooth swept whooshes.
 */
function applySweptSvf(
  input: Float32Array,
  sampleRate: number,
  mode: 'lowpass' | 'bandpass' | 'highpass',
  freqFn: (progress: number) => number,
  q: number,
): Float32Array {
  const len = input.length
  const out = new Float32Array(len)
  const damp = 1 / clamp(q, 0.55, 12)
  let lp = 0
  let bp = 0
  const invLen = len > 1 ? 1 / (len - 1) : 1

  for (let i = 0; i < len; i++) {
    const fHz = clamp(freqFn(i * invLen), 30, sampleRate * 0.28)
    // 2x oversampled step for unconditional stability across sweeps
    const f = 2 * Math.sin((Math.PI * fHz) / (sampleRate * 2))
    const x = input[i] ?? 0
    let hp = 0
    for (let s = 0; s < 2; s++) {
      hp = x - lp - damp * bp
      bp += f * hp
      lp += f * bp
    }
    out[i] = mode === 'lowpass' ? lp : mode === 'highpass' ? hp : bp
  }
  return out
}

// ---------------------------------------------------------------------------
// Core Synthesis Primitives
// ---------------------------------------------------------------------------

type ToneOptions = {
  startSec: number
  durSec: number
  freqStart: number
  freqEnd?: number
  amp: number
  attackSec?: number
  decayTau?: number
  harmonics?: readonly [number, number][]
  expPitch?: boolean
}

function addTone(buf: Float32Array, sampleRate: number, opts: ToneOptions): void {
  const startIdx = Math.max(0, Math.round(opts.startSec * sampleRate))
  const count = Math.max(1, Math.round(opts.durSec * sampleRate))
  const endIdx = Math.min(buf.length, startIdx + count)
  const freqEnd = opts.freqEnd ?? opts.freqStart
  const attackSec = opts.attackSec ?? Math.min(0.002, opts.durSec * 0.12)
  const decayTau = opts.decayTau ?? opts.durSec * 0.32
  const expPitch = opts.expPitch ?? true
  const harmonics = opts.harmonics ?? []

  let phase = 0
  for (let i = startIdx; i < endIdx; i++) {
    const localIdx = i - startIdx
    const t = localIdx / sampleRate
    const p = count > 1 ? localIdx / (count - 1) : 0
    const freq = expPitch ? expLerp(opts.freqStart, freqEnd, p) : lerp(opts.freqStart, freqEnd, p)
    phase += (TWO_PI * freq) / sampleRate

    let env = 1
    if (attackSec > 0 && t < attackSec) {
      env = 0.5 - 0.5 * Math.cos((Math.PI * t) / attackSec)
    }
    env *= Math.exp(-t / Math.max(1e-4, decayTau))
    // Smooth tail taper over final 12% of segment so tone ends cleanly at 0
    if (p > 0.88) {
      const tail = (1 - p) / 0.12
      env *= 0.5 - 0.5 * Math.cos(Math.PI * tail)
    }

    let sig = Math.sin(phase)
    for (let h = 0; h < harmonics.length; h++) {
      const pair = harmonics[h]
      if (!pair) continue
      const mult = pair[0]
      const hAmp = pair[1]
      // Higher partials decay slightly faster for organic acoustic warmth
      const partialDecay = Math.exp((-t * (mult - 1) * 0.6) / Math.max(1e-4, decayTau))
      sig += Math.sin(phase * mult) * hAmp * partialDecay
    }

    buf[i] = (buf[i] ?? 0) + sig * opts.amp * env
  }
}

type NoiseBurstOptions = {
  startSec: number
  durSec: number
  filterType: BiquadType
  freqStart: number
  freqEnd?: number
  q?: number
  amp: number
  attackSec?: number
  releaseSec?: number
  decayTau?: number
  bellEnvelope?: boolean
}

function addNoiseBurst(
  buf: Float32Array,
  rng: () => number,
  sampleRate: number,
  opts: NoiseBurstOptions,
): void {
  const startIdx = Math.max(0, Math.round(opts.startSec * sampleRate))
  const count = Math.max(2, Math.round(opts.durSec * sampleRate))
  const raw = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    raw[i] = rng() * 2 - 1
  }

  const q = opts.q ?? 1.5
  const freqEnd = opts.freqEnd ?? opts.freqStart
  const filtered =
    Math.abs(freqEnd - opts.freqStart) > 1
      ? applySweptSvf(raw, sampleRate, opts.filterType, (p) => expLerp(opts.freqStart, freqEnd, p), q)
      : applyBiquad(raw, sampleRate, opts.filterType, opts.freqStart, q)

  const attackSec = opts.attackSec ?? Math.min(0.002, opts.durSec * 0.15)
  const releaseSec = opts.releaseSec ?? Math.min(0.012, opts.durSec * 0.35)
  const endIdx = Math.min(buf.length, startIdx + count)

  for (let i = startIdx; i < endIdx; i++) {
    const localIdx = i - startIdx
    const t = localIdx / sampleRate
    const p = count > 1 ? localIdx / (count - 1) : 0
    let env = 1
    if (opts.bellEnvelope) {
      env = Math.sin(Math.PI * p)
      env *= env
    } else {
      if (attackSec > 0 && t < attackSec) {
        env *= 0.5 - 0.5 * Math.cos((Math.PI * t) / attackSec)
      }
      if (opts.decayTau !== undefined) {
        env *= Math.exp(-t / Math.max(1e-4, opts.decayTau))
      }
      const rem = opts.durSec - t
      if (releaseSec > 0 && rem < releaseSec) {
        env *= 0.5 - 0.5 * Math.cos((Math.PI * Math.max(0, rem)) / releaseSec)
      }
    }
    buf[i] = (buf[i] ?? 0) + (filtered[localIdx] ?? 0) * opts.amp * env
  }
}

function addClickTransient(
  buf: Float32Array,
  rng: () => number,
  sampleRate: number,
  startSec: number,
  freqHz: number,
  amp: number,
  durSec = 0.008,
  q = 2.6,
): void {
  addNoiseBurst(buf, rng, sampleRate, {
    startSec,
    durSec,
    filterType: 'bandpass',
    freqStart: freqHz,
    q,
    amp,
    attackSec: 0.0005,
    decayTau: durSec * 0.25,
    releaseSec: durSec * 0.3,
  })
}

// ---------------------------------------------------------------------------
// Seamless Looping Terrain Texture Builder
// ---------------------------------------------------------------------------

type TerrainLayerSpec = {
  lowBandHz: number
  lowQ: number
  lowAmp: number
  midBandHz: number
  midQ: number
  midAmp: number
  grainHz: number
  grainQ: number
  grainAmp: number
  grainDensityHz: number
  lfoCycles: number
  lfoDepth: number
}

function synthesizeTerrainLoop(
  rng: () => number,
  sampleRate: number,
  durationSec: number,
  spec: TerrainLayerSpec,
): Float32Array {
  const targetLen = Math.round(durationSec * sampleRate)
  const crossfadeLen = Math.round(Math.min(0.2, durationSec * 0.16) * sampleRate)
  const warmupLen = Math.round(0.05 * sampleRate)
  const totalGen = warmupLen + targetLen + crossfadeLen

  const noiseA = new Float32Array(totalGen)
  const noiseB = new Float32Array(totalGen)
  const grains = new Float32Array(totalGen)

  const grainProb = clamp(spec.grainDensityHz / sampleRate, 0.0002, 0.05)

  for (let i = 0; i < totalGen; i++) {
    noiseA[i] = rng() * 2 - 1
    noiseB[i] = rng() * 2 - 1
    // Sparse granular soil/pebble impulses
    if (rng() < grainProb) {
      grains[i] = (rng() * 2 - 1) * (0.45 + 0.55 * rng())
    }
  }

  const lowLayer = applyBiquad(noiseA, sampleRate, 'bandpass', spec.lowBandHz, spec.lowQ)
  const midLayer = applyBiquad(noiseB, sampleRate, 'bandpass', spec.midBandHz, spec.midQ)
  const grainLayer = applyBiquad(grains, sampleRate, 'bandpass', spec.grainHz, spec.grainQ)

  const combined = new Float32Array(targetLen + crossfadeLen)
  for (let i = 0; i < combined.length; i++) {
    const srcIdx = warmupLen + i
    // Phase-locked periodic LFO (exact integer cycles per targetLen)
    const lfoPhase = (TWO_PI * spec.lfoCycles * i) / targetLen
    const mod = 1 - spec.lfoDepth * 0.5 + spec.lfoDepth * 0.5 * Math.sin(lfoPhase)
    const sample =
      ((lowLayer[srcIdx] ?? 0) * spec.lowAmp +
        (midLayer[srcIdx] ?? 0) * spec.midAmp +
        (grainLayer[srcIdx] ?? 0) * spec.grainAmp) *
      mod
    combined[i] = sample
  }

  // Equal-power / Hann crossfade wrap over crossfadeLen so out[N-1] flows
  // continuously into out[0] (= combined[N]) with zero click or loudness dip.
  const out = new Float32Array(targetLen)
  for (let i = 0; i < crossfadeLen; i++) {
    const t = i / crossfadeLen
    const wIn = Math.sin(0.5 * Math.PI * t)
    const wOut = Math.cos(0.5 * Math.PI * t)
    out[i] = (combined[i] ?? 0) * wIn + (combined[targetLen + i] ?? 0) * wOut
  }
  for (let i = crossfadeLen; i < targetLen; i++) {
    out[i] = combined[i] ?? 0
  }

  // Remove constant DC offset without disturbing the seamless wrap boundary
  let sum = 0
  for (let i = 0; i < targetLen; i++) {
    sum += out[i] ?? 0
  }
  const mean = sum / targetLen
  for (let i = 0; i < targetLen; i++) {
    out[i] = (out[i] ?? 0) - mean
  }

  return out
}

// ---------------------------------------------------------------------------
// Post-Processing: DC Block, Edge Fades, & Safe Normalization
// ---------------------------------------------------------------------------

function finalizeBuffer(
  samples: Float32Array,
  sampleRate: number,
  targetPeak: number,
  isLoop: boolean,
): { peak: number; rms: number } {
  const len = samples.length
  if (len === 0) return { peak: 0, rms: 0 }

  // Sanitize any non-finite values defensively
  for (let i = 0; i < len; i++) {
    const v = samples[i] ?? 0
    if (!Number.isFinite(v)) {
      samples[i] = 0
    }
  }

  if (!isLoop) {
    // 1-pole DC blocker for one-shot cues
    let prevX = 0
    let prevY = 0
    for (let i = 0; i < len; i++) {
      const x = samples[i] ?? 0
      const y = x - prevX + 0.995 * prevY
      samples[i] = y
      prevX = x
      prevY = y
    }

    // Smooth boundary fade-in & fade-out to guarantee zero start/end clicks
    const fadeInSamples = Math.max(2, Math.min(Math.round(sampleRate * 0.0015), Math.floor(len * 0.08)))
    const fadeOutSamples = Math.max(4, Math.min(Math.round(sampleRate * 0.006), Math.floor(len * 0.22)))
    for (let i = 0; i < fadeInSamples; i++) {
      const w = 0.5 - 0.5 * Math.cos((Math.PI * i) / fadeInSamples)
      samples[i] = (samples[i] ?? 0) * w
    }
    for (let i = 0; i < fadeOutSamples; i++) {
      const idx = len - 1 - i
      const w = 0.5 - 0.5 * Math.cos((Math.PI * i) / fadeOutSamples)
      samples[idx] = (samples[idx] ?? 0) * w
    }
  }

  // Normalize to targetPeak clamped strictly within [0.1, 0.94]
  let rawPeak = 0
  for (let i = 0; i < len; i++) {
    const a = Math.abs(samples[i] ?? 0)
    if (a > rawPeak) rawPeak = a
  }

  const safeTarget = clamp(targetPeak, 0.1, 0.94)
  const gain = rawPeak > 1e-8 ? safeTarget / rawPeak : 0

  let peak = 0
  let sumSq = 0
  for (let i = 0; i < len; i++) {
    const v = clamp((samples[i] ?? 0) * gain, -0.95, 0.95)
    samples[i] = v
    const a = Math.abs(v)
    if (a > peak) peak = a
    sumSq += v * v
  }

  return { peak, rms: Math.sqrt(sumSq / len) }
}

// ---------------------------------------------------------------------------
// Individual Cue Recipes (All 38 MIT_SFX_SPECS)
// ---------------------------------------------------------------------------

type CueRecipe = {
  readonly loop?: boolean
  readonly targetPeak: number
  readonly render: (sampleRate: number, rng: () => number) => Float32Array
}

function makeBuf(sampleRate: number, durationSec: number): Float32Array {
  return new Float32Array(Math.max(16, Math.round(durationSec * sampleRate)))
}

function makeGridSnapRecipe(baseHz: number, endHz: number, clickHz: number, durSec: number): CueRecipe {
  return {
    targetPeak: 0.58,
    render: (sr, rng) => {
      const buf = makeBuf(sr, durSec)
      addTone(buf, sr, {
        startSec: 0,
        durSec,
        freqStart: baseHz,
        freqEnd: endHz,
        amp: 0.72,
        attackSec: 0.001,
        decayTau: durSec * 0.24,
        harmonics: [[2.42, 0.22]],
      })
      addClickTransient(buf, rng, sr, 0, clickHz, 0.65, 0.005, 3.2)
      return buf
    },
  }
}

function makeResizeRecipe(baseHz: number, endHz: number, clickHz: number): CueRecipe {
  return {
    targetPeak: 0.56,
    render: (sr, rng) => {
      const durSec = 0.024
      const buf = makeBuf(sr, durSec)
      addTone(buf, sr, {
        startSec: 0,
        durSec,
        freqStart: baseHz,
        freqEnd: endHz,
        amp: 0.75,
        attackSec: 0.001,
        decayTau: 0.006,
        harmonics: [[2.0, 0.18]],
      })
      addClickTransient(buf, rng, sr, 0, clickHz, 0.5, 0.004, 2.8)
      return buf
    },
  }
}

const CUE_RECIPES: Readonly<Record<string, CueRecipe>> = {
  // === UI CUES (7) ===
  menu_hover: {
    targetPeak: 0.42,
    render: (sr) => {
      const buf = makeBuf(sr, 0.022)
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.022,
        freqStart: 1350,
        freqEnd: 1480,
        amp: 0.85,
        attackSec: 0.002,
        decayTau: 0.006,
        harmonics: [[2.0, 0.12]],
      })
      return buf
    },
  },

  menu_click: {
    targetPeak: 0.68,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.035)
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.032,
        freqStart: 820,
        freqEnd: 580,
        amp: 0.78,
        attackSec: 0.0012,
        decayTau: 0.009,
        harmonics: [[2.0, 0.14]],
      })
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.024,
        freqStart: 320,
        freqEnd: 220,
        amp: 0.35,
        attackSec: 0.001,
        decayTau: 0.007,
      })
      addClickTransient(buf, rng, sr, 0, 2400, 0.58, 0.006, 2.0)
      return buf
    },
  },

  viewer_hover: {
    targetPeak: 0.38,
    render: (sr) => {
      const buf = makeBuf(sr, 0.018)
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.018,
        freqStart: 1280,
        freqEnd: 1340,
        amp: 0.9,
        attackSec: 0.0015,
        decayTau: 0.005,
      })
      return buf
    },
  },

  viewer_select: {
    targetPeak: 0.62,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.028)
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.028,
        freqStart: 780,
        freqEnd: 920,
        amp: 0.85,
        attackSec: 0.0015,
        decayTau: 0.009,
        harmonics: [[2.0, 0.18]],
      })
      addClickTransient(buf, rng, sr, 0, 2600, 0.3, 0.004, 2.5)
      return buf
    },
  },

  viewer_deselect: {
    targetPeak: 0.56,
    render: (sr) => {
      const buf = makeBuf(sr, 0.024)
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.024,
        freqStart: 600,
        freqEnd: 440,
        amp: 0.9,
        attackSec: 0.0015,
        decayTau: 0.008,
        harmonics: [[2.0, 0.08]],
      })
      return buf
    },
  },

  switch_on: {
    targetPeak: 0.66,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.032)
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.032,
        freqStart: 540,
        freqEnd: 960,
        amp: 0.82,
        attackSec: 0.0015,
        decayTau: 0.012,
        harmonics: [[2.0, 0.15]],
      })
      addClickTransient(buf, rng, sr, 0, 2200, 0.45, 0.004, 2.4)
      return buf
    },
  },

  switch_off: {
    targetPeak: 0.62,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.032)
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.032,
        freqStart: 880,
        freqEnd: 480,
        amp: 0.82,
        attackSec: 0.0015,
        decayTau: 0.012,
        harmonics: [[2.0, 0.12]],
      })
      addClickTransient(buf, rng, sr, 0, 1600, 0.4, 0.004, 2.2)
      return buf
    },
  },

  // === EDITOR CUES (18) ===
  grid_snap: makeGridSnapRecipe(940, 640, 2600, 0.026),
  grid_snap_0: makeGridSnapRecipe(860, 590, 2300, 0.025),
  grid_snap_1: makeGridSnapRecipe(980, 670, 2750, 0.025),
  grid_snap_2: makeGridSnapRecipe(1120, 760, 3100, 0.026),

  item_pick: {
    targetPeak: 0.66,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.048)
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.046,
        freqStart: 420,
        freqEnd: 780,
        amp: 0.85,
        attackSec: 0.002,
        decayTau: 0.016,
        harmonics: [
          [2.0, 0.2],
          [3.0, 0.06],
        ],
      })
      addClickTransient(buf, rng, sr, 0, 1850, 0.35, 0.005, 2.2)
      return buf
    },
  },

  item_place: {
    targetPeak: 0.78,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.095)
      // Warm resonant wood/desk thud
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.09,
        freqStart: 168,
        freqEnd: 88,
        amp: 0.85,
        attackSec: 0.0015,
        decayTau: 0.028,
        harmonics: [[2.1, 0.18]],
      })
      // Woody mid knock
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.048,
        freqStart: 460,
        freqEnd: 310,
        amp: 0.45,
        attackSec: 0.001,
        decayTau: 0.013,
      })
      // Crisp surface contact tap
      addClickTransient(buf, rng, sr, 0, 1900, 0.62, 0.007, 2.0)
      return buf
    },
  },

  item_rotate: {
    targetPeak: 0.62,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.036)
      addClickTransient(buf, rng, sr, 0, 2900, 0.7, 0.005, 3.0)
      addClickTransient(buf, rng, sr, 0.011, 2400, 0.45, 0.005, 2.8)
      addTone(buf, sr, {
        startSec: 0.001,
        durSec: 0.028,
        freqStart: 1180,
        freqEnd: 980,
        amp: 0.55,
        attackSec: 0.001,
        decayTau: 0.008,
        harmonics: [[2.7, 0.16]],
      })
      return buf
    },
  },

  item_delete: {
    targetPeak: 0.68,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.115)
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.075,
        freqStart: 520,
        freqEnd: 190,
        amp: 0.72,
        attackSec: 0.002,
        decayTau: 0.024,
        harmonics: [[2.0, 0.1]],
      })
      addNoiseBurst(buf, rng, sr, {
        startSec: 0.006,
        durSec: 0.105,
        filterType: 'bandpass',
        freqStart: 1650,
        freqEnd: 380,
        q: 1.8,
        amp: 0.55,
        attackSec: 0.008,
        decayTau: 0.04,
        releaseSec: 0.025,
      })
      return buf
    },
  },

  paint_apply: {
    targetPeak: 0.62,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.165)
      addNoiseBurst(buf, rng, sr, {
        startSec: 0,
        durSec: 0.16,
        filterType: 'bandpass',
        freqStart: 700,
        freqEnd: 1950,
        q: 1.5,
        amp: 0.72,
        bellEnvelope: true,
      })
      addNoiseBurst(buf, rng, sr, {
        startSec: 0.02,
        durSec: 0.135,
        filterType: 'bandpass',
        freqStart: 3200,
        freqEnd: 1400,
        q: 2.2,
        amp: 0.34,
        bellEnvelope: true,
      })
      return buf
    },
  },

  resize_0: makeResizeRecipe(680, 540, 2000),
  resize_1: makeResizeRecipe(840, 680, 2450),
  resize_2: makeResizeRecipe(1020, 820, 2950),

  snapshot_capture: {
    targetPeak: 0.78,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.145)
      // First curtain mechanical shutter snap
      addClickTransient(buf, rng, sr, 0, 3900, 0.95, 0.011, 1.8)
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.028,
        freqStart: 920,
        freqEnd: 540,
        amp: 0.45,
        attackSec: 0.0008,
        decayTau: 0.007,
        harmonics: [[2.8, 0.25]],
      })
      // Second curtain close at 48ms
      addClickTransient(buf, rng, sr, 0.048, 2850, 0.85, 0.014, 2.0)
      addTone(buf, sr, {
        startSec: 0.048,
        durSec: 0.052,
        freqStart: 640,
        freqEnd: 380,
        amp: 0.42,
        attackSec: 0.001,
        decayTau: 0.014,
        harmonics: [[2.3, 0.18]],
      })
      addNoiseBurst(buf, rng, sr, {
        startSec: 0.052,
        durSec: 0.045,
        filterType: 'lowpass',
        freqStart: 1200,
        q: 1.0,
        amp: 0.22,
        attackSec: 0.002,
        decayTau: 0.016,
      })
      return buf
    },
  },

  structure_build: {
    targetPeak: 0.8,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.135)
      // Architectural foundation thud
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.125,
        freqStart: 142,
        freqEnd: 72,
        amp: 0.85,
        attackSec: 0.002,
        decayTau: 0.038,
        harmonics: [[2.0, 0.22]],
      })
      // Crisp lock click + harmonic confirm
      addClickTransient(buf, rng, sr, 0.016, 1550, 0.68, 0.01, 2.2)
      addTone(buf, sr, {
        startSec: 0.016,
        durSec: 0.085,
        freqStart: 520,
        freqEnd: 520,
        amp: 0.36,
        attackSec: 0.002,
        decayTau: 0.028,
        harmonics: [[1.5, 0.24]],
      })
      return buf
    },
  },

  structure_build_start: {
    targetPeak: 0.68,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.058)
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.052,
        freqStart: 480,
        freqEnd: 720,
        amp: 0.78,
        attackSec: 0.0015,
        decayTau: 0.018,
        harmonics: [[2.0, 0.18]],
      })
      addClickTransient(buf, rng, sr, 0, 2400, 0.55, 0.006, 2.5)
      return buf
    },
  },

  structure_build_end: {
    targetPeak: 0.78,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.13)
      // Beam seat thud
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.11,
        freqStart: 180,
        freqEnd: 94,
        amp: 0.76,
        attackSec: 0.002,
        decayTau: 0.032,
      })
      // Clean structural lock snap
      addClickTransient(buf, rng, sr, 0.026, 2100, 0.6, 0.008, 2.4)
      addTone(buf, sr, {
        startSec: 0.026,
        durSec: 0.095,
        freqStart: 784,
        freqEnd: 784,
        amp: 0.42,
        attackSec: 0.0015,
        decayTau: 0.03,
        harmonics: [[1.5, 0.25]],
      })
      return buf
    },
  },

  structure_delete: {
    targetPeak: 0.74,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.155)
      addClickTransient(buf, rng, sr, 0, 1400, 0.55, 0.008, 2.0)
      addTone(buf, sr, {
        startSec: 0.004,
        durSec: 0.12,
        freqStart: 265,
        freqEnd: 82,
        amp: 0.82,
        attackSec: 0.002,
        decayTau: 0.038,
        harmonics: [[2.0, 0.14]],
      })
      addNoiseBurst(buf, rng, sr, {
        startSec: 0.012,
        durSec: 0.135,
        filterType: 'bandpass',
        freqStart: 1150,
        freqEnd: 300,
        q: 1.5,
        amp: 0.48,
        attackSec: 0.008,
        decayTau: 0.048,
        releaseSec: 0.03,
      })
      return buf
    },
  },

  // === ARCHITECTURAL CUES (6) ===
  door_open: {
    targetPeak: 0.74,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.34)
      // Handle latch metallic click
      addClickTransient(buf, rng, sr, 0, 2650, 0.82, 0.009, 2.4)
      addTone(buf, sr, {
        startSec: 0.004,
        durSec: 0.03,
        freqStart: 1150,
        freqEnd: 860,
        amp: 0.42,
        attackSec: 0.001,
        decayTau: 0.008,
        harmonics: [[2.6, 0.22]],
      })
      // Gentle low-passed wooden creak & air push
      addNoiseBurst(buf, rng, sr, {
        startSec: 0.035,
        durSec: 0.285,
        filterType: 'bandpass',
        freqStart: 260,
        freqEnd: 510,
        q: 1.6,
        amp: 0.55,
        bellEnvelope: true,
      })
      addTone(buf, sr, {
        startSec: 0.045,
        durSec: 0.22,
        freqStart: 192,
        freqEnd: 238,
        amp: 0.24,
        attackSec: 0.035,
        decayTau: 0.085,
        harmonics: [
          [2.02, 0.35],
          [3.11, 0.18],
        ],
      })
      return buf
    },
  },

  door_close: {
    targetPeak: 0.82,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.24)
      // Solid wooden door body thud into frame
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.18,
        freqStart: 118,
        freqEnd: 56,
        amp: 0.92,
        attackSec: 0.002,
        decayTau: 0.045,
        harmonics: [[2.0, 0.2]],
      })
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.09,
        freqStart: 245,
        freqEnd: 145,
        amp: 0.5,
        attackSec: 0.0015,
        decayTau: 0.022,
      })
      addNoiseBurst(buf, rng, sr, {
        startSec: 0,
        durSec: 0.065,
        filterType: 'lowpass',
        freqStart: 580,
        q: 1.1,
        amp: 0.55,
        attackSec: 0.001,
        decayTau: 0.02,
      })
      // Warm solid brass latch click
      addClickTransient(buf, rng, sr, 0.024, 2200, 0.72, 0.01, 2.5)
      addTone(buf, sr, {
        startSec: 0.024,
        durSec: 0.032,
        freqStart: 1380,
        freqEnd: 1050,
        amp: 0.32,
        attackSec: 0.001,
        decayTau: 0.009,
      })
      return buf
    },
  },

  door_swing: {
    targetPeak: 0.68,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.48)
      // Primary air whoosh swelling up and settling down over ~0.48s
      addNoiseBurst(buf, rng, sr, {
        startSec: 0,
        durSec: 0.25,
        filterType: 'bandpass',
        freqStart: 250,
        freqEnd: 740,
        q: 1.5,
        amp: 0.72,
        bellEnvelope: true,
      })
      addNoiseBurst(buf, rng, sr, {
        startSec: 0.14,
        durSec: 0.33,
        filterType: 'bandpass',
        freqStart: 700,
        freqEnd: 210,
        q: 1.4,
        amp: 0.66,
        bellEnvelope: true,
      })
      // Soft low air displacement cushion
      addNoiseBurst(buf, rng, sr, {
        startSec: 0.02,
        durSec: 0.44,
        filterType: 'lowpass',
        freqStart: 260,
        freqEnd: 150,
        q: 0.9,
        amp: 0.4,
        bellEnvelope: true,
      })
      return buf
    },
  },

  garage_door: {
    targetPeak: 0.76,
    render: (sr, rng) => {
      const durSec = 0.9
      const buf = makeBuf(sr, durSec)
      const len = buf.length

      // Mechanical motor hum (60/120/180 Hz with subtle 5 Hz wobble)
      let phase = 0
      for (let i = 0; i < len; i++) {
        const t = i / sr
        let env = 1
        if (t < 0.08) env = 0.5 - 0.5 * Math.cos((Math.PI * t) / 0.08)
        else if (t > durSec - 0.14) {
          env = 0.5 - 0.5 * Math.cos((Math.PI * Math.max(0, durSec - t)) / 0.14)
        }
        const pitchMod = 1 + 0.018 * Math.sin(TWO_PI * 5.2 * t)
        const baseFreq = t > durSec - 0.14 ? lerp(62, 48, (t - (durSec - 0.14)) / 0.14) : 62
        phase += (TWO_PI * baseFreq * pitchMod) / sr
        const motor =
          Math.sin(phase) * 0.42 +
          Math.sin(phase * 2) * 0.28 +
          Math.sin(phase * 3) * 0.14 +
          Math.sin(phase * 5) * 0.05
        buf[i] = (buf[i] ?? 0) + motor * env * 0.58
      }

      // Metallic track rumble
      addNoiseBurst(buf, rng, sr, {
        startSec: 0.02,
        durSec: durSec - 0.04,
        filterType: 'bandpass',
        freqStart: 260,
        freqEnd: 310,
        q: 1.4,
        amp: 0.58,
        attackSec: 0.08,
        releaseSec: 0.13,
      })
      // Periodic roller/chain rattle ticks along the track
      for (let t = 0.06; t < durSec - 0.1; t += 0.078) {
        const jitter = (rng() - 0.5) * 0.012
        const clickT = Math.max(0.02, t + jitter)
        addClickTransient(buf, rng, sr, clickT, 1150 + rng() * 450, 0.32, 0.014, 3.2)
      }
      return buf
    },
  },

  shutters_open: {
    targetPeak: 0.74,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.29)
      const slatCount = 7
      for (let k = 0; k < slatCount; k++) {
        const p = k / (slatCount - 1)
        const startSec = 0.005 + k * 0.032 + p * 0.006
        const bodyHz = lerp(680, 960, p)
        const clickHz = lerp(2100, 2900, p)
        addTone(buf, sr, {
          startSec,
          durSec: 0.026,
          freqStart: bodyHz,
          freqEnd: bodyHz * 0.76,
          amp: 0.48 + 0.12 * p,
          attackSec: 0.001,
          decayTau: 0.007,
          harmonics: [[2.5, 0.22]],
        })
        addClickTransient(buf, rng, sr, startSec, clickHz, 0.62, 0.006, 2.8)
      }
      return buf
    },
  },

  shutters_close: {
    targetPeak: 0.76,
    render: (sr, rng) => {
      const buf = makeBuf(sr, 0.27)
      const slatCount = 7
      for (let k = 0; k < slatCount; k++) {
        const p = k / (slatCount - 1)
        const startSec = 0.004 + k * 0.029
        const bodyHz = lerp(920, 580, p)
        const clickHz = lerp(2750, 1850, p)
        addTone(buf, sr, {
          startSec,
          durSec: 0.028,
          freqStart: bodyHz,
          freqEnd: bodyHz * 0.72,
          amp: 0.5 + 0.14 * p,
          attackSec: 0.001,
          decayTau: 0.008,
          harmonics: [[2.35, 0.2]],
        })
        addClickTransient(buf, rng, sr, startSec, clickHz, 0.6, 0.006, 2.6)
      }
      // Firm bottom-rail settle tap
      addTone(buf, sr, {
        startSec: 0.205,
        durSec: 0.055,
        freqStart: 310,
        freqEnd: 160,
        amp: 0.62,
        attackSec: 0.0015,
        decayTau: 0.016,
      })
      return buf
    },
  },

  // === TERRAIN LOOPS (4, seamlessly crossfaded at loop boundaries) ===
  terrain_raise: {
    loop: true,
    targetPeak: 0.62,
    render: (sr, rng) =>
      synthesizeTerrainLoop(rng, sr, 1.2, {
        lowBandHz: 320,
        lowQ: 1.2,
        lowAmp: 0.55,
        midBandHz: 680,
        midQ: 1.4,
        midAmp: 0.65,
        grainHz: 2250,
        grainQ: 2.0,
        grainAmp: 1.8,
        grainDensityHz: 520,
        lfoCycles: 3,
        lfoDepth: 0.16,
      }),
  },

  terrain_lower: {
    loop: true,
    targetPeak: 0.64,
    render: (sr, rng) =>
      synthesizeTerrainLoop(rng, sr, 1.2, {
        lowBandHz: 185,
        lowQ: 1.3,
        lowAmp: 0.75,
        midBandHz: 410,
        midQ: 1.5,
        midAmp: 0.58,
        grainHz: 1350,
        grainQ: 2.2,
        grainAmp: 1.65,
        grainDensityHz: 420,
        lfoCycles: 3,
        lfoDepth: 0.18,
      }),
  },

  terrain_flatten: {
    loop: true,
    targetPeak: 0.58,
    render: (sr, rng) =>
      synthesizeTerrainLoop(rng, sr, 1.2, {
        lowBandHz: 240,
        lowQ: 1.1,
        lowAmp: 0.42,
        midBandHz: 1050,
        midQ: 1.5,
        midAmp: 0.75,
        grainHz: 2800,
        grainQ: 2.4,
        grainAmp: 1.2,
        grainDensityHz: 680,
        lfoCycles: 2,
        lfoDepth: 0.1,
      }),
  },

  terrain_smooth: {
    loop: true,
    targetPeak: 0.54,
    render: (sr, rng) =>
      synthesizeTerrainLoop(rng, sr, 1.2, {
        lowBandHz: 310,
        lowQ: 1.0,
        lowAmp: 0.36,
        midBandHz: 1650,
        midQ: 1.2,
        midAmp: 0.72,
        grainHz: 3400,
        grainQ: 1.8,
        grainAmp: 0.9,
        grainDensityHz: 750,
        lfoCycles: 1,
        lfoDepth: 0.12,
      }),
  },

  // === STATUS CUES (4) ===
  success: {
    targetPeak: 0.78,
    render: (sr) => {
      const buf = makeBuf(sr, 0.62)
      // Warm major triad harmonic chime: C5 - E5 - G5 - C6
      const notes: readonly [number, number, number, number][] = [
        [0.0, 523.25, 0.36, 0.65],
        [0.065, 659.25, 0.36, 0.68],
        [0.13, 783.99, 0.38, 0.72],
        [0.195, 1046.5, 0.41, 0.82],
      ]
      for (const [startSec, freq, durSec, amp] of notes) {
        addTone(buf, sr, {
          startSec,
          durSec,
          freqStart: freq,
          amp,
          attackSec: 0.004,
          decayTau: durSec * 0.34,
          harmonics: [
            [2.0, 0.24],
            [3.0, 0.08],
          ],
        })
      }
      return buf
    },
  },

  turn_done: {
    targetPeak: 0.74,
    render: (sr) => {
      const buf = makeBuf(sr, 0.36)
      // Clean 2-note ascending chime: G5 -> C6
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.19,
        freqStart: 783.99,
        amp: 0.72,
        attackSec: 0.003,
        decayTau: 0.065,
        harmonics: [
          [2.0, 0.2],
          [3.0, 0.06],
        ],
      })
      addTone(buf, sr, {
        startSec: 0.095,
        durSec: 0.255,
        freqStart: 1046.5,
        amp: 0.85,
        attackSec: 0.003,
        decayTau: 0.085,
        harmonics: [
          [2.0, 0.22],
          [3.0, 0.07],
        ],
      })
      return buf
    },
  },

  turn_failed: {
    targetPeak: 0.72,
    render: (sr) => {
      const buf = makeBuf(sr, 0.38)
      // Gentle muted 2-note descending interval: E4 -> C4
      addTone(buf, sr, {
        startSec: 0,
        durSec: 0.19,
        freqStart: 329.63,
        freqEnd: 322.0,
        amp: 0.78,
        attackSec: 0.006,
        decayTau: 0.068,
        harmonics: [[2.0, 0.1]],
      })
      addTone(buf, sr, {
        startSec: 0.12,
        durSec: 0.25,
        freqStart: 261.63,
        freqEnd: 252.0,
        amp: 0.82,
        attackSec: 0.006,
        decayTau: 0.088,
        harmonics: [[2.0, 0.08]],
      })
      return buf
    },
  },

  turn_needs_input: {
    targetPeak: 0.74,
    render: (sr) => {
      const buf = makeBuf(sr, 0.42)
      // Polite double-bell prompt: A5 + soft E6 overtone
      const strikes: readonly [number, number][] = [
        [0.0, 0.76],
        [0.155, 0.85],
      ]
      for (const [startSec, amp] of strikes) {
        addTone(buf, sr, {
          startSec,
          durSec: 0.23,
          freqStart: 880.0,
          amp,
          attackSec: 0.003,
          decayTau: 0.072,
          harmonics: [
            [1.5, 0.22],
            [2.0, 0.16],
          ],
        })
      }
      return buf
    },
  },
}

export const SUPPORTED_SFX_IDS: readonly string[] = Object.keys(CUE_RECIPES)

function normalizeCueId(cueId: string): string {
  const clean = cueId.trim().split(/[?#]/, 1)[0] ?? ''
  if (Object.hasOwn(CUE_RECIPES, clean)) return clean
  const base = clean.split(/[\\/]/).pop() ?? clean
  return base.replace(/\.(mp3|wav)$/i, '')
}

/**
 * Synthesize deterministic mono Float32 PCM samples for any of the 38 MIT SFX cues.
 */
export function synthesizeSfxPcm(cueId: string, sampleRate = 44100): SynthesizedSfx {
  if (!Number.isFinite(sampleRate) || sampleRate < 8000 || sampleRate > 192000) {
    throw new RangeError(`Invalid sampleRate: ${sampleRate} (expected 8000..192000)`)
  }
  const normalizedId = normalizeCueId(cueId)
  const recipe = Object.hasOwn(CUE_RECIPES, normalizedId) ? CUE_RECIPES[normalizedId] : undefined
  if (!recipe) {
    throw new Error(`Unknown MIT SFX cue "${cueId}"`)
  }

  const rng = createMulberry32(hashString32(`pascal-mit-sfx:${normalizedId}`))
  const samples = recipe.render(sampleRate, rng)
  const { peak, rms } = finalizeBuffer(samples, sampleRate, recipe.targetPeak, recipe.loop === true)

  return {
    id: normalizedId,
    samples,
    sampleRate,
    durationSec: samples.length / sampleRate,
    peak,
    rms,
  }
}

/**
 * Encode mono Float32 PCM samples (`[-1, 1]`) into a standard 44-byte header
 * RIFF/WAVE 16-bit signed little-endian PCM byte buffer.
 */
export function encodeWavPcm16(samples: Float32Array, sampleRate: number): Uint8Array {
  if (!Number.isFinite(sampleRate) || sampleRate <= 0) {
    throw new RangeError(`Invalid sampleRate: ${sampleRate}`)
  }
  const sr = Math.round(sampleRate)
  const numChannels = 1
  const bitsPerSample = 16
  const blockAlign = (numChannels * bitsPerSample) / 8
  const byteRate = sr * blockAlign
  const dataSize = samples.length * blockAlign
  if (36 + dataSize > 0xffffffff) {
    throw new RangeError('WAV payload exceeds 4 GiB RIFF header limit')
  }
  const totalSize = 44 + dataSize

  const out = new Uint8Array(totalSize)
  const view = new DataView(out.buffer, out.byteOffset, out.byteLength)

  // "RIFF" chunk descriptor
  out[0] = 0x52 // R
  out[1] = 0x49 // I
  out[2] = 0x46 // F
  out[3] = 0x46 // F
  view.setUint32(4, 36 + dataSize, true)
  out[8] = 0x57 // W
  out[9] = 0x41 // A
  out[10] = 0x56 // V
  out[11] = 0x45 // E

  // "fmt " sub-chunk
  out[12] = 0x66 // f
  out[13] = 0x6d // m
  out[14] = 0x74 // t
  out[15] = 0x20 // ' '
  view.setUint32(16, 16, true) // PCM subchunk size
  view.setUint16(20, 1, true) // AudioFormat = 1 (PCM)
  view.setUint16(22, numChannels, true)
  view.setUint32(24, sr, true)
  view.setUint32(28, byteRate, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, bitsPerSample, true)

  // "data" sub-chunk
  out[36] = 0x64 // d
  out[37] = 0x61 // a
  out[38] = 0x74 // t
  out[39] = 0x61 // a
  view.setUint32(40, dataSize, true)

  let offset = 44
  for (let i = 0; i < samples.length; i++) {
    const raw = samples[i] ?? 0
    const s = Number.isFinite(raw) ? clamp(raw, -1, 1) : 0
    const int16 = s < 0 ? Math.max(-32768, Math.round(s * 32768)) : Math.min(32767, Math.round(s * 32767))
    view.setInt16(offset, int16, true)
    offset += 2
  }

  return out
}
