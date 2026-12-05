/* Clean-room MIT procedural PBR materials & Khronos KTX2 encoder public entry (browser-safe). */

export {
  clamp,
  clampByte,
  createSeededRng,
  fnv1a32,
  fract,
  hash2D,
  hash2DVec,
  hexToRgb,
  hsvToRgb,
  lerp,
  mixRgb,
  modulateRgb,
  mulberry32,
  periodicDomainWarpFbm2D,
  periodicFbm2D,
  periodicRidgedFbm2D,
  periodicValueNoise2D,
  periodicVoronoi2D,
  quintic,
  rgbToHsv,
  scaleRgb,
  smoothstep,
  wrapInt,
  type HsvTuple,
  type RgbModulation,
  type RgbTuple,
  type VoronoiSample,
} from './noise'

export { synthesizeMaterialPack, type SynthesizedMaterialMaps } from './patterns'

export { encodeKtx2Rgba8, KTX2_WRITER_ID, type ZstdCompressor } from './ktx2'

export type MaterialChannel = 'albedo' | 'normal' | 'roughness' | 'ao' | 'metallic' | 'thumb'

/**
 * Infers the PBR texture channel (or thumbnail role) from a material asset path or filename.
 * Matches Pascal's `.ktx2` and `.webp` naming conventions (`basecolor`, `diffuse`, `normal`,
 * `roughness`, `specular`, `specularLevel`, `ao`, `ambientOcclusion`, `metallic`, `thumb`).
 */
export function inferChannelFromFilename(filename: string): MaterialChannel {
  const clean = filename.split(/[?#]/, 1)[0] ?? filename
  const base = (clean.split(/[\\/]/).pop() ?? clean).toLowerCase()
  const stem = base.replace(/\.(ktx2|webp|png|jpe?g)$/i, '')

  if (/(?:^|[._-])thumb(?:[._-]|$)/.test(stem)) return 'thumb'
  if (/(?:^|[._-])normal(?:gl|dx)?(?:[._-]|$)/.test(stem)) return 'normal'
  if (/(?:^|[._-])(roughness|specularlevel|specular)(?:[._-]|$)/.test(stem)) return 'roughness'
  if (/(?:^|[._-])(ambientocclusion|ao)(?:[._-]|$)/.test(stem)) return 'ao'
  if (/(?:^|[._-])(metallic|metalness)(?:[._-]|$)/.test(stem)) return 'metallic'
  if (/(?:^|[._-])(basecolor|diffuse|albedo|color)(?:[._-]|$)/.test(stem)) return 'albedo'
  return 'albedo'
}
