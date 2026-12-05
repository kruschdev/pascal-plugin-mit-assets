/* Clean-room MIT procedural PBR material synthesizer covering all 36 MitMaterialPattern variants. */

import type { MitMaterialPattern, MitMaterialSpec } from '../manifest'
import {
  clamp,
  clampByte,
  fnv1a32,
  fract,
  hash2D,
  hexToRgb,
  lerp,
  mixRgb,
  modulateRgb,
  periodicDomainWarpFbm2D,
  periodicFbm2D,
  periodicRidgedFbm2D,
  periodicValueNoise2D,
  periodicVoronoi2D,
  smoothstep,
  wrapInt,
} from './noise'

const TWO_PI = Math.PI * 2

export type SynthesizedMaterialMaps = {
  width: number
  height: number
  albedo: Uint8ClampedArray
  normal: Uint8ClampedArray
  roughness: Uint8ClampedArray
  ao: Uint8ClampedArray
  metallic: Uint8ClampedArray
}

type PixelSample = {
  r: number
  g: number
  b: number
  height: number
  roughness: number
  ao: number
  metallic: number
}

type PatternConfig = {
  normalStrength: number
  aoCavityStrength: number
  globalHeightAo: number
}

type EvalContext = {
  baseRgb: readonly [number, number, number]
  seed: number
  lightTint: readonly [number, number, number]
  darkTint: readonly [number, number, number]
  warmTint: readonly [number, number, number]
  coolTint: readonly [number, number, number]
  groutRgb: readonly [number, number, number]
}

const PATTERN_CONFIG: Record<MitMaterialPattern, PatternConfig> = {
  'concrete-plate': { normalStrength: 2.8, aoCavityStrength: 1.8, globalHeightAo: 0.08 },
  'concrete-polished': { normalStrength: 1.1, aoCavityStrength: 0.9, globalHeightAo: 0.04 },
  'concrete-raw': { normalStrength: 3.6, aoCavityStrength: 2.2, globalHeightAo: 0.1 },
  plaster: { normalStrength: 1.8, aoCavityStrength: 1.2, globalHeightAo: 0.06 },
  drywall: { normalStrength: 1.0, aoCavityStrength: 0.9, globalHeightAo: 0.04 },
  stucco: { normalStrength: 4.2, aoCavityStrength: 2.4, globalHeightAo: 0.1 },
  cotton: { normalStrength: 2.4, aoCavityStrength: 1.8, globalHeightAo: 0.07 },
  linen: { normalStrength: 2.9, aoCavityStrength: 2.0, globalHeightAo: 0.08 },
  velvet: { normalStrength: 1.6, aoCavityStrength: 1.2, globalHeightAo: 0.06 },
  suede: { normalStrength: 2.0, aoCavityStrength: 1.4, globalHeightAo: 0.06 },
  wool: { normalStrength: 3.4, aoCavityStrength: 2.2, globalHeightAo: 0.09 },
  boucle: { normalStrength: 4.4, aoCavityStrength: 2.8, globalHeightAo: 0.12 },
  leather: { normalStrength: 3.0, aoCavityStrength: 2.2, globalHeightAo: 0.09 },
  copper: { normalStrength: 1.7, aoCavityStrength: 1.1, globalHeightAo: 0.04 },
  'polished-metal': { normalStrength: 0.9, aoCavityStrength: 0.7, globalHeightAo: 0.02 },
  'brushed-metal': { normalStrength: 1.5, aoCavityStrength: 1.0, globalHeightAo: 0.03 },
  'roof-shingles': { normalStrength: 4.5, aoCavityStrength: 2.5, globalHeightAo: 0.12 },
  'roof-tiles': { normalStrength: 5.0, aoCavityStrength: 2.6, globalHeightAo: 0.14 },
  'board-batten': { normalStrength: 4.0, aoCavityStrength: 2.2, globalHeightAo: 0.1 },
  'lap-siding': { normalStrength: 4.2, aoCavityStrength: 2.4, globalHeightAo: 0.11 },
  'wood-fine': { normalStrength: 1.9, aoCavityStrength: 1.4, globalHeightAo: 0.05 },
  'wood-plank': { normalStrength: 3.0, aoCavityStrength: 2.0, globalHeightAo: 0.08 },
  'wood-parquet': { normalStrength: 3.1, aoCavityStrength: 2.1, globalHeightAo: 0.08 },
  'wood-chevron': { normalStrength: 3.1, aoCavityStrength: 2.1, globalHeightAo: 0.08 },
  'wood-square-parquet': { normalStrength: 3.2, aoCavityStrength: 2.2, globalHeightAo: 0.08 },
  brick: { normalStrength: 4.8, aoCavityStrength: 2.6, globalHeightAo: 0.12 },
  'stone-wall': { normalStrength: 5.2, aoCavityStrength: 2.8, globalHeightAo: 0.14 },
  terrazzo: { normalStrength: 1.5, aoCavityStrength: 1.1, globalHeightAo: 0.05 },
  'marble-stone': { normalStrength: 1.4, aoCavityStrength: 1.0, globalHeightAo: 0.04 },
  'mosaic-tile': { normalStrength: 3.6, aoCavityStrength: 2.2, globalHeightAo: 0.09 },
  'pool-tile': { normalStrength: 3.4, aoCavityStrength: 2.0, globalHeightAo: 0.08 },
  'checker-tile': { normalStrength: 2.8, aoCavityStrength: 1.8, globalHeightAo: 0.07 },
  'garage-panel': { normalStrength: 3.6, aoCavityStrength: 2.0, globalHeightAo: 0.09 },
  earth: { normalStrength: 4.6, aoCavityStrength: 2.6, globalHeightAo: 0.12 },
  'terracotta-tile': { normalStrength: 3.8, aoCavityStrength: 2.4, globalHeightAo: 0.1 },
  'ceramic-tile': { normalStrength: 2.8, aoCavityStrength: 1.9, globalHeightAo: 0.07 },
}

function setRgb(out: PixelSample, r: number, g: number, b: number): void {
  out.r = r
  out.g = g
  out.b = b
}

function applyRgbTint(
  out: PixelSample,
  base: readonly [number, number, number],
  mul: number,
  add = 0,
): void {
  out.r = base[0] * mul + add
  out.g = base[1] * mul + add
  out.b = base[2] * mul + add
}

function blendOutWithRgb(out: PixelSample, rgb: readonly [number, number, number], t: number): void {
  const k = clamp(t, 0, 1)
  out.r = out.r + (rgb[0] - out.r) * k
  out.g = out.g + (rgb[1] - out.g) * k
  out.b = out.b + (rgb[2] - out.b) * k
}

/** Seamless organic wood grain evaluator (strictly periodic when `ringCount` is integer). */
function evalWoodGrain(
  u: number,
  v: number,
  seed: number,
  alongPeriod: number,
  acrossPeriod: number,
  ringCount: number,
): { ring: number; pore: number; ray: number } {
  const warp = (periodicFbm2D(u, v, alongPeriod, acrossPeriod, 3, seed, 0.55) - 0.5) * 0.9
  const fineWarp = (periodicValueNoise2D(u, v, alongPeriod * 2, acrossPeriod * 4, (seed + 71) >>> 0) - 0.5) * 0.22
  const wave = 0.5 + 0.5 * Math.sin(TWO_PI * (v * ringCount + warp + fineWarp))
  const ring = Math.pow(wave, 0.65) * 0.72 + Math.pow(wave, 3.2) * 0.28
  const pore = periodicFbm2D(u, v, alongPeriod * 2, acrossPeriod * 10, 2, (seed + 193) >>> 0, 0.5)
  const ray = periodicValueNoise2D(u, v, alongPeriod * 6, acrossPeriod * 2, (seed + 311) >>> 0)
  return { ring, pore, ray }
}

/** Write wood surface shading for a plank/block with bevel and per-plank tone shift. */
function shadeWoodBlock(
  out: PixelSample,
  ctx: EvalContext,
  along: number,
  across: number,
  plankSeed: number,
  bevelMask: number,
  grainRepeatAcross: number,
): void {
  const toneShift = (plankSeed - 0.5) * 0.26
  const warmShift = (hash2D(Math.floor(plankSeed * 1000), 17, ctx.seed) - 0.5) * 0.35
  const uG = fract(along * 0.85 + plankSeed * 3.7)
  const vG = fract(across * 0.75 + plankSeed * 5.3)
  const g = evalWoodGrain(uG, vG, (ctx.seed ^ Math.floor(plankSeed * 0xffff)) >>> 0, 2, 4, grainRepeatAcross)

  const grainDark = lerp(0.82, 1.14, g.ring) * lerp(0.92, 1.04, g.pore)
  const plankMul = (1 + toneShift) * grainDark
  const baseTone = warmShift >= 0
    ? mixRgb(ctx.baseRgb, ctx.warmTint, warmShift)
    : mixRgb(ctx.baseRgb, ctx.coolTint, -warmShift)

  // Slight additive lift so very dark woods retain visible grain highlights.
  const lift = (g.ring - 0.5) * 14 + (g.ray - 0.5) * 6
  applyRgbTint(out, baseTone, plankMul, lift)

  // Darken bevel seams with warm dark wood tone (avoid harsh black ink lines)
  const seamDark = lerp(0.58, 1.0, bevelMask)
  out.r *= seamDark
  out.g *= seamDark
  out.b *= seamDark

  const poreDip = g.pore < 0.28 ? (0.28 - g.pore) * 0.45 : 0
  const surfH = 0.62 + (g.ring - 0.5) * 0.12 - poreDip + (g.ray - 0.5) * 0.04
  out.height = lerp(0.14, clamp(surfH, 0.35, 0.92), bevelMask)
  out.roughness = clamp(lerp(0.84, 0.38 + (1 - g.ring) * 0.14 + poreDip * 0.3, bevelMask), 0.24, 0.92)
  out.ao = clamp(lerp(0.36, 0.96 - poreDip * 0.25, bevelMask), 0.25, 1.0)
  out.metallic = 0
}

// ============================================================================
// Concrete / Plaster / Stucco / Drywall (6 patterns)
// ============================================================================

function evalConcretePlate(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const cols = 2
  const rows = 2
  const gx = fract(u * cols)
  const gy = fract(v * rows)
  const px = Math.floor(fract(u) * cols)
  const py = Math.floor(fract(v) * rows)
  const panelVar = (hash2D(px, py, ctx.seed) - 0.5) * 0.1

  // Panel seam grooves along panel borders
  const seamDist = Math.min(gx, 1 - gx, gy, 1 - gy)
  const seamMask = smoothstep(0.008, 0.024, seamDist)

  // 4 architectural tie-rod cone recesses per panel (symmetric at 0.22 / 0.78)
  const tx = Math.min(Math.abs(gx - 0.22), Math.abs(gx - 0.78))
  const ty = Math.min(Math.abs(gy - 0.25), Math.abs(gy - 0.75))
  const tieDist = Math.hypot(tx, ty)
  const tieOuter = smoothstep(0.022, 0.042, tieDist)
  const tieCore = smoothstep(0.011, 0.022, tieDist)

  const trowel = periodicFbm2D(u, v, 4, 4, 4, ctx.seed, 0.55)
  const grain = periodicFbm2D(u, v, 16, 16, 3, (ctx.seed + 37) >>> 0, 0.6)
  const pinhole = periodicValueNoise2D(u, v, 36, 36, (ctx.seed + 91) >>> 0)
  const pit = pinhole < 0.08 ? (0.08 - pinhole) * 3.2 : 0

  const lum = (1 + panelVar + (trowel - 0.5) * 0.16 + (grain - 0.5) * 0.1 - pit * 0.22) *
    lerp(0.68, 1.0, seamMask) *
    lerp(0.55, 1.0, tieCore)
  applyRgbTint(out, ctx.baseRgb, lum)

  const hPanel = 0.68 + (trowel - 0.5) * 0.14 + (grain - 0.5) * 0.08 - pit * 0.25
  const hSeam = lerp(0.24, hPanel, seamMask)
  out.height = clamp(lerp(0.18, hSeam, tieOuter * 0.6 + tieCore * 0.4), 0.08, 0.95)
  out.roughness = clamp(lerp(0.9, 0.72 + (grain - 0.5) * 0.16 + pit * 0.2, seamMask * tieOuter), 0.55, 0.96)
  out.ao = clamp(lerp(0.45, 0.96 - pit * 0.3, seamMask * tieOuter) * lerp(0.5, 1.0, tieCore), 0.25, 1.0)
  out.metallic = 0
}

function evalConcretePolished(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const cloud = periodicDomainWarpFbm2D(u, v, 3, 3, 4, 0.18, ctx.seed)
  const sheen = periodicFbm2D(u, v, 6, 6, 3, (ctx.seed + 53) >>> 0, 0.5)
  const microAgg = periodicVoronoi2D(u, v, 24, 24, (ctx.seed + 131) >>> 0, 0.9)
  const fleck = microAgg.f1 < 0.24 && microAgg.cellId > 0.72 ? (microAgg.cellId - 0.72) * 1.4 : 0

  const mul = 0.88 + cloud * 0.22 + (sheen - 0.5) * 0.08
  applyRgbTint(out, ctx.baseRgb, mul, fleck * 28 - (1 - cloud) * 6)
  out.height = clamp(0.5 + (cloud - 0.5) * 0.08 + (sheen - 0.5) * 0.05 + fleck * 0.04, 0.35, 0.7)
  out.roughness = clamp(0.24 + (1 - sheen) * 0.18 + (1 - cloud) * 0.08 - fleck * 0.06, 0.14, 0.52)
  out.ao = clamp(0.92 + cloud * 0.08, 0.84, 1.0)
  out.metallic = 0
}

function evalConcreteRaw(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const mottle = periodicDomainWarpFbm2D(u, v, 4, 4, 4, 0.14, ctx.seed)
  const coarse = periodicFbm2D(u, v, 10, 10, 4, (ctx.seed + 79) >>> 0, 0.62)
  const pores = periodicVoronoi2D(u, v, 18, 18, (ctx.seed + 211) >>> 0, 0.95)
  const streak = periodicValueNoise2D(u, v, 3, 18, (ctx.seed + 307) >>> 0)

  const pitMask = pores.cellId > 0.68 ? smoothstep(0.32, 0.12, pores.f1) : 0
  const mul = 0.8 + mottle * 0.26 + (coarse - 0.5) * 0.18 + (streak - 0.5) * 0.08 - pitMask * 0.28
  applyRgbTint(out, ctx.baseRgb, mul)

  out.height = clamp(0.56 + (mottle - 0.5) * 0.22 + (coarse - 0.5) * 0.22 - pitMask * 0.38, 0.08, 0.95)
  out.roughness = clamp(0.8 + (coarse - 0.5) * 0.16 + pitMask * 0.15, 0.68, 0.98)
  out.ao = clamp(0.94 - pitMask * 0.42 - (1 - mottle) * 0.12, 0.35, 1.0)
  out.metallic = 0
}

function evalPlaster(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  // Overlapping curved trowel arcs
  const arcWarp = periodicDomainWarpFbm2D(u, v, 3, 3, 4, 0.26, ctx.seed)
  const trowelRidge = periodicRidgedFbm2D(u + arcWarp * 0.08, v - arcWarp * 0.06, 4, 3, 3, (ctx.seed + 83) >>> 0, 0.5)
  const fine = periodicFbm2D(u, v, 14, 14, 3, (ctx.seed + 197) >>> 0, 0.55)

  const mul = 0.92 + (arcWarp - 0.5) * 0.14 + (trowelRidge - 0.5) * 0.09 + (fine - 0.5) * 0.05
  applyRgbTint(out, ctx.baseRgb, mul)
  out.height = clamp(0.52 + (arcWarp - 0.5) * 0.18 + (trowelRidge - 0.5) * 0.16 + (fine - 0.5) * 0.06, 0.2, 0.88)
  out.roughness = clamp(0.6 + (1 - arcWarp) * 0.16 + (fine - 0.5) * 0.1, 0.46, 0.82)
  out.ao = clamp(0.93 + (trowelRidge - 0.5) * 0.1, 0.8, 1.0)
  out.metallic = 0
}

function evalDrywall(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const roller = periodicFbm2D(u, v, 6, 6, 3, ctx.seed, 0.5)
  const orangePeel = periodicFbm2D(u, v, 24, 24, 3, (ctx.seed + 149) >>> 0, 0.6)
  const paperFiber = periodicValueNoise2D(u, v, 40, 20, (ctx.seed + 257) >>> 0)

  const mul = 0.95 + (roller - 0.5) * 0.08 + (orangePeel - 0.5) * 0.07 + (paperFiber - 0.5) * 0.03
  applyRgbTint(out, ctx.baseRgb, mul)
  out.height = clamp(0.5 + (roller - 0.5) * 0.06 + (orangePeel - 0.5) * 0.1 + (paperFiber - 0.5) * 0.04, 0.35, 0.68)
  out.roughness = clamp(0.76 + (orangePeel - 0.5) * 0.14 + (roller - 0.5) * 0.06, 0.66, 0.92)
  out.ao = clamp(0.95 + (orangePeel - 0.5) * 0.08, 0.86, 1.0)
  out.metallic = 0
}

function evalStucco(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const undul = periodicFbm2D(u, v, 5, 5, 3, ctx.seed, 0.55)
  const stipple = periodicVoronoi2D(u, v, 22, 22, (ctx.seed + 67) >>> 0, 0.95)
  const grit = periodicFbm2D(u, v, 28, 28, 3, (ctx.seed + 173) >>> 0, 0.65)
  const bump = clamp(1 - stipple.f1 * 1.35, 0, 1)

  const mul = 0.84 + undul * 0.18 + bump * 0.14 + (grit - 0.5) * 0.12
  applyRgbTint(out, ctx.baseRgb, mul)
  out.height = clamp(0.25 + undul * 0.25 + bump * 0.34 + grit * 0.16, 0.08, 0.96)
  out.roughness = clamp(0.84 + (1 - bump) * 0.12 + (grit - 0.5) * 0.08, 0.74, 0.98)
  out.ao = clamp(0.72 + bump * 0.22 + undul * 0.08, 0.48, 1.0)
  out.metallic = 0
}

// ============================================================================
// Fabrics (6 patterns)
// ============================================================================

function evalCotton(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const threads = 20 // even so plain weave parity wraps seamlessly
  const gx = fract(u) * threads
  const gy = fract(v) * threads
  const ix = Math.floor(gx)
  const iy = Math.floor(gy)
  const fx = gx - ix
  const fy = gy - iy

  const warpProfile = Math.sin(Math.PI * fx)
  const weftProfile = Math.sin(Math.PI * fy)
  const warpOver = ((ix + iy) & 1) === 0

  const warpH = warpProfile * (warpOver ? 0.95 : 0.42)
  const weftH = weftProfile * (warpOver ? 0.42 : 0.95)
  const threadH = Math.max(warpH, weftH)

  const fold = periodicFbm2D(u, v, 3, 3, 3, ctx.seed, 0.5)
  const yarnNoise = periodicFbm2D(u, v, 24, 24, 2, (ctx.seed + 41) >>> 0, 0.55)

  const mul = 0.8 + threadH * 0.24 + (fold - 0.5) * 0.14 + (yarnNoise - 0.5) * 0.08
  applyRgbTint(out, ctx.baseRgb, mul, (threadH - 0.5) * 8)

  out.height = clamp(0.18 + threadH * 0.64 + (fold - 0.5) * 0.12 + (yarnNoise - 0.5) * 0.06, 0.08, 0.96)
  out.roughness = clamp(0.82 + (1 - threadH) * 0.12 + (yarnNoise - 0.5) * 0.06, 0.74, 0.96)
  out.ao = clamp(0.62 + threadH * 0.36, 0.42, 1.0)
  out.metallic = 0
}

function evalLinen(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const threads = 16 // coarser visible criss-cross weave
  const gx = fract(u) * threads
  const gy = fract(v) * threads
  const ix = Math.floor(gx)
  const iy = Math.floor(gy)
  const fx = gx - ix
  const fy = gy - iy

  // Organic slub thickness modulation along each thread
  const warpSlub = 0.78 + 0.44 * periodicValueNoise2D(u, v, threads, 4, (ctx.seed + 11) >>> 0)
  const weftSlub = 0.78 + 0.44 * periodicValueNoise2D(u, v, 4, threads, (ctx.seed + 29) >>> 0)

  const warpOver = ((ix + iy) & 1) === 0
  const warpProf = Math.pow(Math.sin(Math.PI * fx), 0.75) * warpSlub
  const weftProf = Math.pow(Math.sin(Math.PI * fy), 0.75) * weftSlub

  const hWarp = warpProf * (warpOver ? 0.82 : 0.36)
  const hWeft = weftProf * (warpOver ? 0.36 : 0.82)
  const weaveH = clamp(Math.max(hWarp, hWeft), 0, 1)

  const dyeVar = periodicFbm2D(u, v, 4, 4, 3, (ctx.seed + 97) >>> 0, 0.5)
  const threadTone = (hash2D(warpOver ? ix : iy, warpOver ? 0 : 1, ctx.seed) - 0.5) * 0.12

  const mul = 0.78 + weaveH * 0.28 + threadTone + (dyeVar - 0.5) * 0.12
  applyRgbTint(out, ctx.baseRgb, mul, (weaveH - 0.5) * 10)

  out.height = clamp(0.15 + weaveH * 0.72 + (dyeVar - 0.5) * 0.08, 0.06, 0.96)
  out.roughness = clamp(0.8 + (1 - weaveH) * 0.14 + (dyeVar - 0.5) * 0.06, 0.72, 0.96)
  out.ao = clamp(0.56 + weaveH * 0.42, 0.38, 1.0)
  out.metallic = 0
}

function evalVelvet(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  // Plush fine velvet upholstery: tight directional micro-pile with subtle soft grazing nap sheen (no blobby clouds)
  const softFold = periodicFbm2D(u, v, 2, 2, 3, ctx.seed, 0.45)
  const finePile = periodicFbm2D(u, v, 16, 44, 3, (ctx.seed + 61) >>> 0, 0.58)
  const microNap = periodicValueNoise2D(u, v, 56, 56, (ctx.seed + 137) >>> 0)

  // Tight tonal range around rich base hue so velvet reads luxurious & uniform, never raw-meat blotchy
  const sheen = clamp(0.45 + (softFold - 0.5) * 0.36 + (finePile - 0.5) * 0.24, 0, 1)
  const mul = 0.88 + sheen * 0.2 + (microNap - 0.5) * 0.05
  applyRgbTint(out, ctx.baseRgb, mul, (sheen - 0.5) * 10)

  out.height = clamp(0.46 + (softFold - 0.5) * 0.14 + (finePile - 0.5) * 0.22 + (microNap - 0.5) * 0.12, 0.2, 0.86)
  out.roughness = clamp(0.56 + (1 - sheen) * 0.22 + (microNap - 0.5) * 0.08, 0.44, 0.84)
  out.ao = clamp(0.86 + sheen * 0.12, 0.74, 1.0)
  out.metallic = 0
}

function evalSuede(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const brushPatch = periodicDomainWarpFbm2D(u, v, 4, 4, 3, 0.22, ctx.seed)
  const microNap = periodicFbm2D(u, v, 18, 30, 3, (ctx.seed + 89) >>> 0, 0.62)
  const grain = periodicValueNoise2D(u, v, 36, 36, (ctx.seed + 181) >>> 0)

  const mul = 0.82 + brushPatch * 0.24 + (microNap - 0.5) * 0.14 + (grain - 0.5) * 0.06
  applyRgbTint(out, ctx.baseRgb, mul, (brushPatch - 0.5) * 10)

  out.height = clamp(0.4 + brushPatch * 0.22 + (microNap - 0.5) * 0.22 + (grain - 0.5) * 0.1, 0.16, 0.88)
  out.roughness = clamp(0.78 + (1 - brushPatch) * 0.14 + (grain - 0.5) * 0.06, 0.68, 0.96)
  out.ao = clamp(0.82 + brushPatch * 0.14 + (microNap - 0.5) * 0.06, 0.68, 1.0)
  out.metallic = 0
}

function evalWool(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  // Knitted ribbed V-stitch wool columns
  const cols = 12
  const rows = 16
  const gx = fract(u) * cols
  const gy = fract(v) * rows
  const fx = gx - Math.floor(gx)
  const fy = gy - Math.floor(gy)

  // Symmetric V-chevron loop inside each stitch column
  const halfX = Math.abs(fx - 0.5) * 2
  const vPhase = fract(fy + halfX * 0.55)
  const loopRidge = Math.sin(Math.PI * vPhase)
  const colSplit = smoothstep(0.0, 0.22, Math.min(fx, 1 - fx)) * smoothstep(0.0, 0.14, Math.abs(fx - 0.5))
  const knitH = loopRidge * (0.45 + 0.55 * colSplit)

  const heather = periodicFbm2D(u, v, 8, 8, 3, ctx.seed, 0.58)
  const fuzz = periodicFbm2D(u, v, 28, 28, 2, (ctx.seed + 157) >>> 0, 0.65)

  const mul = 0.78 + knitH * 0.26 + (heather - 0.5) * 0.14 + (fuzz - 0.5) * 0.1
  applyRgbTint(out, ctx.baseRgb, mul)

  out.height = clamp(0.16 + knitH * 0.64 + (fuzz - 0.5) * 0.14 + (heather - 0.5) * 0.08, 0.06, 0.96)
  out.roughness = clamp(0.86 + (1 - knitH) * 0.1 + (fuzz - 0.5) * 0.06, 0.78, 0.98)
  out.ao = clamp(0.58 + knitH * 0.38, 0.38, 1.0)
  out.metallic = 0
}

function evalBoucle(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  // 100%-coverage dense overlapping curled wool bouclé upholstery (no dark sparse voids)
  const loopsA = periodicVoronoi2D(u, v, 24, 24, ctx.seed, 0.92)
  const loopsB = periodicVoronoi2D(u + 0.029, v + 0.043, 36, 36, (ctx.seed + 199) >>> 0, 0.94)
  const loopsC = periodicVoronoi2D(u + 0.061, v + 0.017, 48, 48, (ctx.seed + 401) >>> 0, 0.95)
  // Soft full-coverage curled yarn crowns (broad overlap prevents dark void pockets)
  const nubA = smoothstep(0.76, 0.14, loopsA.f1)
  const nubB = smoothstep(0.74, 0.16, loopsB.f1)
  const nubC = smoothstep(0.72, 0.18, loopsC.f1)
  const nub = Math.max(nubA * 0.95, nubB * 0.86, nubC * 0.76)
  const yarnTone = (loopsA.cellId - 0.5) * 0.12 + (loopsB.cellId - 0.5) * 0.08
  const weaveBase = periodicFbm2D(u, v, 28, 28, 3, (ctx.seed + 317) >>> 0, 0.6)

  const mul = 0.84 + nub * 0.24 + yarnTone + (weaveBase - 0.5) * 0.08
  applyRgbTint(out, ctx.baseRgb, mul, nub * 7)

  out.height = clamp(0.24 + nub * 0.66 + (weaveBase - 0.5) * 0.1, 0.12, 0.96)
  out.roughness = clamp(0.84 + (1 - nub) * 0.12 + (weaveBase - 0.5) * 0.05, 0.78, 0.98)
  out.ao = clamp(0.68 + nub * 0.3, 0.52, 1.0)
  out.metallic = 0
}

// ============================================================================
// Leather (1 pattern)
// ============================================================================

function evalLeather(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  // Fine full-grain aniline leather: crisp micro-pebble grain readable at 512px without mud-cracks
  const hideSupple = periodicDomainWarpFbm2D(u, v, 4, 4, 3, 0.14, (ctx.seed + 19) >>> 0)
  const uw = u + (hideSupple - 0.5) * 0.014
  const vw = v + (periodicFbm2D(u, v, 6, 6, 2, (ctx.seed + 43) >>> 0, 0.5) - 0.5) * 0.014

  // High-frequency tactile micro-pebble hide grain (scale 44x44) + subtle pore relief
  const pebble = periodicVoronoi2D(uw, vw, 44, 44, ctx.seed, 0.88)
  const microGrain = periodicFbm2D(u, v, 32, 32, 2, (ctx.seed + 263) >>> 0, 0.55)

  const pebbleCrown = smoothstep(0.02, 0.25, pebble.edgeDist)
  const dome = Math.pow(pebbleCrown, 0.6)
  const grainVar = (pebble.cellId - 0.5) * 0.07

  // Balanced 5-8% pebble albedo contrast + tactile normal/roughness micro-relief
  const mul = 0.88 + dome * 0.17 + (hideSupple - 0.5) * 0.08 + grainVar
  const crownLift = dome * 10 + (microGrain - 0.5) * 4
  applyRgbTint(out, ctx.baseRgb, mul, crownLift)

  out.height = clamp(0.3 + dome * 0.54 + (hideSupple - 0.5) * 0.1 + (microGrain - 0.5) * 0.06, 0.12, 0.94)
  out.roughness = clamp(0.32 + (1 - pebbleCrown) * 0.24 + (1 - hideSupple) * 0.08 + grainVar * 0.25, 0.24, 0.66)
  out.ao = clamp(0.78 + pebbleCrown * 0.2 + (hideSupple - 0.5) * 0.04, 0.62, 1.0)
  out.metallic = 0
}

// ============================================================================
// Metals (3 patterns)
// ============================================================================

function evalCopper(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  // High-frequency fine anisotropic brushed architectural copper (zero wide wood-grain bands)
  const hairline = periodicFbm2D(u, v, 2, 96, 3, ctx.seed, 0.62)
  const microBrush = periodicValueNoise2D(u, v, 4, 144, (ctx.seed + 73) >>> 0)
  const rollSheen = periodicFbm2D(u, v, 3, 4, 2, (ctx.seed + 191) >>> 0, 0.45)

  const brush = hairline * 0.6 + microBrush * 0.4
  const mul = 0.94 + (brush - 0.5) * 0.1 + (rollSheen - 0.5) * 0.05
  applyRgbTint(out, ctx.baseRgb, mul, (brush - 0.5) * 6)

  out.height = clamp(0.48 + (brush - 0.5) * 0.24 + (rollSheen - 0.5) * 0.04, 0.24, 0.78)
  out.roughness = clamp(0.22 + (1 - brush) * 0.1 + (rollSheen - 0.5) * 0.03, 0.16, 0.34)
  out.ao = clamp(0.94 + (brush - 0.5) * 0.06, 0.86, 1.0)
  out.metallic = clamp(0.96 + (brush - 0.5) * 0.03, 0.92, 0.99)
}

function evalPolishedMetal(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const roll = periodicFbm2D(u, v, 3, 6, 3, ctx.seed, 0.5)
  const microPolish = periodicFbm2D(u, v, 4, 28, 2, (ctx.seed + 109) >>> 0, 0.5)
  const haze = periodicValueNoise2D(u, v, 10, 10, (ctx.seed + 227) >>> 0)

  // Slight tonal modulation below 255 so bright chrome retains subtle specular sheen variance
  const mul = 0.91 + roll * 0.08 + (microPolish - 0.5) * 0.05
  applyRgbTint(out, ctx.baseRgb, mul)

  out.height = clamp(0.5 + (roll - 0.5) * 0.09 + (microPolish - 0.5) * 0.06, 0.36, 0.66)
  out.roughness = clamp(0.09 + (1 - microPolish) * 0.06 + haze * 0.04, 0.06, 0.22)
  out.ao = clamp(0.95 + (roll - 0.5) * 0.06, 0.88, 1.0)
  out.metallic = clamp(0.94 + (microPolish - 0.5) * 0.04, 0.9, 0.98)
}

function evalBrushedMetal(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  // Strongly anisotropic horizontal brush lines
  const fineStreak = periodicFbm2D(u, v, 2, 48, 3, ctx.seed, 0.62)
  const medStreak = periodicFbm2D(u, v, 1, 20, 2, (ctx.seed + 89) >>> 0, 0.55)
  const band = periodicValueNoise2D(u, v, 2, 8, (ctx.seed + 233) >>> 0)

  const streak = fineStreak * 0.68 + medStreak * 0.32
  const mul = 0.84 + streak * 0.28 + (band - 0.5) * 0.08
  applyRgbTint(out, ctx.baseRgb, mul, (streak - 0.5) * 14)

  out.height = clamp(0.4 + streak * 0.34 + (band - 0.5) * 0.08, 0.16, 0.86)
  out.roughness = clamp(0.28 + (1 - streak) * 0.14 + (band - 0.5) * 0.04, 0.2, 0.46)
  out.ao = clamp(0.9 + (streak - 0.5) * 0.12, 0.78, 1.0)
  out.metallic = clamp(0.89 + (streak - 0.5) * 0.06, 0.84, 0.95)
}

// ============================================================================
// Roofing (2 patterns)
// ============================================================================

function evalRoofShingles(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const rows = 8 // even integer so half-stagger wraps cleanly
  const cols = 4
  const gv = fract(v) * rows
  const row = Math.floor(gv)
  const lv = gv - row // 0 = top of course, 1 = bottom overlap lip

  const stagger = (row & 1) === 1 ? 0.5 : 0
  const gu = fract(u) * cols + stagger
  const col = wrapInt(Math.floor(gu), cols)
  const lu = fract(gu)

  // Keyway vertical slot between tabs + horizontal overlap step at course bottom
  const keyway = smoothstep(0.015, 0.05, Math.min(lu, 1 - lu))
  const overlapShadow = smoothstep(0.0, 0.18, lv) // dark underside shadow right below upper course
  const bottomLip = smoothstep(1.0, 0.93, lv)

  const shingleId = hash2D(col, row, ctx.seed)
  const toneShift = (shingleId - 0.5) * 0.24
  const granules = periodicFbm2D(u, v, 32, 32, 3, (ctx.seed + 131) >>> 0, 0.65)
  const weather = periodicFbm2D(u, v, 6, 6, 3, (ctx.seed + 251) >>> 0, 0.55)

  // Architectural shingle bevel slopes slightly higher toward bottom overlap edge
  const tabHeight = 0.44 + lv * 0.32 + (granules - 0.5) * 0.14 + (shingleId - 0.5) * 0.06
  const h = lerp(0.14, tabHeight, keyway) * lerp(0.65, 1.0, bottomLip)

  const shadowMul = lerp(0.56, 1.0, overlapShadow) * lerp(0.45, 1.0, keyway)
  const mul = (0.9 + toneShift + (granules - 0.5) * 0.2 + (weather - 0.5) * 0.14) * shadowMul
  applyRgbTint(out, ctx.baseRgb, mul, (granules - 0.5) * 10)

  out.height = clamp(h, 0.06, 0.96)
  out.roughness = clamp(0.8 + (granules - 0.5) * 0.14 + (1 - keyway) * 0.1, 0.72, 0.97)
  out.ao = clamp(lerp(0.36, 0.96, overlapShadow * keyway) - (1 - granules) * 0.08, 0.24, 1.0)
  out.metallic = 0
}

function evalRoofTiles(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const cols = 6 // barrel arches across X
  const rows = 5 // overlapping courses down Y
  const gu = fract(u) * cols
  const gv = fract(v) * rows
  const col = Math.floor(gu)
  const row = Math.floor(gv)
  const lu = gu - col
  const lv = gv - row

  // Sinusoidal barrel / Spanish clay tile arch
  const barrel = 0.5 + 0.5 * Math.cos(TWO_PI * (lu - 0.5)) // 1 at crown (0.5), 0 at valley (0/1)
  const archProfile = Math.pow(barrel, 0.75)

  // Course overlap lip at lv near 0 (shadow cast by tile above) and raised butt at lv near 1
  const courseStep = smoothstep(0.0, 0.14, lv)
  const courseSlope = 0.55 + lv * 0.45

  const tileVar = (hash2D(col, row, ctx.seed) - 0.5) * 0.2
  const clayGrain = periodicFbm2D(u, v, 14, 14, 3, (ctx.seed + 79) >>> 0, 0.58)
  const lichen = periodicFbm2D(u, v, 6, 6, 3, (ctx.seed + 223) >>> 0, 0.5)

  const h = (0.18 + archProfile * 0.6) * courseSlope * lerp(0.62, 1.0, courseStep) + (clayGrain - 0.5) * 0.06
  const valleyShade = 0.78 + 0.22 * archProfile
  const overlapShade = lerp(0.68, 1.0, courseStep)
  const mul = (0.96 + tileVar + (clayGrain - 0.5) * 0.14 + (lichen - 0.5) * 0.12) * valleyShade * overlapShade
  applyRgbTint(out, ctx.baseRgb, mul, archProfile * 10)

  out.height = clamp(h, 0.08, 0.98)
  out.roughness = clamp(0.64 + (1 - archProfile) * 0.14 + (clayGrain - 0.5) * 0.12, 0.52, 0.88)
  out.ao = clamp(lerp(0.46, 0.98, courseStep) * (0.7 + 0.3 * archProfile), 0.32, 1.0)
  out.metallic = 0
}

// ============================================================================
// Siding (2 patterns)
// ============================================================================

function evalBoardBatten(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const boards = 4
  const gu = fract(u) * boards
  const boardIdx = Math.floor(gu)
  const lu = gu - boardIdx

  // Narrow raised vertical batten centered at lu = 0 / 1 (edges of each board cycle)
  const distFromBattenCenter = Math.min(lu, 1 - lu) // 0 at center of batten
  const battenHalfW = 0.095
  const battenTop = smoothstep(battenHalfW + 0.025, battenHalfW - 0.015, distFromBattenCenter)
  const battenShadow = smoothstep(battenHalfW + 0.005, battenHalfW + 0.075, distFromBattenCenter)

  const boardVar = (hash2D(boardIdx, 0, ctx.seed) - 0.5) * 0.07
  // Subtle vertical wood grain under exterior paint
  const grain = evalWoodGrain(v, u, (ctx.seed + boardIdx * 37) >>> 0, 2, 10, 6)
  const paintMicro = periodicFbm2D(u, v, 16, 16, 2, (ctx.seed + 193) >>> 0, 0.5)

  const edgeShade = lerp(1.0, lerp(0.76, 1.0, battenShadow), 1 - battenTop)
  const battenLift = battenTop * 0.05
  const mul = (0.95 + boardVar + battenLift + (grain.ring - 0.5) * 0.07 + (paintMicro - 0.5) * 0.04) * edgeShade
  applyRgbTint(out, ctx.baseRgb, mul)

  const baseH = 0.34 + (grain.ring - 0.5) * 0.05 + (paintMicro - 0.5) * 0.03
  out.height = clamp(lerp(baseH, 0.84 + (grain.ring - 0.5) * 0.04, battenTop), 0.15, 0.96)
  out.roughness = clamp(0.62 + (1 - grain.ring) * 0.1 + (paintMicro - 0.5) * 0.08, 0.48, 0.82)
  out.ao = clamp(lerp(lerp(0.58, 0.97, battenShadow), 0.99, battenTop), 0.45, 1.0)
  out.metallic = 0
}

function evalLapSiding(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const courses = 6
  const gv = fract(v) * courses
  const courseIdx = Math.floor(gv)
  const lv = gv - courseIdx // 0 = top tucked under upper plank, 1 = bottom thick exposed lip

  // Clapboard ramps outward from lv=0 to lv=0.92 then drops sharply at lv=0.92..1.0
  const dropStep = smoothstep(1.0, 0.91, lv)
  const underShadow = smoothstep(0.0, 0.18, lv)
  const courseVar = (hash2D(0, courseIdx, ctx.seed) - 0.5) * 0.07
  const grain = evalWoodGrain(u, v, (ctx.seed + courseIdx * 53) >>> 0, 2, 12, 6)
  const paintMicro = periodicFbm2D(u, v, 18, 18, 2, (ctx.seed + 167) >>> 0, 0.5)

  const h = (0.24 + lv * 0.62) * lerp(0.32, 1.0, dropStep) + (grain.ring - 0.5) * 0.04
  const mul = (0.94 + courseVar + (grain.ring - 0.5) * 0.06 + (paintMicro - 0.5) * 0.04) *
    lerp(0.68, 1.0, underShadow) *
    lerp(0.75, 1.0, dropStep)
  applyRgbTint(out, ctx.baseRgb, mul)

  out.height = clamp(h, 0.08, 0.96)
  out.roughness = clamp(0.6 + (1 - grain.ring) * 0.1 + (paintMicro - 0.5) * 0.08, 0.46, 0.82)
  out.ao = clamp(lerp(0.48, 0.98, underShadow) * lerp(0.72, 1.0, dropStep), 0.35, 1.0)
  out.metallic = 0
}

// ============================================================================
// Wood (5 patterns)
// ============================================================================

function evalWoodFine(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const g = evalWoodGrain(u, v, ctx.seed, 2, 6, 10)
  const macroTone = periodicFbm2D(u, v, 2, 4, 3, (ctx.seed + 139) >>> 0, 0.5)

  const baseTone = macroTone > 0.5
    ? mixRgb(ctx.baseRgb, ctx.warmTint, (macroTone - 0.5) * 0.32)
    : mixRgb(ctx.baseRgb, ctx.coolTint, (0.5 - macroTone) * 0.25)

  const mul = lerp(0.82, 1.15, g.ring) * lerp(0.92, 1.05, g.pore) * (0.94 + macroTone * 0.12)
  applyRgbTint(out, baseTone, mul, (g.ring - 0.5) * 12 + (g.ray - 0.5) * 6)

  const poreDip = g.pore < 0.3 ? (0.3 - g.pore) * 0.5 : 0
  out.height = clamp(0.56 + (g.ring - 0.5) * 0.2 - poreDip + (g.ray - 0.5) * 0.06, 0.2, 0.9)
  out.roughness = clamp(0.4 + (1 - g.ring) * 0.16 + poreDip * 0.28, 0.28, 0.68)
  out.ao = clamp(0.95 - poreDip * 0.32 - (1 - g.ring) * 0.06, 0.72, 1.0)
  out.metallic = 0
}

function evalWoodPlank(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const rows = 6
  const cols = 2
  const gv = fract(v) * rows
  const row = Math.floor(gv)
  const lv = gv - row

  // Rational deterministic row stagger (in multiples of 0.25) keeps X strictly 1-periodic
  const rowOffset = Math.floor(hash2D(row, 3, ctx.seed) * 4) * 0.25
  const gu = fract(u + rowOffset) * cols
  const col = wrapInt(Math.floor(gu), cols)
  const lu = gu - Math.floor(gu)

  const plankSeed = hash2D(col, row, (ctx.seed + 41) >>> 0)

  // Micro-bevel joints along plank sides and butt ends
  const sideBevel = smoothstep(0.012, 0.055, Math.min(lv, 1 - lv))
  const endBevel = smoothstep(0.005, 0.022, Math.min(lu, 1 - lu))
  const bevelMask = sideBevel * endBevel

  shadeWoodBlock(out, ctx, lu, lv, plankSeed, bevelMask, 5)
}

function evalWoodParquet(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  // Exact periodic 90-degree herringbone lattice: L = 3 aspect ratio, M = 12 (2 full cycles)
  const L = 3
  const M = 12
  const gx = fract(u) * M
  const gy = fract(v) * M
  const ix = Math.floor(gx)
  const iy = Math.floor(gy)
  const fx = gx - ix
  const fy = gy - iy

  const d = wrapInt(ix - iy, 2 * L)
  let along: number
  let across: number
  let plankSeed: number

  if (d < L) {
    // Horizontal block spanning [ix - d .. ix - d + L - 1]
    const anchorX = wrapInt(ix - d, M)
    const anchorY = wrapInt(iy, M)
    along = (d + fx) / L
    across = fy
    plankSeed = hash2D(anchorX, anchorY, ctx.seed)
  } else {
    // Vertical block spanning [iy - vIdx .. iy - vIdx + L - 1]
    const vIdx = 2 * L - 1 - d
    const anchorX = wrapInt(ix, M)
    const anchorY = wrapInt(iy - vIdx, M)
    along = (vIdx + fy) / L
    across = fx
    plankSeed = hash2D(anchorX, anchorY, (ctx.seed ^ 0x243f6a88) >>> 0)
  }

  // Uniform physical bevel width in cell units on all 4 block edges
  const distAlong = Math.min(along, 1 - along) * L
  const distAcross = Math.min(across, 1 - across)
  const edgeDist = Math.min(distAlong, distAcross)
  const bevelMask = smoothstep(0.025, 0.09, edgeDist)

  shadeWoodBlock(out, ctx, along, across, plankSeed, bevelMask, 4)
}

function evalWoodChevron(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  // Exact periodic 45-degree Hungarian chevron parquet (wider refined planks, crisp <2% micro-bevels)
  const cols = 4
  const rows = 6
  const ux = fract(u) * cols
  const col = Math.floor(ux)
  const cu = ux - col
  const isEven = (col & 1) === 0

  const along = isEven ? cu : 1 - cu
  const slanted = fract(v) * rows + along * (rows / cols)
  const rowIdx = wrapInt(Math.floor(slanted), rows)
  const sv = fract(slanted)

  const plankSeed = hash2D(col, rowIdx, (ctx.seed + 107) >>> 0)

  // Tight architectural micro-bevel seam (<2% of plank width)
  const miterDist = Math.min(cu, 1 - cu) / cols
  const sideDist = (Math.min(sv, 1 - sv) / rows) * 0.70710678
  const bevelMask = smoothstep(0.0012, 0.006, Math.min(miterDist, sideDist))

  shadeWoodBlock(out, ctx, along, sv, plankSeed, bevelMask, 4)
}

function evalWoodSquareParquet(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  // Alternating horizontal / vertical basketweave square parquet tiles (even 4x4 grid)
  const grid = 4
  const fingers = 5
  const gx = fract(u) * grid
  const gy = fract(v) * grid
  const sx = Math.floor(gx)
  const sy = Math.floor(gy)
  const lx = gx - sx
  const ly = gy - sy

  const horizontal = ((sx + sy) & 1) === 0
  const along = horizontal ? lx : ly
  const acrossFull = horizontal ? ly : lx
  const fingerIdx = Math.floor(acrossFull * fingers)
  const across = fract(acrossFull * fingers)

  const plankSeed = hash2D(sx * fingers + (horizontal ? 0 : fingerIdx), sy * fingers + (horizontal ? fingerIdx : 0), ctx.seed)

  // Slightly deeper square perimeter seam + crisp finger joints
  const sqEdge = Math.min(lx, 1 - lx, ly, 1 - ly)
  const fgEdge = Math.min(across, 1 - across) / fingers
  const bevelMask = smoothstep(0.008, 0.032, sqEdge) * smoothstep(0.006, 0.022, fgEdge)

  shadeWoodBlock(out, ctx, along, across, plankSeed, bevelMask, 3)
}

// ============================================================================
// Flooring / Masonry / Stone / Tiles (11 patterns)
// ============================================================================

function evalBrick(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const rows = 8 // even for seamless running bond
  const cols = 4

  // Organic periodic fBM edge wobble for natural kiln-fired rustic brick silhouette
  const wobbleU = (periodicFbm2D(u, v, 14, 14, 3, (ctx.seed + 13) >>> 0) - 0.5) * 0.018
  const wobbleV = (periodicFbm2D(u, v, 14, 14, 3, (ctx.seed + 37) >>> 0) - 0.5) * 0.013

  const gv = fract(v + wobbleV) * rows
  const row = Math.floor(gv)
  const lv = gv - row

  const stagger = (row & 1) === 1 ? 0.5 : 0
  const gu = fract(u + wobbleU) * cols + stagger
  const col = wrapInt(Math.floor(gu), cols)
  const lu = fract(gu)

  // Mortar joints: realistic weathered warm sandy lime-cement mortar
  const mortarV = smoothstep(0.036, 0.098, Math.min(lv, 1 - lv))
  const mortarU = smoothstep(0.018, 0.048, Math.min(lu, 1 - lu))
  const brickMask = mortarU * mortarV

  const brickId = hash2D(col, row, ctx.seed)
  const claySurf = periodicFbm2D(u, v, 16, 16, 4, (ctx.seed + 101) >>> 0, 0.62)
  const pit = periodicVoronoi2D(u, v, 24, 24, (ctx.seed + 181) >>> 0, 0.9)
  const mortarGrain = periodicFbm2D(u, v, 28, 28, 3, (ctx.seed + 269) >>> 0, 0.65)

  // Kiln-varied brick hue/value around previewColor
  const brickTone = brickId > 0.5
    ? mixRgb(ctx.baseRgb, ctx.warmTint, (brickId - 0.5) * 0.45)
    : mixRgb(ctx.baseRgb, ctx.darkTint, (0.5 - brickId) * 0.45)

  const pitDip = pit.cellId > 0.72 ? smoothstep(0.28, 0.1, pit.f1) * 0.2 : 0
  const brickMul = 0.84 + claySurf * 0.28 + (brickId - 0.5) * 0.16 - pitDip
  const brR = brickTone[0] * brickMul
  const brG = brickTone[1] * brickMul
  const brB = brickTone[2] * brickMul

  const warmSandyMortar = mixRgb(ctx.groutRgb, [172, 162, 148], 0.58)
  const mortarMul = 0.82 + mortarGrain * 0.24
  const mR = warmSandyMortar[0] * mortarMul
  const mG = warmSandyMortar[1] * mortarMul
  const mB = warmSandyMortar[2] * mortarMul

  setRgb(out, lerp(mR, brR, brickMask), lerp(mG, brG, brickMask), lerp(mB, brB, brickMask))

  const hBrick = 0.64 + (claySurf - 0.5) * 0.22 - pitDip * 0.45 + (brickId - 0.5) * 0.08
  const hMortar = 0.18 + (mortarGrain - 0.5) * 0.1
  out.height = clamp(lerp(hMortar, hBrick, brickMask), 0.06, 0.98)
  out.roughness = clamp(lerp(0.93, 0.8 + (1 - claySurf) * 0.14 + pitDip * 0.2, brickMask), 0.68, 0.98)
  out.ao = clamp(lerp(0.42, 0.96 - pitDip * 0.35, brickMask), 0.28, 1.0)
  out.metallic = 0
}

function evalStoneWall(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  // Irregular coursed rubble / ashlar stone blocks via domain-warped stretched Voronoi
  const warpU = (periodicFbm2D(u, v, 6, 6, 3, (ctx.seed + 17) >>> 0) - 0.5) * 0.036
  const warpV = (periodicFbm2D(u, v, 6, 6, 3, (ctx.seed + 59) >>> 0) - 0.5) * 0.024

  const cell = periodicVoronoi2D(u + warpU, v + warpV, 5, 8, ctx.seed, 0.82)
  const stoneMask = smoothstep(0.022, 0.075, cell.edgeDist)

  const strata = periodicRidgedFbm2D(u, v, 8, 12, 4, (ctx.seed + 149) >>> 0, 0.58)
  const grit = periodicFbm2D(u, v, 20, 20, 3, (ctx.seed + 271) >>> 0, 0.6)
  const stoneTone = cell.cellId > 0.5
    ? mixRgb(ctx.baseRgb, ctx.warmTint, (cell.cellId - 0.5) * 0.45)
    : mixRgb(ctx.baseRgb, ctx.coolTint, (0.5 - cell.cellId) * 0.45)

  const stoneMul = 0.78 + strata * 0.3 + (grit - 0.5) * 0.14 + (cell.cellId - 0.5) * 0.22
  const naturalMortar = mixRgb(ctx.groutRgb, [132, 128, 120], 0.68)
  const mortarMul = 0.78 + grit * 0.22

  setRgb(
    out,
    lerp(naturalMortar[0] * mortarMul, stoneTone[0] * stoneMul, stoneMask),
    lerp(naturalMortar[1] * mortarMul, stoneTone[1] * stoneMul, stoneMask),
    lerp(naturalMortar[2] * mortarMul, stoneTone[2] * stoneMul, stoneMask),
  )

  const hStone = 0.52 + strata * 0.32 + (grit - 0.5) * 0.12 + (cell.cellId - 0.5) * 0.12
  const hMortar = 0.14 + (grit - 0.5) * 0.08
  out.height = clamp(lerp(hMortar, hStone, stoneMask), 0.05, 0.98)
  out.roughness = clamp(lerp(0.94, 0.74 + (1 - strata) * 0.18, stoneMask), 0.6, 0.98)
  out.ao = clamp(lerp(0.36, 0.96 - (1 - strata) * 0.14, stoneMask), 0.24, 1.0)
  out.metallic = 0
}

function evalTerrazzo(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  // Clean architectural cement binder + crisp well-spaced Venetian terrazzo chips + fine salt/pepper micro-aggregate
  const binder = periodicFbm2D(u, v, 8, 8, 3, ctx.seed, 0.5)
  const fineSand = periodicValueNoise2D(u, v, 64, 64, (ctx.seed + 43) >>> 0)
  const microSpeck = periodicValueNoise2D(u, v, 96, 96, (ctx.seed + 389) >>> 0)

  const chipsLg = periodicVoronoi2D(u, v, 15, 15, (ctx.seed + 103) >>> 0, 0.92)
  const chipsSm = periodicVoronoi2D(u + 0.07, v + 0.11, 32, 32, (ctx.seed + 239) >>> 0, 0.95)

  // Non-overlapping distance-field clipped angular chips (well-spaced inside clean cement matrix)
  const isLgChip = chipsLg.cellId > 0.58 && chipsLg.edgeDist > 0.2 && chipsLg.f1 < 0.38
  const isSmChip = !isLgChip && chipsSm.cellId > 0.62 && chipsSm.edgeDist > 0.18 && chipsSm.f1 < 0.36

  const speckShift = microSpeck > 0.88 ? 14 : microSpeck < 0.1 ? -18 : 0
  const binderMul = 1.0 + (binder - 0.5) * 0.08 + (fineSand - 0.5) * 0.04
  applyRgbTint(out, ctx.baseRgb, binderMul, 10 + speckShift)

  let height = 0.48 + (binder - 0.5) * 0.05 + (fineSand - 0.5) * 0.03
  let rough = 0.32 + (1 - binder) * 0.09
  let ao = 0.96

  if (isLgChip || isSmChip) {
    const chipId = isLgChip ? chipsLg.cellId : chipsSm.cellId
    const edge = isLgChip ? chipsLg.edgeDist : chipsSm.edgeDist
    const chipEdge = smoothstep(isLgChip ? 0.2 : 0.18, isLgChip ? 0.23 : 0.21, edge)
    const bucket = Math.floor(fract(chipId * 13.7) * 5)

    let chipRgb: readonly [number, number, number]
    if (bucket === 0) {
      chipRgb = modulateRgb(ctx.baseRgb, { satScale: 0.2, valScale: 1.38, valOffset: 0.12 })
    } else if (bucket === 1) {
      chipRgb = modulateRgb(ctx.baseRgb, { satScale: 0.45, valScale: 0.42 })
    } else if (bucket === 2) {
      chipRgb = modulateRgb(ctx.baseRgb, { hueShift: -20, satOffset: 0.14, valScale: 0.96 })
    } else if (bucket === 3) {
      chipRgb = modulateRgb(ctx.baseRgb, { hueShift: 22, satOffset: 0.12, valScale: 0.78 })
    } else {
      chipRgb = modulateRgb(ctx.baseRgb, { hueShift: -6, satOffset: 0.06, valScale: 1.18 })
    }

    const chipVein = periodicValueNoise2D(u, v, 32, 32, (ctx.seed + 313) >>> 0)
    const chipMul = 0.94 + chipVein * 0.12
    const cR = chipRgb[0] * chipMul
    const cG = chipRgb[1] * chipMul
    const cB = chipRgb[2] * chipMul

    out.r = lerp(out.r, cR, chipEdge)
    out.g = lerp(out.g, cG, chipEdge)
    out.b = lerp(out.b, cB, chipEdge)

    height = lerp(height - 0.02, 0.56 + (chipVein - 0.5) * 0.04, chipEdge)
    rough = lerp(rough, 0.16 + (1 - chipVein) * 0.06, chipEdge)
    ao = lerp(0.9, 0.99, chipEdge)
  }

  out.height = clamp(height, 0.2, 0.85)
  out.roughness = clamp(rough, 0.14, 0.52)
  out.ao = clamp(ao, 0.72, 1.0)
  out.metallic = 0
}

function evalMarbleStone(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  // Organic domain-warped diagonal Calacatta/Statuaretto marble veining (zero Voronoi cellular artifacts)
  const warp1 = periodicDomainWarpFbm2D(u, v, 2, 2, 4, 0.36, ctx.seed)
  const warp2 = periodicFbm2D(u, v, 4, 4, 4, (ctx.seed + 83) >>> 0, 0.55)
  const fineWarp = periodicFbm2D(u, v, 10, 10, 3, (ctx.seed + 211) >>> 0, 0.58)
  const strata = periodicFbm2D(u + warp1 * 0.2, v - warp2 * 0.16, 3, 3, 4, (ctx.seed + 179) >>> 0, 0.54)

  // Sweeping diagonal primary vein + delicate branching hairline veins (strictly 1-periodic)
  const veinPhase = TWO_PI * (u + v + (warp1 - 0.5) * 1.15 + (warp2 - 0.5) * 0.42 + (fineWarp - 0.5) * 0.14)
  const primaryVein = Math.pow(1 - Math.abs(Math.sin(veinPhase)), 10)
  const softHalo = Math.pow(1 - Math.abs(Math.sin(veinPhase)), 3) * 0.24
  const secPhase = TWO_PI * (u + 2 * v + (warp2 - 0.5) * 1.25 + (fineWarp - 0.5) * 0.2)
  const secondaryVein = Math.pow(1 - Math.abs(Math.sin(secPhase)), 14) * 0.52
  const vein = clamp(primaryVein + softHalo + secondaryVein, 0, 1)

  // Light stones get elegant grey mineral veins; dark stones (labradorite) get luminous veins
  const avgLum = (ctx.baseRgb[0] + ctx.baseRgb[1] + ctx.baseRgb[2]) / 3
  const veinRgb = avgLum < 90
    ? modulateRgb(ctx.baseRgb, { hueShift: 18, satOffset: 0.12, valScale: 1.85, valOffset: 0.12 })
    : modulateRgb(ctx.baseRgb, { satScale: 0.55, valScale: 0.58 })

  const baseMul = 0.92 + strata * 0.14
  applyRgbTint(out, ctx.baseRgb, baseMul)
  blendOutWithRgb(out, veinRgb, vein * 0.68)

  out.height = clamp(0.54 + (strata - 0.5) * 0.09 - primaryVein * 0.12, 0.25, 0.8)
  out.roughness = clamp(0.14 + (1 - strata) * 0.08 + vein * 0.16, 0.09, 0.4)
  out.ao = clamp(0.97 - primaryVein * 0.12, 0.8, 1.0)
  out.metallic = 0
}

function evalMosaicTile(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const grid = 12
  const gx = fract(u) * grid
  const gy = fract(v) * grid
  const tx = Math.floor(gx)
  const ty = Math.floor(gy)
  const lx = gx - tx
  const ly = gy - ty

  const edge = Math.min(lx, 1 - lx, ly, 1 - ly)
  const tileMask = smoothstep(0.055, 0.135, edge)

  // Gentle pillowed ceramic crown
  const dx = (lx - 0.5) * 2
  const dy = (ly - 0.5) * 2
  const pillow = clamp(1 - (dx * dx + dy * dy) * 0.28, 0.5, 1.0)

  const tileId = hash2D(tx, ty, ctx.seed)
  const glaze = periodicFbm2D(u, v, 10, 10, 3, (ctx.seed + 97) >>> 0, 0.5)
  const tileTone = tileId > 0.5
    ? mixRgb(ctx.baseRgb, ctx.lightTint, (tileId - 0.5) * 0.35)
    : mixRgb(ctx.baseRgb, ctx.darkTint, (0.5 - tileId) * 0.35)

  const tileMul = 0.9 + (tileId - 0.5) * 0.18 + (glaze - 0.5) * 0.08
  setRgb(
    out,
    lerp(ctx.groutRgb[0], tileTone[0] * tileMul, tileMask),
    lerp(ctx.groutRgb[1], tileTone[1] * tileMul, tileMask),
    lerp(ctx.groutRgb[2], tileTone[2] * tileMul, tileMask),
  )

  out.height = clamp(lerp(0.18, 0.55 + pillow * 0.32, tileMask), 0.08, 0.96)
  out.roughness = clamp(lerp(0.88, 0.26 + (1 - glaze) * 0.12, tileMask), 0.18, 0.94)
  out.ao = clamp(lerp(0.46, 0.98, tileMask), 0.32, 1.0)
  out.metallic = 0
}

function evalPoolTile(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const grid = 20 // fine vitreous glass swimming pool mosaic
  const gx = fract(u) * grid
  const gy = fract(v) * grid
  const tx = Math.floor(gx)
  const ty = Math.floor(gy)
  const lx = gx - tx
  const ly = gy - ty

  const edge = Math.min(lx, 1 - lx, ly, 1 - ly)
  const tileMask = smoothstep(0.04, 0.095, edge)

  const dx = (lx - 0.5) * 2
  const dy = (ly - 0.5) * 2
  const crown = clamp(1 - (dx * dx + dy * dy) * 0.28, 0.5, 1.0)

  const tileId = hash2D(tx, ty, ctx.seed)
  const ripple = periodicFbm2D(u, v, 8, 8, 3, (ctx.seed + 131) >>> 0, 0.5)

  // Luminous glazed cerulean/aqua per-tile variation + crisp bright white grout
  const tileRgb = modulateRgb(ctx.baseRgb, {
    hueShift: (tileId - 0.5) * 22,
    satOffset: (tileId - 0.45) * 0.18,
    valScale: 0.84 + tileId * 0.34,
  })
  const whiteGrout: readonly [number, number, number] = [234, 240, 244]
  const glazeMul = 0.94 + crown * 0.11 + (ripple - 0.5) * 0.06

  setRgb(
    out,
    lerp(whiteGrout[0], tileRgb[0] * glazeMul, tileMask),
    lerp(whiteGrout[1], tileRgb[1] * glazeMul, tileMask),
    lerp(whiteGrout[2], tileRgb[2] * glazeMul, tileMask),
  )

  out.height = clamp(lerp(0.22, 0.58 + crown * 0.32, tileMask), 0.1, 0.96)
  out.roughness = clamp(lerp(0.78, 0.08 + (1 - crown) * 0.09 + (ripple - 0.5) * 0.04, tileMask), 0.06, 0.86)
  out.ao = clamp(lerp(0.58, 0.99, tileMask), 0.42, 1.0)
  out.metallic = 0
}

function evalCheckerTile(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const grid = 4 // even for seamless alternating checker wrap
  const gx = fract(u) * grid
  const gy = fract(v) * grid
  const tx = Math.floor(gx)
  const ty = Math.floor(gy)
  const lx = gx - tx
  const ly = gy - ty

  const edge = Math.min(lx, 1 - lx, ly, 1 - ly)
  const tileMask = smoothstep(0.016, 0.042, edge)
  const isLight = ((tx + ty) & 1) === 0

  const stoneCloud = periodicFbm2D(u, v, 8, 8, 3, (ctx.seed + (isLight ? 17 : 73)) >>> 0, 0.55)
  const tileVar = (hash2D(tx, ty, ctx.seed) - 0.5) * 0.06

  // Two contrasting stone tones balanced around previewColor
  const lightSquare = modulateRgb(ctx.baseRgb, { satScale: 0.5, valScale: 1.24, valOffset: 0.06 })
  const darkSquare = modulateRgb(ctx.baseRgb, { satScale: 0.85, valScale: 0.52 })
  const sqBase = isLight ? lightSquare : darkSquare
  const sqMul = 0.92 + stoneCloud * 0.15 + tileVar

  setRgb(
    out,
    lerp(ctx.groutRgb[0], sqBase[0] * sqMul, tileMask),
    lerp(ctx.groutRgb[1], sqBase[1] * sqMul, tileMask),
    lerp(ctx.groutRgb[2], sqBase[2] * sqMul, tileMask),
  )

  out.height = clamp(lerp(0.22, 0.68 + (stoneCloud - 0.5) * 0.08, tileMask), 0.1, 0.92)
  out.roughness = clamp(lerp(0.86, 0.3 + (1 - stoneCloud) * 0.14 + (isLight ? -0.02 : 0.03), tileMask), 0.2, 0.92)
  out.ao = clamp(lerp(0.48, 0.97, tileMask), 0.34, 1.0)
  out.metallic = 0
}

function evalGaragePanel(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const sections = 4 // horizontal sectional door panels
  const coffers = 2 // stamped rectangular recessed coffers per width
  const gv = fract(v) * sections
  const lv = gv - Math.floor(gv)
  const gu = fract(u) * coffers
  const lu = gu - Math.floor(gu)

  // Crisp narrow horizontal section seam (sharp architectural bevel, zero muddy blur)
  const sectionSeam = smoothstep(0.012, 0.032, Math.min(lv, 1 - lv))

  // Crisp stamped rectangular coffer molding groove inside each panel
  const cofferDistX = Math.min(lu - 0.09, 0.91 - lu)
  const cofferDistY = Math.min(lv - 0.17, 0.83 - lv)
  const cofferInner = Math.min(cofferDistX, cofferDistY)
  const cofferRecess = smoothstep(-0.008, 0.014, cofferInner) * (1 - smoothstep(0.036, 0.056, cofferInner))

  // Fine painted steel micro-embossing grain
  const rib = 0.5 + 0.5 * Math.sin(TWO_PI * 24 * v)
  const microPaint = periodicFbm2D(u, v, 16, 40, 3, ctx.seed, 0.5)

  const hPanel = 0.68 - cofferRecess * 0.34 + (rib - 0.5) * 0.03 + (microPaint - 0.5) * 0.03
  const mul = (0.96 + (microPaint - 0.5) * 0.05 - cofferRecess * 0.055) * lerp(0.72, 1.0, sectionSeam)
  applyRgbTint(out, ctx.baseRgb, mul)

  out.height = clamp(lerp(0.14, hPanel, sectionSeam), 0.08, 0.92)
  out.roughness = clamp(0.4 + (microPaint - 0.5) * 0.1 + (1 - sectionSeam) * 0.25, 0.3, 0.76)
  out.ao = clamp(lerp(0.48, 0.98 - cofferRecess * 0.16, sectionSeam), 0.34, 1.0)
  out.metallic = 0.14 // lightly powder-coated galvanized steel
}

function evalEarth(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const clods = periodicRidgedFbm2D(u, v, 6, 6, 4, ctx.seed, 0.6)
  const loam = periodicFbm2D(u, v, 14, 14, 4, (ctx.seed + 83) >>> 0, 0.62)
  const grit = periodicValueNoise2D(u, v, 36, 36, (ctx.seed + 199) >>> 0)

  // Embedded small rounded pebbles
  const pebbles = periodicVoronoi2D(u, v, 16, 16, (ctx.seed + 281) >>> 0, 0.95)
  const hasPebble = pebbles.cellId > 0.76
  const pebbleMask = hasPebble ? smoothstep(0.32, 0.12, pebbles.f1) : 0

  const soilTone = loam > 0.5
    ? mixRgb(ctx.baseRgb, ctx.warmTint, (loam - 0.5) * 0.35)
    : mixRgb(ctx.baseRgb, ctx.darkTint, (0.5 - loam) * 0.4)
  const soilMul = 0.76 + clods * 0.34 + (grit - 0.5) * 0.16

  const pebbleTone = modulateRgb(ctx.baseRgb, {
    satScale: 0.45,
    valScale: 1.15 + (pebbles.cellId - 0.76) * 1.4,
  })

  setRgb(
    out,
    lerp(soilTone[0] * soilMul, pebbleTone[0], pebbleMask),
    lerp(soilTone[1] * soilMul, pebbleTone[1], pebbleMask),
    lerp(soilTone[2] * soilMul, pebbleTone[2], pebbleMask),
  )

  const hSoil = 0.18 + clods * 0.48 + (loam - 0.5) * 0.2 + (grit - 0.5) * 0.1
  out.height = clamp(lerp(hSoil, 0.88, pebbleMask * 0.75), 0.05, 0.98)
  out.roughness = clamp(lerp(0.9 + (1 - clods) * 0.08, 0.68, pebbleMask), 0.6, 0.99)
  out.ao = clamp(0.58 + clods * 0.36 + pebbleMask * 0.06, 0.34, 1.0)
  out.metallic = 0
}

function evalTerracottaTile(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const grid = 4
  const wobbleU = (periodicFbm2D(u, v, 8, 8, 2, (ctx.seed + 23) >>> 0) - 0.5) * 0.012
  const wobbleV = (periodicFbm2D(u, v, 8, 8, 2, (ctx.seed + 59) >>> 0) - 0.5) * 0.012

  const gx = fract(u + wobbleU) * grid
  const gy = fract(v + wobbleV) * grid
  const tx = Math.floor(gx)
  const ty = Math.floor(gy)
  const lx = gx - tx
  const ly = gy - ty

  // Crisp architectural quarry/terracotta grout lines (cleanly Nyquist-sampled & warm sandy mortar)
  const edge = Math.min(lx, 1 - lx, ly, 1 - ly)
  const tileMask = smoothstep(0.022, 0.058, edge)

  const tileId = hash2D(tx, ty, ctx.seed)
  const clay = periodicFbm2D(u, v, 10, 10, 4, (ctx.seed + 137) >>> 0, 0.58)
  const speckle = periodicValueNoise2D(u, v, 32, 32, (ctx.seed + 257) >>> 0)
  const kilnEdge = smoothstep(0.04, 0.28, edge)

  const tileTone = tileId > 0.5
    ? mixRgb(ctx.baseRgb, ctx.warmTint, (tileId - 0.5) * 0.42)
    : mixRgb(ctx.baseRgb, ctx.darkTint, (0.5 - tileId) * 0.4)

  const tileMul = (0.86 + clay * 0.24 + (tileId - 0.5) * 0.16) * (0.9 + 0.1 * kilnEdge) - (speckle < 0.1 ? 0.14 : 0)
  const quarryGrout = mixRgb(ctx.groutRgb, [136, 130, 122], 0.52)
  const groutMul = 0.8 + speckle * 0.2

  setRgb(
    out,
    lerp(quarryGrout[0] * groutMul, tileTone[0] * tileMul, tileMask),
    lerp(quarryGrout[1] * groutMul, tileTone[1] * tileMul, tileMask),
    lerp(quarryGrout[2] * groutMul, tileTone[2] * tileMul, tileMask),
  )

  const hTile = 0.62 + (clay - 0.5) * 0.18 + kilnEdge * 0.08 - (speckle < 0.1 ? 0.12 : 0)
  const hGrout = 0.18 + (speckle - 0.5) * 0.08
  out.height = clamp(lerp(hGrout, hTile, tileMask), 0.06, 0.96)
  out.roughness = clamp(lerp(0.92, 0.6 + (1 - clay) * 0.18, tileMask), 0.48, 0.97)
  out.ao = clamp(lerp(0.42, 0.96, tileMask), 0.28, 1.0)
  out.metallic = 0
}

function evalCeramicTile(u: number, v: number, ctx: EvalContext, out: PixelSample): void {
  const grid = 3 // large-format architectural ceramic/porcelain grid
  const gx = fract(u) * grid
  const gy = fract(v) * grid
  const tx = Math.floor(gx)
  const ty = Math.floor(gy)
  const lx = gx - tx
  const ly = gy - ty

  // Fine precision grout line + crisp micro-bevel
  const edge = Math.min(lx, 1 - lx, ly, 1 - ly)
  const tileMask = smoothstep(0.012, 0.032, edge)

  const tileId = hash2D(tx, ty, ctx.seed)
  // Per-tile offset into seamless glaze/grunge noise so adjacent tiles don't clone
  const offU = hash2D(tx, ty, (ctx.seed + 19) >>> 0)
  const offV = hash2D(tx, ty, (ctx.seed + 67) >>> 0)
  const glazeCloud = periodicDomainWarpFbm2D(u + offU, v + offV, 4, 4, 4, 0.16, (ctx.seed + 113) >>> 0)
  const microGrunge = periodicFbm2D(u, v, 18, 18, 3, (ctx.seed + 241) >>> 0, 0.58)

  const tileMul = 0.88 + glazeCloud * 0.22 + (microGrunge - 0.5) * 0.1 + (tileId - 0.5) * 0.1
  const groutMul = 0.85 + microGrunge * 0.18

  setRgb(
    out,
    lerp(ctx.groutRgb[0] * groutMul, ctx.baseRgb[0] * tileMul, tileMask),
    lerp(ctx.groutRgb[1] * groutMul, ctx.baseRgb[1] * tileMul, tileMask),
    lerp(ctx.groutRgb[2] * groutMul, ctx.baseRgb[2] * tileMul, tileMask),
  )

  const hTile = 0.66 + (glazeCloud - 0.5) * 0.1 + (microGrunge - 0.5) * 0.06
  out.height = clamp(lerp(0.22, hTile, tileMask), 0.1, 0.92)
  out.roughness = clamp(lerp(0.86, 0.3 + (1 - glazeCloud) * 0.16 + (microGrunge - 0.5) * 0.08, tileMask), 0.2, 0.92)
  out.ao = clamp(lerp(0.46, 0.97, tileMask), 0.32, 1.0)
  out.metallic = 0
}

// ============================================================================
// Pattern Dispatch & Normal/AO Bake Pipeline
// ============================================================================

function evaluatePattern(
  pattern: MitMaterialPattern,
  u: number,
  v: number,
  ctx: EvalContext,
  out: PixelSample,
): void {
  switch (pattern) {
    case 'concrete-plate':
      evalConcretePlate(u, v, ctx, out)
      return
    case 'concrete-polished':
      evalConcretePolished(u, v, ctx, out)
      return
    case 'concrete-raw':
      evalConcreteRaw(u, v, ctx, out)
      return
    case 'plaster':
      evalPlaster(u, v, ctx, out)
      return
    case 'drywall':
      evalDrywall(u, v, ctx, out)
      return
    case 'stucco':
      evalStucco(u, v, ctx, out)
      return
    case 'cotton':
      evalCotton(u, v, ctx, out)
      return
    case 'linen':
      evalLinen(u, v, ctx, out)
      return
    case 'velvet':
      evalVelvet(u, v, ctx, out)
      return
    case 'suede':
      evalSuede(u, v, ctx, out)
      return
    case 'wool':
      evalWool(u, v, ctx, out)
      return
    case 'boucle':
      evalBoucle(u, v, ctx, out)
      return
    case 'leather':
      evalLeather(u, v, ctx, out)
      return
    case 'copper':
      evalCopper(u, v, ctx, out)
      return
    case 'polished-metal':
      evalPolishedMetal(u, v, ctx, out)
      return
    case 'brushed-metal':
      evalBrushedMetal(u, v, ctx, out)
      return
    case 'roof-shingles':
      evalRoofShingles(u, v, ctx, out)
      return
    case 'roof-tiles':
      evalRoofTiles(u, v, ctx, out)
      return
    case 'board-batten':
      evalBoardBatten(u, v, ctx, out)
      return
    case 'lap-siding':
      evalLapSiding(u, v, ctx, out)
      return
    case 'wood-fine':
      evalWoodFine(u, v, ctx, out)
      return
    case 'wood-plank':
      evalWoodPlank(u, v, ctx, out)
      return
    case 'wood-parquet':
      evalWoodParquet(u, v, ctx, out)
      return
    case 'wood-chevron':
      evalWoodChevron(u, v, ctx, out)
      return
    case 'wood-square-parquet':
      evalWoodSquareParquet(u, v, ctx, out)
      return
    case 'brick':
      evalBrick(u, v, ctx, out)
      return
    case 'stone-wall':
      evalStoneWall(u, v, ctx, out)
      return
    case 'terrazzo':
      evalTerrazzo(u, v, ctx, out)
      return
    case 'marble-stone':
      evalMarbleStone(u, v, ctx, out)
      return
    case 'mosaic-tile':
      evalMosaicTile(u, v, ctx, out)
      return
    case 'pool-tile':
      evalPoolTile(u, v, ctx, out)
      return
    case 'checker-tile':
      evalCheckerTile(u, v, ctx, out)
      return
    case 'garage-panel':
      evalGaragePanel(u, v, ctx, out)
      return
    case 'earth':
      evalEarth(u, v, ctx, out)
      return
    case 'terracotta-tile':
      evalTerracottaTile(u, v, ctx, out)
      return
    case 'ceramic-tile':
      evalCeramicTile(u, v, ctx, out)
      return
    default: {
      const exhaustive: never = pattern
      throw new Error(`Unhandled MitMaterialPattern: ${String(exhaustive)}`)
    }
  }
}

/**
 * Synthesizes a complete seamless tileable PBR texture pack (albedo, tangent-space normal,
 * roughness, ambient occlusion, metallic) as RGBA8 buffers for any `MitMaterialSpec`.
 */
export function synthesizeMaterialPack(spec: MitMaterialSpec, size = 512): SynthesizedMaterialMaps {
  if (!Number.isInteger(size) || size < 4 || size > 4096) {
    throw new RangeError(`Material texture size must be an integer in 4..4096, got ${size}`)
  }

  const width = size
  const height = size
  const pixelCount = width * height
  const byteCount = pixelCount * 4

  const albedo = new Uint8ClampedArray(byteCount)
  const normal = new Uint8ClampedArray(byteCount)
  const roughness = new Uint8ClampedArray(byteCount)
  const ao = new Uint8ClampedArray(byteCount)
  const metallic = new Uint8ClampedArray(byteCount)

  const heightBuf = new Float32Array(pixelCount)
  const baseAoBuf = new Float32Array(pixelCount)

  const baseRgb = hexToRgb(spec.previewColor)
  const seed = fnv1a32(spec.id)
  const avgLum = (baseRgb[0] + baseRgb[1] + baseRgb[2]) / 3

  // Derive harmonizing warm/cool/light/dark/grout palette tints from previewColor
  const groutRgb = avgLum > 140
    ? modulateRgb(baseRgb, { satScale: 0.35, valScale: 0.72 })
    : modulateRgb(baseRgb, { satScale: 0.25, valScale: 1.45, valOffset: 0.14 })

  const ctx: EvalContext = {
    baseRgb,
    seed,
    lightTint: modulateRgb(baseRgb, { satScale: 0.85, valScale: 1.22, valOffset: 0.05 }),
    darkTint: modulateRgb(baseRgb, { satScale: 1.05, valScale: 0.68 }),
    warmTint: modulateRgb(baseRgb, { hueShift: -10, satOffset: 0.08, valScale: 1.06 }),
    coolTint: modulateRgb(baseRgb, { hueShift: 12, satScale: 0.85, valScale: 0.92 }),
    groutRgb,
  }

  const sample: PixelSample = { r: 0, g: 0, b: 0, height: 0.5, roughness: 0.5, ao: 1, metallic: 0 }

  // Pass 1: Synthesize seamless albedo, roughness, metallic, heightfield, and base AO
  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height
    const rowOffset = y * width
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width
      evaluatePattern(spec.pattern, u, v, ctx, sample)

      const idx = rowOffset + x
      const p = idx * 4

      albedo[p] = clampByte(sample.r)
      albedo[p + 1] = clampByte(sample.g)
      albedo[p + 2] = clampByte(sample.b)
      albedo[p + 3] = 255

      const roughByte = clampByte(sample.roughness * 255)
      roughness[p] = roughByte
      roughness[p + 1] = roughByte
      roughness[p + 2] = roughByte
      roughness[p + 3] = 255

      const metalByte = clampByte(sample.metallic * 255)
      metallic[p] = metalByte
      metallic[p + 1] = metalByte
      metallic[p + 2] = metalByte
      metallic[p + 3] = 255

      heightBuf[idx] = sample.height
      baseAoBuf[idx] = sample.ao
    }
  }

  // Pass 2: Seamless wrap-around 3x3 Sobel tangent-space Normal Map (OpenGL Y+) + crevice AO
  const cfg = PATTERN_CONFIG[spec.pattern]
  const resScale = Math.sqrt(size / 256)
  const slopeGain = cfg.normalStrength * 0.45 * resScale
  const maxSlope = 2.15 // Guarantees Nz >= 1 / sqrt(1 + 2.15^2) = 0.422 -> byte >= 181 > 128

  for (let y = 0; y < height; y++) {
    const ym = (y - 1 + height) % height
    const yp = (y + 1) % height
    const rowM = ym * width
    const rowC = y * width
    const rowP = yp * width

    for (let x = 0; x < width; x++) {
      const xm = (x - 1 + width) % width
      const xp = (x + 1) % width

      const tl = heightBuf[rowM + xm]!
      const t = heightBuf[rowM + x]!
      const tr = heightBuf[rowM + xp]!
      const l = heightBuf[rowC + xm]!
      const c = heightBuf[rowC + x]!
      const r = heightBuf[rowC + xp]!
      const bl = heightBuf[rowP + xm]!
      const b = heightBuf[rowP + x]!
      const br = heightBuf[rowP + xp]!

      // 3x3 Sobel gradients on the wrapped torus
      const gx = tr + 2 * r + br - (tl + 2 * l + bl)
      const gy = bl + 2 * b + br - (tl + 2 * t + tr)

      // OpenGL Y+ tangent-space normal convention:
      // +X right => Nx = -dh/dx; +Y up (top-to-bottom scan => -v) => Ny = +dh/dy
      let nx = -gx * slopeGain
      let ny = gy * slopeGain
      const slopeMag = Math.hypot(nx, ny)
      if (slopeMag > maxSlope) {
        const shrink = maxSlope / slopeMag
        nx *= shrink
        ny *= shrink
      }

      const invLen = 1 / Math.hypot(nx, ny, 1)
      const idx = rowC + x
      const p = idx * 4

      normal[p] = clampByte((nx * invLen * 0.5 + 0.5) * 255)
      normal[p + 1] = clampByte((ny * invLen * 0.5 + 0.5) * 255)
      normal[p + 2] = clampByte((invLen * 0.5 + 0.5) * 255)
      normal[p + 3] = 255

      // Height-crevice ambient occlusion from 8-neighbor concavity + global relief depth
      const neighborMean = (tl + t + tr + l + r + bl + b + br) * 0.125
      const concavity = Math.max(0, neighborMean - c)
      const creviceDarken = clamp(concavity * cfg.aoCavityStrength, 0, 0.42)
      const finalAo = clamp(
        baseAoBuf[idx]! * (1 - creviceDarken) - (1 - c) * cfg.globalHeightAo,
        0.16,
        1.0,
      )
      const aoByte = clampByte(finalAo * 255)
      ao[p] = aoByte
      ao[p + 1] = aoByte
      ao[p + 2] = aoByte
      ao[p + 3] = 255
    }
  }

  return { width, height, albedo, normal, roughness, ao, metallic }
}
