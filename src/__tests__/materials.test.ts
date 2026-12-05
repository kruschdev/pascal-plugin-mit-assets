import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { zstdCompressSync, zstdDecompressSync } from 'node:zlib'
import {
  KHR_DF_CHANNEL_RGBSDA_ALPHA,
  KHR_DF_CHANNEL_RGBSDA_BLUE,
  KHR_DF_CHANNEL_RGBSDA_GREEN,
  KHR_DF_CHANNEL_RGBSDA_RED,
  KHR_DF_FLAG_ALPHA_STRAIGHT,
  KHR_DF_MODEL_RGBSDA,
  KHR_DF_PRIMARIES_BT709,
  KHR_DF_SAMPLE_DATATYPE_LINEAR,
  KHR_DF_TRANSFER_LINEAR,
  KHR_DF_TRANSFER_SRGB,
  KHR_SUPERCOMPRESSION_NONE,
  KHR_SUPERCOMPRESSION_ZSTD,
  VK_FORMAT_R8G8B8A8_SRGB,
  VK_FORMAT_R8G8B8A8_UNORM,
  read as readKtx2,
} from 'ktx-parse'
import { MIT_MATERIAL_SPECS, type MitMaterialPattern, type MitMaterialSpec } from '../manifest'
import {
  KTX2_WRITER_ID,
  createSeededRng,
  encodeKtx2Rgba8,
  fnv1a32,
  hexToRgb,
  hsvToRgb,
  inferChannelFromFilename,
  periodicFbm2D,
  periodicValueNoise2D,
  periodicVoronoi2D,
  rgbToHsv,
  synthesizeMaterialPack,
} from '../materials'

function computeRgbVariance(buf: Uint8ClampedArray): number {
  const n = buf.length / 4
  let meanR = 0
  let meanG = 0
  let meanB = 0
  for (let i = 0; i < buf.length; i += 4) {
    meanR += buf[i]!
    meanG += buf[i + 1]!
    meanB += buf[i + 2]!
  }
  meanR /= n
  meanG /= n
  meanB /= n

  let varSum = 0
  for (let i = 0; i < buf.length; i += 4) {
    const dr = buf[i]! - meanR
    const dg = buf[i + 1]! - meanG
    const db = buf[i + 2]! - meanB
    varSum += dr * dr + dg * dg + db * db
  }
  return varSum / n
}

function computeMeanRed(buf: Uint8ClampedArray): number {
  let sum = 0
  const n = buf.length / 4
  for (let i = 0; i < buf.length; i += 4) {
    sum += buf[i]!
  }
  return sum / n
}

/**
 * Measures seamless edge continuity by comparing the mean absolute RGB delta across
 * the horizontal/vertical wrap boundaries against the maximum interior 1-pixel column/row step.
 * A seamless periodic texture has wrap MAD <= max interior step MAD (within noise tolerance).
 */
function measureSeamContinuity(buf: Uint8ClampedArray, size: number): {
  wrapXMad: number
  maxInteriorXMad: number
  wrapYMad: number
  maxInteriorYMad: number
} {
  const colMad = (x0: number, x1: number): number => {
    let sum = 0
    for (let y = 0; y < size; y++) {
      const a = (y * size + x0) * 4
      const b = (y * size + x1) * 4
      sum +=
        (Math.abs(buf[a]! - buf[b]!) +
          Math.abs(buf[a + 1]! - buf[b + 1]!) +
          Math.abs(buf[a + 2]! - buf[b + 2]!)) /
        3
    }
    return sum / size
  }

  const rowMad = (y0: number, y1: number): number => {
    let sum = 0
    for (let x = 0; x < size; x++) {
      const a = (y0 * size + x) * 4
      const b = (y1 * size + x) * 4
      sum +=
        (Math.abs(buf[a]! - buf[b]!) +
          Math.abs(buf[a + 1]! - buf[b + 1]!) +
          Math.abs(buf[a + 2]! - buf[b + 2]!)) /
        3
    }
    return sum / size
  }

  const wrapXMad = colMad(size - 1, 0)
  let maxInteriorXMad = 0
  for (let x = 0; x < size - 1; x++) {
    const d = colMad(x, x + 1)
    if (d > maxInteriorXMad) maxInteriorXMad = d
  }

  const wrapYMad = rowMad(size - 1, 0)
  let maxInteriorYMad = 0
  for (let y = 0; y < size - 1; y++) {
    const d = rowMad(y, y + 1)
    if (d > maxInteriorYMad) maxInteriorYMad = d
  }

  return { wrapXMad, maxInteriorXMad, wrapYMad, maxInteriorYMad }
}

describe('materials browser-purity boundary', () => {
  const materialFiles = ['noise.ts', 'patterns.ts', 'ktx2.ts', 'index.ts']
  const forbiddenImport = /from\s+['"](?:react|three|next|@pascal-app\/|node:)/

  for (const file of materialFiles) {
    it(`src/materials/${file} has zero forbidden runtime/node imports`, () => {
      const src = readFileSync(resolve(import.meta.dir, '../materials', file), 'utf8')
      expect(forbiddenImport.test(src)).toBe(false)
    })
  }
})

describe('noise & color primitives', () => {
  it('produces deterministic FNV-1a hashes and Mulberry32 sequences', () => {
    expect(fnv1a32('concrete/concrete_plate')).toBe(fnv1a32('concrete/concrete_plate'))
    expect(fnv1a32('concrete/concrete_plate')).not.toBe(fnv1a32('concrete/concrete_raw'))

    const rngA = createSeededRng('wood/woodparquet_99')
    const rngB = createSeededRng('wood/woodparquet_99')
    for (let i = 0; i < 32; i++) {
      const a = rngA()
      const b = rngB()
      expect(a).toBe(b)
      expect(a).toBeGreaterThanOrEqual(0)
      expect(a).toBeLessThan(1)
    }
  })

  it('is strictly periodic on [0, 1) x [0, 1) for value noise, fBM, and Voronoi', () => {
    const seed = fnv1a32('periodicity-check')
    for (let i = 0; i < 16; i++) {
      const t = (i + 0.37) / 16
      expect(Math.abs(periodicValueNoise2D(0, t, 7, 5, seed) - periodicValueNoise2D(1, t, 7, 5, seed))).toBeLessThan(
        1e-12,
      )
      expect(Math.abs(periodicValueNoise2D(t, 0, 7, 5, seed) - periodicValueNoise2D(t, 1, 7, 5, seed))).toBeLessThan(
        1e-12,
      )
      expect(Math.abs(periodicFbm2D(0, t, 4, 6, 4, seed) - periodicFbm2D(1, t, 4, 6, 4, seed))).toBeLessThan(1e-12)
      expect(Math.abs(periodicFbm2D(t, 0, 4, 6, 4, seed) - periodicFbm2D(t, 1, 4, 6, 4, seed))).toBeLessThan(1e-12)

      const vx0 = periodicVoronoi2D(0, t, 6, 8, seed)
      const vx1 = periodicVoronoi2D(1, t, 6, 8, seed)
      expect(Math.abs(vx0.f1 - vx1.f1)).toBeLessThan(1e-12)
      expect(Math.abs(vx0.edgeDist - vx1.edgeDist)).toBeLessThan(1e-12)
      expect(vx0.cellId).toBe(vx1.cellId)

      const vy0 = periodicVoronoi2D(t, 0, 6, 8, seed)
      const vy1 = periodicVoronoi2D(t, 1, 6, 8, seed)
      expect(Math.abs(vy0.f1 - vy1.f1)).toBeLessThan(1e-12)
      expect(vy0.cellId).toBe(vy1.cellId)
    }
  })

  it('round-trips hexToRgb and RGB <-> HSV conversions cleanly', () => {
    expect(hexToRgb('#cb845d')).toEqual([203, 132, 93])
    expect(hexToRgb('#fff')).toEqual([255, 255, 255])
    const [h, s, v] = rgbToHsv(203, 132, 93)
    const back = hsvToRgb(h, s, v)
    expect(Math.abs(back[0] - 203)).toBeLessThanOrEqual(1)
    expect(Math.abs(back[1] - 132)).toBeLessThanOrEqual(1)
    expect(Math.abs(back[2] - 93)).toBeLessThanOrEqual(1)
  })
})

describe('procedural PBR synthesis across all 68 MIT_MATERIAL_SPECS (36 patterns)', () => {
  const SIZE = 64
  const BYTES = SIZE * SIZE * 4

  it('covers all 68 specs and all 36 unique MitMaterialPattern values', () => {
    expect(MIT_MATERIAL_SPECS.length).toBe(68)
    const patterns = new Set<MitMaterialPattern>(MIT_MATERIAL_SPECS.map((s) => s.pattern))
    expect(patterns.size).toBe(36)
  })

  it('synthesizes every single one of the 68 specs with valid variance, normals, metallic physics, and seamless edges', () => {
    for (const spec of MIT_MATERIAL_SPECS) {
      const maps = synthesizeMaterialPack(spec, SIZE)
      expect(maps.width).toBe(SIZE)
      expect(maps.height).toBe(SIZE)
      expect(maps.albedo.byteLength).toBe(BYTES)
      expect(maps.normal.byteLength).toBe(BYTES)
      expect(maps.roughness.byteLength).toBe(BYTES)
      expect(maps.ao.byteLength).toBe(BYTES)
      expect(maps.metallic.byteLength).toBe(BYTES)

      // Non-constant pixel variance on albedo, normal, roughness, and ao
      expect(computeRgbVariance(maps.albedo)).toBeGreaterThan(1)
      expect(computeRgbVariance(maps.normal)).toBeGreaterThan(0.5)
      expect(computeRgbVariance(maps.roughness)).toBeGreaterThan(1)
      expect(computeRgbVariance(maps.ao)).toBeGreaterThan(1)

      // Valid tangent-space unit-length normal map with Z > 128 and opaque alpha
      let minNz = 255
      for (let i = 0; i < BYTES; i += 4) {
        const nx = (maps.normal[i]! / 255) * 2 - 1
        const ny = (maps.normal[i + 1]! / 255) * 2 - 1
        const nzByte = maps.normal[i + 2]!
        const nz = (nzByte / 255) * 2 - 1
        if (nzByte < minNz) minNz = nzByte
        const len = Math.hypot(nx, ny, nz)
        expect(len).toBeGreaterThan(0.95)
        expect(len).toBeLessThan(1.05)
        expect(maps.albedo[i + 3]).toBe(255)
        expect(maps.normal[i + 3]).toBe(255)
      }
      expect(minNz).toBeGreaterThan(128)

      // Metallic physical correctness
      const meanMetal = computeMeanRed(maps.metallic)
      if (spec.category === 'metal') {
        expect(meanMetal).toBeGreaterThan(180)
      } else if (spec.pattern === 'garage-panel') {
        expect(meanMetal).toBeGreaterThan(20)
        expect(meanMetal).toBeLessThan(80)
      } else {
        expect(meanMetal).toBe(0)
      }

      // Seamless edge wrap continuity on both albedo and normal maps
      const albedoSeams = measureSeamContinuity(maps.albedo, SIZE)
      expect(albedoSeams.wrapXMad).toBeLessThanOrEqual(albedoSeams.maxInteriorXMad * 1.15 + 1.5)
      expect(albedoSeams.wrapYMad).toBeLessThanOrEqual(albedoSeams.maxInteriorYMad * 1.15 + 1.5)

      const normalSeams = measureSeamContinuity(maps.normal, SIZE)
      expect(normalSeams.wrapXMad).toBeLessThanOrEqual(normalSeams.maxInteriorXMad * 1.15 + 1.5)
      expect(normalSeams.wrapYMad).toBeLessThanOrEqual(normalSeams.maxInteriorYMad * 1.15 + 1.5)
    }
  })

  it('is 100% deterministic for identical specs and distinct across patterns', () => {
    const specA = MIT_MATERIAL_SPECS[0]!
    const run1 = synthesizeMaterialPack(specA, 32)
    const run2 = synthesizeMaterialPack(specA, 32)
    expect(Buffer.from(run1.albedo).equals(Buffer.from(run2.albedo))).toBe(true)
    expect(Buffer.from(run1.normal).equals(Buffer.from(run2.normal))).toBe(true)

    // Compare distinct wood patterns given the same seed & previewColor
    const probeBase: Omit<MitMaterialSpec, 'pattern'> = {
      id: 'test/probe',
      category: 'wood',
      pack: 'probe',
      previewColor: '#a87d50',
      ktx2Files: [],
      webpFiles: [],
      thumbFile: '',
    }
    const fine = synthesizeMaterialPack({ ...probeBase, pattern: 'wood-fine' }, 32)
    const chevron = synthesizeMaterialPack({ ...probeBase, pattern: 'wood-chevron' }, 32)
    const parquet = synthesizeMaterialPack({ ...probeBase, pattern: 'wood-parquet' }, 32)
    const sqParquet = synthesizeMaterialPack({ ...probeBase, pattern: 'wood-square-parquet' }, 32)

    expect(Buffer.from(fine.albedo).equals(Buffer.from(chevron.albedo))).toBe(false)
    expect(Buffer.from(chevron.albedo).equals(Buffer.from(parquet.albedo))).toBe(false)
    expect(Buffer.from(parquet.albedo).equals(Buffer.from(sqParquet.albedo))).toBe(false)
  })
})

describe('KTX2 RGBA8 encoding & ktx-parse round-trip', () => {
  const sampleSpec = MIT_MATERIAL_SPECS.find((s) => s.id === 'wood/hungarian_parquet_10')!
  const maps = synthesizeMaterialPack(sampleSpec, 64)

  it('round-trips uncompressed sRGB albedo KTX2 with valid DFD and writer metadata', () => {
    const ktx2Bytes = encodeKtx2Rgba8(maps.albedo, maps.width, maps.height, true)
    const parsed = readKtx2(ktx2Bytes)

    expect(parsed.vkFormat).toBe(VK_FORMAT_R8G8B8A8_SRGB)
    expect(parsed.typeSize).toBe(1)
    expect(parsed.pixelWidth).toBe(64)
    expect(parsed.pixelHeight).toBe(64)
    expect(parsed.pixelDepth).toBe(0)
    expect(parsed.layerCount).toBe(0)
    expect(parsed.faceCount).toBe(1)
    expect(parsed.supercompressionScheme).toBe(KHR_SUPERCOMPRESSION_NONE)
    expect(parsed.keyValue.KTXwriter).toBe(KTX2_WRITER_ID)
    expect(parsed.levels.length).toBe(1)

    const dfd = parsed.dataFormatDescriptor[0]!
    expect(dfd.colorModel).toBe(KHR_DF_MODEL_RGBSDA)
    expect(dfd.colorPrimaries).toBe(KHR_DF_PRIMARIES_BT709)
    expect(dfd.transferFunction).toBe(KHR_DF_TRANSFER_SRGB)
    expect(dfd.flags).toBe(KHR_DF_FLAG_ALPHA_STRAIGHT)
    expect(dfd.bytesPlane[0]).toBe(4)
    expect(dfd.samples.length).toBe(4)
    expect(dfd.samples[0]!.channelType).toBe(KHR_DF_CHANNEL_RGBSDA_RED)
    expect(dfd.samples[1]!.channelType).toBe(KHR_DF_CHANNEL_RGBSDA_GREEN)
    expect(dfd.samples[2]!.channelType).toBe(KHR_DF_CHANNEL_RGBSDA_BLUE)
    expect(dfd.samples[3]!.channelType).toBe(KHR_DF_CHANNEL_RGBSDA_ALPHA | KHR_DF_SAMPLE_DATATYPE_LINEAR)

    const level = parsed.levels[0]!
    expect(level.uncompressedByteLength).toBe(maps.albedo.byteLength)
    expect(Buffer.from(level.levelData).equals(Buffer.from(maps.albedo))).toBe(true)
  })

  it('round-trips uncompressed linear normal/roughness KTX2', () => {
    const ktx2Bytes = encodeKtx2Rgba8(maps.normal, maps.width, maps.height, false)
    const parsed = readKtx2(ktx2Bytes)

    expect(parsed.vkFormat).toBe(VK_FORMAT_R8G8B8A8_UNORM)
    expect(parsed.supercompressionScheme).toBe(KHR_SUPERCOMPRESSION_NONE)
    expect(parsed.dataFormatDescriptor[0]!.transferFunction).toBe(KHR_DF_TRANSFER_LINEAR)
    expect(parsed.dataFormatDescriptor[0]!.samples[3]!.channelType).toBe(KHR_DF_CHANNEL_RGBSDA_ALPHA)
    expect(Buffer.from(parsed.levels[0]!.levelData).equals(Buffer.from(maps.normal))).toBe(true)
  })

  it('round-trips ZSTD-supercompressed KTX2 via optional compressZstd callback', () => {
    const zstdCompress = (bytes: Uint8Array): Uint8Array => new Uint8Array(zstdCompressSync(bytes))
    const ktx2Bytes = encodeKtx2Rgba8(maps.albedo, maps.width, maps.height, true, zstdCompress)
    const parsed = readKtx2(ktx2Bytes)

    expect(parsed.vkFormat).toBe(VK_FORMAT_R8G8B8A8_SRGB)
    expect(parsed.supercompressionScheme).toBe(KHR_SUPERCOMPRESSION_ZSTD)
    expect(parsed.keyValue.KTXwriter).toBe(KTX2_WRITER_ID)
    expect(parsed.levels.length).toBe(1)

    const level = parsed.levels[0]!
    expect(level.uncompressedByteLength).toBe(maps.albedo.byteLength)
    expect(level.levelData.byteLength).toBeLessThan(maps.albedo.byteLength)

    const inflated = new Uint8Array(zstdDecompressSync(level.levelData))
    expect(Buffer.from(inflated).equals(Buffer.from(maps.albedo))).toBe(true)
  })

  it('throws on invalid dimensions or mismatched buffer length', () => {
    expect(() => encodeKtx2Rgba8(new Uint8Array(16), 0, 2, true)).toThrow(RangeError)
    expect(() => encodeKtx2Rgba8(new Uint8Array(12), 2, 2, true)).toThrow(RangeError)
  })
})

describe('inferChannelFromFilename', () => {
  it('classifies all 458 manifest material files accurately', () => {
    let totalFiles = 0
    for (const spec of MIT_MATERIAL_SPECS) {
      expect(inferChannelFromFilename(spec.thumbFile)).toBe('thumb')
      totalFiles++

      for (const file of [...spec.ktx2Files, ...spec.webpFiles]) {
        totalFiles++
        const ch = inferChannelFromFilename(file)
        const base = file.split('/').pop()!.toLowerCase()
        if (base.includes('normal')) expect(ch).toBe('normal')
        else if (base.includes('roughness') || base.includes('specular')) expect(ch).toBe('roughness')
        else if (base.includes('ambientocclusion') || /(?:^|[_-])ao(?:[_.-]|$)/.test(base)) expect(ch).toBe('ao')
        else if (base.includes('metallic')) expect(ch).toBe('metallic')
        else expect(ch).toBe('albedo')
      }
    }
    expect(totalFiles).toBe(458)
  })
})
