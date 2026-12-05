import { describe, expect, it } from 'bun:test'
import { FloatType, HalfFloatType } from 'three'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { MIT_HDRI_SPEC, MIT_SFX_SPECS } from '../manifest.js'
import { encodeRadianceRgbe, synthesizeSunsetHdri } from '../hdri/index.js'
import { SUPPORTED_SFX_IDS, encodeWavPcm16, synthesizeSfxPcm } from '../sfx/index.js'

function readAscii(bytes: Uint8Array, start: number, len: number): string {
  let out = ''
  for (let i = 0; i < len; i++) {
    out += String.fromCharCode(bytes[start + i] ?? 0)
  }
  return out
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  return copy.buffer
}

describe('MIT Procedural SFX Synthesizer & WAV Encoder', () => {
  it('covers all 38 cues declared in MIT_SFX_SPECS', () => {
    expect(MIT_SFX_SPECS.length).toBe(38)
    expect(SUPPORTED_SFX_IDS.length).toBe(38)
    for (const spec of MIT_SFX_SPECS) {
      expect(SUPPORTED_SFX_IDS).toContain(spec.id)
    }
  })

  it('synthesizes finite, non-silent, click-free PCM and valid WAV for all 38 cues', () => {
    for (const spec of MIT_SFX_SPECS) {
      const sfx = synthesizeSfxPcm(spec.id, 44100)

      expect(sfx.id).toBe(spec.id)
      expect(sfx.sampleRate).toBe(44100)
      expect(sfx.samples).toBeInstanceOf(Float32Array)
      expect(sfx.samples.length).toBeGreaterThan(100)
      expect(sfx.durationSec).toBeCloseTo(sfx.samples.length / 44100, 6)

      // Peak & RMS bounds: audible (> 0.05) and safely headroom-limited (<= 0.95)
      expect(sfx.peak).toBeGreaterThan(0.05)
      expect(sfx.peak).toBeLessThanOrEqual(0.95)
      expect(sfx.rms).toBeGreaterThan(0.005)

      let maxObserved = 0
      for (let i = 0; i < sfx.samples.length; i++) {
        const v = sfx.samples[i] ?? Number.NaN
        expect(Number.isFinite(v)).toBe(true)
        const abs = Math.abs(v)
        if (abs > maxObserved) maxObserved = abs
      }
      expect(maxObserved).toBeCloseTo(sfx.peak, 5)
      expect(maxObserved).toBeLessThanOrEqual(0.99)

      // One-shot cues must smoothly fade to ~0 at both ends (zero DC click)
      if (!spec.loop) {
        expect(Math.abs(sfx.samples[0] ?? 1)).toBeLessThan(0.01)
        expect(Math.abs(sfx.samples[sfx.samples.length - 1] ?? 1)).toBeLessThan(0.01)
      }

      // Standard 44-byte RIFF/WAVE PCM 16-bit LE header validation
      const wav = encodeWavPcm16(sfx.samples, sfx.sampleRate)
      const dataSize = sfx.samples.length * 2
      expect(wav.byteLength).toBe(44 + dataSize)

      const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength)
      expect(readAscii(wav, 0, 4)).toBe('RIFF')
      expect(view.getUint32(4, true)).toBe(36 + dataSize)
      expect(readAscii(wav, 8, 4)).toBe('WAVE')
      expect(readAscii(wav, 12, 4)).toBe('fmt ')
      expect(view.getUint32(16, true)).toBe(16) // PCM subchunk size
      expect(view.getUint16(20, true)).toBe(1) // PCM format
      expect(view.getUint16(22, true)).toBe(1) // Mono
      expect(view.getUint32(24, true)).toBe(44100) // SampleRate
      expect(view.getUint32(28, true)).toBe(88200) // ByteRate
      expect(view.getUint16(32, true)).toBe(2) // BlockAlign
      expect(view.getUint16(34, true)).toBe(16) // BitsPerSample
      expect(readAscii(wav, 36, 4)).toBe('data')
      expect(view.getUint32(40, true)).toBe(dataSize)
    }
  })

  it('is 100% deterministic across repeated calls', () => {
    const a = synthesizeSfxPcm('snapshot_capture', 44100)
    const b = synthesizeSfxPcm('snapshot_capture', 44100)
    expect(a.samples.length).toBe(b.samples.length)
    for (let i = 0; i < a.samples.length; i++) {
      expect(a.samples[i]).toBe(b.samples[i])
    }
  })

  it('guarantees seamless loop-boundary continuity on all 4 terrain_* loops', () => {
    const terrainSpecs = MIT_SFX_SPECS.filter((s) => s.loop)
    expect(terrainSpecs.map((s) => s.id).sort()).toEqual([
      'terrain_flatten',
      'terrain_lower',
      'terrain_raise',
      'terrain_smooth',
    ])

    for (const spec of terrainSpecs) {
      const sfx = synthesizeSfxPcm(spec.id, 44100)
      const samples = sfx.samples
      const n = samples.length

      expect(sfx.durationSec).toBeCloseTo(1.2, 2)

      // Measure sample-to-sample jump across the wrap boundary vs. typical step
      const wrapJump = Math.abs((samples[0] ?? 0) - (samples[n - 1] ?? 0))
      let sumStep = 0
      for (let i = 1; i < n; i++) {
        sumStep += Math.abs((samples[i] ?? 0) - (samples[i - 1] ?? 0))
      }
      const meanStep = sumStep / (n - 1)

      // Wrap step must stay well within natural band-limited motion (no click/pop)
      expect(wrapJump).toBeLessThan(Math.max(0.08, meanStep * 6))

      // Confirm loop loudness stays even across start and end windows (no fade-out dip)
      const win = Math.round(0.1 * sfx.sampleRate)
      let startSq = 0
      let endSq = 0
      for (let i = 0; i < win; i++) {
        const s0 = samples[i] ?? 0
        const s1 = samples[n - win + i] ?? 0
        startSq += s0 * s0
        endSq += s1 * s1
      }
      const startRms = Math.sqrt(startSq / win)
      const endRms = Math.sqrt(endSq / win)
      const ratio = startRms / Math.max(1e-6, endRms)
      expect(ratio).toBeGreaterThan(0.55)
      expect(ratio).toBeLessThan(1.8)
    }
  })

  it('rejects unknown cue IDs and invalid sample rates', () => {
    expect(() => synthesizeSfxPcm('nonexistent_cue_xyz')).toThrow()
    expect(() => synthesizeSfxPcm('menu_click', 100)).toThrow()
  })
})

describe('MIT Procedural Sunset HDRI & Radiance RGBE Encoder', () => {
  it('matches MIT_HDRI_SPEC defaults and synthesizes HDR dynamic range', () => {
    expect(MIT_HDRI_SPEC.width).toBe(1024)
    expect(MIT_HDRI_SPEC.height).toBe(512)

    const hdri = synthesizeSunsetHdri(128, 64)
    expect(hdri.width).toBe(128)
    expect(hdri.height).toBe(64)
    expect(hdri.rgb.length).toBe(128 * 64 * 3)

    let maxVal = 0
    let minGroundLum = Number.POSITIVE_INFINITY
    for (let i = 0; i < hdri.rgb.length; i++) {
      const v = hdri.rgb[i] ?? Number.NaN
      expect(Number.isFinite(v)).toBe(true)
      expect(v).toBeGreaterThanOrEqual(0)
      if (v > maxVal) maxVal = v
    }

    // HDR sun disc must exceed linear LDR range significantly (> 5.0)
    expect(maxVal).toBeGreaterThan(5.0)
    expect(maxVal).toBeLessThan(35.0)

    // Zenith row (y = 0) should be cool twilight blue (B > R)
    let zenithR = 0
    let zenithB = 0
    for (let x = 0; x < hdri.width; x++) {
      zenithR += hdri.rgb[x * 3] ?? 0
      zenithB += hdri.rgb[x * 3 + 2] ?? 0
    }
    expect(zenithB).toBeGreaterThan(zenithR)

    // Horizon band near y = height / 2 - 1 should be warm golden amber (R > B)
    const horizonRow = Math.floor(hdri.height / 2) - 1
    let horizR = 0
    let horizB = 0
    for (let x = 0; x < hdri.width; x++) {
      const idx = (horizonRow * hdri.width + x) * 3
      horizR += hdri.rgb[idx] ?? 0
      horizB += hdri.rgb[idx + 2] ?? 0
    }
    expect(horizR).toBeGreaterThan(horizB)

    // Ground hemisphere (bottom 25% rows) must have warm grounded bounce (never pitch black)
    for (let y = Math.floor(hdri.height * 0.75); y < hdri.height; y++) {
      for (let x = 0; x < hdri.width; x++) {
        const idx = (y * hdri.width + x) * 3
        const lum =
          0.2126 * (hdri.rgb[idx] ?? 0) +
          0.7152 * (hdri.rgb[idx + 1] ?? 0) +
          0.0722 * (hdri.rgb[idx + 2] ?? 0)
        if (lum < minGroundLum) minGroundLum = lum
      }
    }
    expect(minGroundLum).toBeGreaterThan(0.05)
  })

  it('wraps seamlessly across horizontal longitude u = 0 / 1', () => {
    const hdri = synthesizeSunsetHdri(128, 64)
    let maxWrapDiff = 0
    let sumWrapDiff = 0
    let sumAdjDiff = 0

    for (let y = 0; y < hdri.height; y++) {
      const i0 = (y * hdri.width + 0) * 3
      const i1 = (y * hdri.width + 1) * 3
      const iLast = (y * hdri.width + (hdri.width - 1)) * 3

      for (let c = 0; c < 3; c++) {
        const wrapDiff = Math.abs((hdri.rgb[i0 + c] ?? 0) - (hdri.rgb[iLast + c] ?? 0))
        const adjDiff = Math.abs((hdri.rgb[i0 + c] ?? 0) - (hdri.rgb[i1 + c] ?? 0))
        if (wrapDiff > maxWrapDiff) maxWrapDiff = wrapDiff
        sumWrapDiff += wrapDiff
        sumAdjDiff += adjDiff
      }
    }

    const avgWrap = sumWrapDiff / (hdri.height * 3)
    const avgAdj = sumAdjDiff / (hdri.height * 3)
    expect(maxWrapDiff).toBeLessThan(0.08)
    expect(avgWrap).toBeLessThan(Math.max(0.02, avgAdj * 2.0))
  })

  it('encodes valid Radiance RGBE .hdr and parses cleanly via Three.js HDRLoader', () => {
    const hdri = synthesizeSunsetHdri(128, 64)
    const rgbe = encodeRadianceRgbe(hdri.rgb, hdri.width, hdri.height)

    // Verify Radiance ASCII header markers
    const headerPreview = readAscii(rgbe, 0, Math.min(256, rgbe.byteLength))
    expect(headerPreview.startsWith('#?RADIANCE\n')).toBe(true)
    expect(headerPreview).toContain('FORMAT=32-bit_rle_rgbe\n')
    expect(headerPreview).toContain('\n-Y 64 +X 128\n')

    // Parse with Three.js HDRLoader (FloatType) and verify pixel round-trip fidelity
    const floatLoader = new HDRLoader()
    floatLoader.setDataType(FloatType)
    const parsedFloat = floatLoader.parse(toArrayBuffer(rgbe))

    expect(parsedFloat.width).toBe(128)
    expect(parsedFloat.height).toBe(64)
    expect(parsedFloat.data).toBeInstanceOf(Float32Array)
    const floatData = parsedFloat.data
    if (!(floatData instanceof Float32Array)) {
      throw new Error('Expected Float32Array from HDRLoader(FloatType)')
    }
    expect(floatData.length).toBe(128 * 64 * 4)

    let parsedMax = 0
    let maxRelErr = 0
    for (let p = 0; p < 128 * 64; p++) {
      for (let c = 0; c < 3; c++) {
        const orig = hdri.rgb[p * 3 + c] ?? 0
        const decoded = floatData[p * 4 + c] ?? Number.NaN
        expect(Number.isFinite(decoded)).toBe(true)
        if (decoded > parsedMax) parsedMax = decoded
        if (orig > 0.05) {
          const relErr = Math.abs(decoded - orig) / orig
          if (relErr > maxRelErr) maxRelErr = relErr
        }
      }
    }
    expect(parsedMax).toBeGreaterThan(5.0)
    // 8-bit shared-exponent RGBE quantization accuracy is within ~3%
    expect(maxRelErr).toBeLessThan(0.04)

    // Also verify default HalfFloatType parsing
    const halfLoader = new HDRLoader()
    halfLoader.setDataType(HalfFloatType)
    const parsedHalf = halfLoader.parse(toArrayBuffer(rgbe))
    expect(parsedHalf.width).toBe(128)
    expect(parsedHalf.height).toBe(64)
    expect(parsedHalf.data).toBeInstanceOf(Uint16Array)
    if (!(parsedHalf.data instanceof Uint16Array)) {
      throw new Error('Expected Uint16Array from HDRLoader(HalfFloatType)')
    }
    expect(parsedHalf.data.length).toBe(128 * 64 * 4)
  })

  it('also supports flat uncompressed Radiance RGBE for narrow widths (< 8)', () => {
    const tiny = synthesizeSunsetHdri(4, 2)
    const rgbe = encodeRadianceRgbe(tiny.rgb, tiny.width, tiny.height)
    const loader = new HDRLoader()
    loader.setDataType(FloatType)
    const parsed = loader.parse(toArrayBuffer(rgbe))
    expect(parsed.width).toBe(4)
    expect(parsed.height).toBe(2)
    expect(parsed.data).toBeInstanceOf(Float32Array)
    if (!(parsed.data instanceof Float32Array)) {
      throw new Error('Expected Float32Array from HDRLoader(FloatType)')
    }
    expect(parsed.data.length).toBe(4 * 2 * 4)
  })
})

describe('Module Purity Invariant (src/sfx/* and src/hdri/*)', () => {
  it('has ZERO imports from react, three, @pascal-app/*, next, or node:*', async () => {
    const files = [
      'src/sfx/synth.ts',
      'src/sfx/index.ts',
      'src/hdri/sky.ts',
      'src/hdri/index.ts',
    ]
    const forbidden = /\b(?:from|import)\s*['"](?:react|three|@pascal-app\/|next|node:)/
    for (const rel of files) {
      const content = await Bun.file(new URL(`../../${rel}`, import.meta.url)).text()
      expect(forbidden.test(content)).toBe(false)
    }
  })
})
