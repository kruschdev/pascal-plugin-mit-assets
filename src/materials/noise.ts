/* Clean-room MIT deterministic PRNG, seamless periodic 2D noise, Voronoi, and color utilities. */

export type RgbTuple = [number, number, number]
export type HsvTuple = [number, number, number]

export type VoronoiSample = {
  /** Distance to closest feature point (in cell units). */
  f1: number
  /** Distance to second-closest feature point (in cell units). */
  f2: number
  /** Approximate distance to nearest Voronoi cell border (`f2 - f1`). */
  edgeDist: number
  /** Deterministic `[0, 1)` identifier for the winning cell. */
  cellId: number
  /** Wrapped integer X index of the winning cell. */
  cellX: number
  /** Wrapped integer Y index of the winning cell. */
  cellY: number
}

export type RgbModulation = {
  /** Hue shift in degrees (wraps modulo 360). */
  hueShift?: number
  /** Multiplicative saturation scale (default 1). */
  satScale?: number
  /** Additive saturation offset (default 0). */
  satOffset?: number
  /** Multiplicative value/brightness scale (default 1). */
  valScale?: number
  /** Additive value offset in `[-1, 1]` (default 0). */
  valOffset?: number
}

/** 32-bit unsigned FNV-1a string hash. */
export function fnv1a32(input: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

/** Deterministic Mulberry32 PRNG returning floats in `[0, 1)`. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Create a deterministic PRNG from either a string or numeric seed. */
export function createSeededRng(seed: string | number): () => number {
  const numeric = typeof seed === 'string' ? fnv1a32(seed) : seed >>> 0
  return mulberry32(numeric)
}

/** Positive integer modulo over `[0, period)`. */
export function wrapInt(value: number, period: number): number {
  const p = period > 0 ? period : 1
  const r = value % p
  return r < 0 ? r + p : r
}

/** Fractional part in `[0, 1)`. */
export function fract(x: number): number {
  return x - Math.floor(x)
}

/** Clamp a numeric value to `[min, max]`. */
export function clamp(value: number, min: number, max: number): number {
  if (value < min) return min
  if (value > max) return max
  return value
}

/** Clamp and round a numeric value to an integer byte `[0, 255]`. */
export function clampByte(value: number): number {
  if (value <= 0) return 0
  if (value >= 255) return 255
  return Math.round(value)
}

/** Linear interpolation between `a` and `b`. */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/** Hermite smoothstep interpolation. */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

/** C2-continuous quintic fade curve for smooth value noise. */
export function quintic(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10)
}

/** Fast deterministic 2D integer hash returning `[0, 1)`. */
export function hash2D(ix: number, iy: number, seed: number): number {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h = h ^ (h >>> 16)
  return (h >>> 0) / 4294967296
}

/** Fast deterministic 2D integer hash returning an uncorrelated `[0, 1)` pair. */
export function hash2DVec(ix: number, iy: number, seed: number): [number, number] {
  return [hash2D(ix, iy, seed), hash2D(ix + 1013, iy - 1619, (seed ^ 0x9e3779b9) >>> 0)]
}

/**
 * Seamless periodic tileable 2D value noise over normalized UV `(u, v) in [0, 1)^2`.
 * Lattice indices wrap modulo integer `(periodX, periodY)` so `u=0` matches `u=1`
 * and `v=0` matches `v=1` with C2 continuity and zero seams.
 */
export function periodicValueNoise2D(
  u: number,
  v: number,
  periodX: number,
  periodY: number,
  seed: number,
): number {
  const px = Math.max(1, Math.round(periodX))
  const py = Math.max(1, Math.round(periodY))

  const sx = fract(u) * px
  const sy = fract(v) * py

  const ix0 = Math.floor(sx)
  const iy0 = Math.floor(sy)
  const fx = quintic(sx - ix0)
  const fy = quintic(sy - iy0)

  const x0 = wrapInt(ix0, px)
  const x1 = (x0 + 1) % px
  const y0 = wrapInt(iy0, py)
  const y1 = (y0 + 1) % py

  const v00 = hash2D(x0, y0, seed)
  const v10 = hash2D(x1, y0, seed)
  const v01 = hash2D(x0, y1, seed)
  const v11 = hash2D(x1, y1, seed)

  const nx0 = v00 + (v10 - v00) * fx
  const nx1 = v01 + (v11 - v01) * fx
  return nx0 + (nx1 - nx0) * fy
}

/**
 * Seamless periodic tileable 2D fractal Brownian motion (fBM) over `[0, 1)^2`.
 * Every octave scales period by an integer lacunarity so periodicity is strictly preserved.
 */
export function periodicFbm2D(
  u: number,
  v: number,
  basePeriodX: number,
  basePeriodY: number,
  octaves: number,
  seed: number,
  persistence = 0.5,
  lacunarity = 2,
): number {
  let px = Math.max(1, Math.round(basePeriodX))
  let py = Math.max(1, Math.round(basePeriodY))
  const lac = Math.max(1, Math.round(lacunarity))
  const count = Math.max(1, Math.round(octaves))

  let sum = 0
  let amp = 1
  let norm = 0
  let s = seed >>> 0

  for (let i = 0; i < count; i++) {
    sum += periodicValueNoise2D(u, v, px, py, s) * amp
    norm += amp
    amp *= persistence
    px *= lac
    py *= lac
    s = (Math.imul(s ^ 0x85ebca6b, 0xc2b2ae35) + 0x27d4eb2f) >>> 0
  }

  return norm > 0 ? sum / norm : 0.5
}

/**
 * Seamless periodic tileable 2D ridged multifractal noise over `[0, 1)^2`.
 * Useful for rock strata, marble veins, soil clumps, and hammered creases.
 */
export function periodicRidgedFbm2D(
  u: number,
  v: number,
  basePeriodX: number,
  basePeriodY: number,
  octaves: number,
  seed: number,
  persistence = 0.5,
  lacunarity = 2,
): number {
  let px = Math.max(1, Math.round(basePeriodX))
  let py = Math.max(1, Math.round(basePeriodY))
  const lac = Math.max(1, Math.round(lacunarity))
  const count = Math.max(1, Math.round(octaves))

  let sum = 0
  let amp = 1
  let norm = 0
  let s = seed >>> 0

  for (let i = 0; i < count; i++) {
    const n = periodicValueNoise2D(u, v, px, py, s)
    const ridge = 1 - Math.abs(2 * n - 1)
    sum += ridge * ridge * amp
    norm += amp
    amp *= persistence
    px *= lac
    py *= lac
    s = (Math.imul(s ^ 0x7feb352d, 0x846ca68b) + 0x1b873593) >>> 0
  }

  return norm > 0 ? sum / norm : 0.5
}

/**
 * Seamless domain-warped periodic fBM over `[0, 1)^2`.
 */
export function periodicDomainWarpFbm2D(
  u: number,
  v: number,
  periodX: number,
  periodY: number,
  octaves: number,
  warpAmp: number,
  seed: number,
): number {
  const wu = periodicFbm2D(u, v, periodX, periodY, Math.max(2, octaves - 1), (seed + 101) >>> 0)
  const wv = periodicFbm2D(u, v, periodX, periodY, Math.max(2, octaves - 1), (seed + 313) >>> 0)
  const du = (wu - 0.5) * warpAmp
  const dv = (wv - 0.5) * warpAmp
  return periodicFbm2D(u + du, v + dv, periodX, periodY, octaves, (seed + 719) >>> 0)
}

/**
 * Seamless periodic tileable 2D Voronoi cellular distance over `[0, 1)^2`.
 * Evaluates a 3x3 toroidally wrapped neighborhood around `(u * cellsX, v * cellsY)`.
 */
export function periodicVoronoi2D(
  u: number,
  v: number,
  cellsX: number,
  cellsY: number,
  seed: number,
  jitter = 0.85,
): VoronoiSample {
  const cx = Math.max(1, Math.round(cellsX))
  const cy = Math.max(1, Math.round(cellsY))
  const j = clamp(jitter, 0, 1)

  const px = fract(u) * cx
  const py = fract(v) * cy
  const ix = Math.floor(px)
  const iy = Math.floor(py)
  const fx = px - ix
  const fy = py - iy

  let f1Sq = 1e9
  let f2Sq = 1e9
  let bestX = 0
  let bestY = 0

  const seedY = (seed ^ 0x9e3779b9) >>> 0

  for (let oy = -1; oy <= 1; oy++) {
    const ny = wrapInt(iy + oy, cy)
    for (let ox = -1; ox <= 1; ox++) {
      const nx = wrapInt(ix + ox, cx)
      const rx = 0.5 + (hash2D(nx, ny, seed) - 0.5) * j
      const ry = 0.5 + (hash2D(nx + 1013, ny - 1619, seedY) - 0.5) * j
      const dx = ox + rx - fx
      const dy = oy + ry - fy
      const dSq = dx * dx + dy * dy
      if (dSq < f1Sq) {
        f2Sq = f1Sq
        f1Sq = dSq
        bestX = nx
        bestY = ny
      } else if (dSq < f2Sq) {
        f2Sq = dSq
      }
    }
  }

  const f1 = Math.sqrt(f1Sq)
  const f2 = Math.sqrt(f2Sq)
  const cellId = hash2D(bestX, bestY, (seed ^ 0x5bf03635) >>> 0)

  return {
    f1,
    f2,
    edgeDist: Math.max(0, f2 - f1),
    cellId,
    cellX: bestX,
    cellY: bestY,
  }
}

/** Parse a CSS hex string (`#RGB` or `#RRGGBB`, with or without `#`) to `[r, g, b]` in `0..255`. */
export function hexToRgb(hex: string): RgbTuple {
  const clean = hex.trim().replace(/^#/, '')
  if (clean.length === 3) {
    const r = Number.parseInt(clean[0]! + clean[0]!, 16)
    const g = Number.parseInt(clean[1]! + clean[1]!, 16)
    const b = Number.parseInt(clean[2]! + clean[2]!, 16)
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b]
    }
  } else if (clean.length >= 6) {
    const r = Number.parseInt(clean.slice(0, 2), 16)
    const g = Number.parseInt(clean.slice(2, 4), 16)
    const b = Number.parseInt(clean.slice(4, 6), 16)
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b]
    }
  }
  return [128, 128, 128]
}

/** Convert `[r, g, b]` (`0..255`) to `[h, s, v]` where `h in [0, 360)`, `s, v in [0, 1]`. */
export function rgbToHsv(r: number, g: number, b: number): HsvTuple {
  const rn = clamp(r / 255, 0, 1)
  const gn = clamp(g / 255, 0, 1)
  const bn = clamp(b / 255, 0, 1)

  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const d = max - min

  let h = 0
  if (d > 1e-6) {
    if (max === rn) {
      h = 60 * (((gn - bn) / d) % 6)
    } else if (max === gn) {
      h = 60 * ((bn - rn) / d + 2)
    } else {
      h = 60 * ((rn - gn) / d + 4)
    }
  }
  if (h < 0) h += 360

  const s = max > 1e-6 ? d / max : 0
  return [h, s, max]
}

/** Convert `[h, s, v]` (`h in [0, 360)`, `s, v in [0, 1]`) to `[r, g, b]` (`0..255`). */
export function hsvToRgb(h: number, s: number, v: number): RgbTuple {
  const hh = ((h % 360) + 360) % 360
  const ss = clamp(s, 0, 1)
  const vv = clamp(v, 0, 1)

  const c = vv * ss
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1))
  const m = vv - c

  let r1 = 0
  let g1 = 0
  let b1 = 0

  if (hh < 60) {
    r1 = c
    g1 = x
  } else if (hh < 120) {
    r1 = x
    g1 = c
  } else if (hh < 180) {
    g1 = c
    b1 = x
  } else if (hh < 240) {
    g1 = x
    b1 = c
  } else if (hh < 300) {
    r1 = x
    b1 = c
  } else {
    r1 = c
    b1 = x
  }

  return [clampByte((r1 + m) * 255), clampByte((g1 + m) * 255), clampByte((b1 + m) * 255)]
}

/** Linearly blend two RGB triples. */
export function mixRgb(a: readonly [number, number, number], b: readonly [number, number, number], t: number): RgbTuple {
  const k = clamp(t, 0, 1)
  return [
    clampByte(a[0] + (b[0] - a[0]) * k),
    clampByte(a[1] + (b[1] - a[1]) * k),
    clampByte(a[2] + (b[2] - a[2]) * k),
  ]
}

/** Scale an RGB color's luminance by `factor` and clamp to `[0, 255]`. */
export function scaleRgb(rgb: readonly [number, number, number], factor: number): RgbTuple {
  return [clampByte(rgb[0] * factor), clampByte(rgb[1] * factor), clampByte(rgb[2] * factor)]
}

/** Modulate an RGB color in HSV space for authentic natural pigment/tone variation. */
export function modulateRgb(rgb: readonly [number, number, number], mod: RgbModulation): RgbTuple {
  const [h, s, v] = rgbToHsv(rgb[0], rgb[1], rgb[2])
  const nextH = h + (mod.hueShift ?? 0)
  const nextS = clamp(s * (mod.satScale ?? 1) + (mod.satOffset ?? 0), 0, 1)
  const nextV = clamp(v * (mod.valScale ?? 1) + (mod.valOffset ?? 0), 0, 1)
  return hsvToRgb(nextH, nextS, nextV)
}
