/**
 * Unified 155-Item Clean-Room MIT Parametric 3D CAD Registry (`@kruschdev/pascal-plugin-mit-assets/cad`).
 * Strictly React-free, editor-free, and node:*-free.
 */

import * as THREE from 'three'
import { MIT_ITEM_SPECS, getMitItemSpec } from '../manifest'
import { APPLIANCE_MEP_BUILDERS } from './appliance-mep-builders'
import { FURNITURE_BUILDERS } from './furniture-builders'
import { KITCHEN_BATH_BUILDERS } from './kitchen-bath-builders'
import { OUTDOOR_FENESTRATION_BUILDERS } from './outdoor-fenestration-builders'
import {
  type SlugBuilderFn,
  createMitMaterialPalette,
  normalizeAndGroundGroup,
} from './primitives'
import { PROPS_VEHICLES_BUILDERS } from './props-vehicles-builders'

export { createMitMaterialPalette, normalizeAndGroundGroup } from './primitives'
export type { MaterialPalette, SlugBuilderFn } from './primitives'

export const ALL_MIT_ITEM_BUILDERS: Readonly<Record<string, SlugBuilderFn>> = {
  ...FURNITURE_BUILDERS,
  ...KITCHEN_BATH_BUILDERS,
  ...APPLIANCE_MEP_BUILDERS,
  ...OUTDOOR_FENESTRATION_BUILDERS,
  ...PROPS_VEHICLES_BUILDERS,
}

export type MitCadBuildOptions = {
  readonly widthM?: number
  readonly heightM?: number
  readonly depthM?: number
  readonly accentHex?: number
}

function clampDim(value: number | undefined, fallback: number, min = 0.01, max = 30): number {
  const v = typeof value === 'number' && Number.isFinite(value) ? value : fallback
  return Math.min(max, Math.max(min, v))
}

/**
 * Slugs whose Pascal `CATALOG_ITEMS` `dimensions` encode a narrow trunk/pole footprint
 * rather than the overhanging canopy diameter (`patio-umbrella`, `palm`, `tree`, `fir-tree`).
 * These scale uniformly to match exact target height `h` while preserving natural crown width.
 */
export const CANOPY_OVERHANG_SLUGS: ReadonlySet<string> = new Set([
  'patio-umbrella',
  'palm',
  'tree',
  'fir-tree',
])

function normalizeUniformHeightAndGround(inner: THREE.Group, targetH: number): THREE.Group {
  const root = new THREE.Group()
  root.add(inner)
  inner.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(inner)
  if (box.isEmpty()) return root

  const size = new THREE.Vector3()
  const center = new THREE.Vector3()
  box.getSize(size)
  box.getCenter(center)

  const safeH = Number.isFinite(targetH) && targetH > 1e-4 ? targetH : 1
  const s = size.y > 1e-5 ? safeH / size.y : 1
  inner.position.set(-center.x * s, -box.min.y * s, -center.z * s)
  inner.scale.set(s, s, s)
  root.updateMatrixWorld(true)
  return root
}

/**
 * Build a clean-room MIT procedural Three.js `Group` for any of the 155 Pascal item slugs.
 * Guaranteed grounded at `y = 0`, centered on `x = 0, z = 0`, matching target `[w, h, d]`
 * (or exact target `h` with natural canopy overhang for trunk/pole-footprint botanicals & umbrellas).
 */
export function buildMitItemCad(slugOrId: string, options: MitCadBuildOptions = {}): THREE.Group {
  const spec = getMitItemSpec(slugOrId)
  const slug = spec?.slug ?? slugOrId
  const builder = Object.hasOwn(ALL_MIT_ITEM_BUILDERS, slug) ? ALL_MIT_ITEM_BUILDERS[slug] : undefined
  if (!builder) {
    throw new Error(`No clean-room MIT CAD builder registered for slug "${slugOrId}".`)
  }
  const w = clampDim(options.widthM, spec?.dimensions[0] ?? 0.8)
  const h = clampDim(options.heightM, spec?.dimensions[1] ?? 0.8)
  const d = clampDim(options.depthM, spec?.dimensions[2] ?? 0.8)
  const palette = createMitMaterialPalette(options.accentHex)

  const hasCustomFootprint =
    (options.widthM !== undefined && (!spec || Math.abs(options.widthM - spec.dimensions[0]) > 1e-3)) ||
    (options.depthM !== undefined && (!spec || Math.abs(options.depthM - spec.dimensions[2]) > 1e-3))
  const isCanopyOverhang = CANOPY_OVERHANG_SLUGS.has(slug) && !hasCustomFootprint
  const buildW = isCanopyOverhang ? Math.max(w, h * 0.62) : w
  const buildD = isCanopyOverhang ? Math.max(d, h * 0.62) : d

  const inner = builder(buildW, h, buildD, palette, slug)
  const grounded = isCanopyOverhang
    ? normalizeUniformHeightAndGround(inner, h)
    : normalizeAndGroundGroup(inner, w, h, d)
  grounded.name = `mit-item:${slug}`
  return grounded
}

export function listSupportedMitCadSlugs(): string[] {
  return MIT_ITEM_SPECS.map((s) => s.slug)
}

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/**
 * Generate a crisp architectural 2D top-down plan SVG (`128x128`) for any item slug.
 */
export function renderFloorPlanSvg(slug: string, widthM: number, depthM: number): string {
  const safeW = clampDim(widthM, 0.8, 0.05, 30)
  const safeD = clampDim(depthM, 0.8, 0.05, 30)
  const pad = 14
  const maxSpan = 128 - pad * 2
  const scale = Math.min(maxSpan / safeW, maxSpan / safeD)
  const rw = Math.max(10, safeW * scale)
  const rd = Math.max(10, safeD * scale)
  const x = (128 - rw) / 2
  const y = (128 - rd) / 2

  const isRound =
    /round|circular|stool|ball|cactus|plant|tree|palm|bush|umbrella|hydrant|sprinkler|smoke-detector|recessed-light|toilet-brush|bean-bag/i.test(
      slug,
    )

  const shapeSvg = isRound
    ? `<ellipse cx="64" cy="64" rx="${(rw / 2).toFixed(1)}" ry="${(rd / 2).toFixed(1)}" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.5"/>`
    : `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${rw.toFixed(1)}" height="${rd.toFixed(1)}" rx="4" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.5"/>`

  // Front direction indicator tick (+Z / bottom edge)
  const tickY = y + rd
  const tick = `<line x1="56" y1="${tickY.toFixed(1)}" x2="72" y2="${tickY.toFixed(1)}" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>`

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <title>${escapeXml(slug)}</title>
  ${shapeSvg}
  ${tick}
</svg>`
}

type ProjectedPoly = {
  readonly points: string
  readonly depth: number
  readonly fill: string
  readonly stroke: string
  readonly opacity: number
}

/**
 * True per-pixel Z-buffered software 3D rasterizer (pure TypeScript, zero GPU/browser deps).
 * Renders crisp 2x2 supersampled studio thumbnails (`RGBA8`) with exact per-pixel depth testing,
 * eliminating painter's-algorithm diagonal triangle overlap on flush doors, screens, felt, and trim.
 */
export function renderIsometricPreviewRgba(
  group: THREE.Group,
  outSize = 256,
): { width: number; height: number; rgba: Uint8ClampedArray } {
  const safeOut = Number.isFinite(outSize) ? Math.min(1024, Math.max(32, Math.round(outSize))) : 256
  const ss = 2
  const W = safeOut * ss
  const H = safeOut * ss
  const colorBuf = new Float32Array(W * H * 4)
  const zBuf = new Float32Array(W * H)
  zBuf.fill(Number.NEGATIVE_INFINITY)

  // Soft radial studio background + subtle floor contact shadow
  const cxBg = W * 0.5
  const cyBg = H * 0.42
  const maxR = W * 0.65
  const shCx = W * 0.5
  const shCy = H * 0.84
  const shRx = W * 0.3
  const shRy = H * 0.068
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4
      const dist = Math.min(1, Math.hypot(x - cxBg, y - cyBg) / maxR)
      let r = 248 + (226 - 248) * dist
      let g = 250 + (232 - 250) * dist
      let b = 252 + (240 - 252) * dist

      const sdx = (x - shCx) / shRx
      const sdy = (y - shCy) / shRy
      const sd2 = sdx * sdx + sdy * sdy
      if (sd2 < 1) {
        const sAlpha = 0.2 * (1 - sd2) * (1 - sd2)
        r = r * (1 - sAlpha) + 140 * sAlpha
        g = g * (1 - sAlpha) + 155 * sAlpha
        b = b * (1 - sAlpha) + 172 * sAlpha
      }
      colorBuf[idx] = r
      colorBuf[idx + 1] = g
      colorBuf[idx + 2] = b
      colorBuf[idx + 3] = 255
    }
  }

  group.updateMatrixWorld(true)
  const rootBox = new THREE.Box3().setFromObject(group)
  const rootCenter = new THREE.Vector3()
  const rootSize = new THREE.Vector3()
  rootBox.getCenter(rootCenter)
  rootBox.getSize(rootSize)
  const maxDim = Math.max(rootSize.x, rootSize.y, rootSize.z, 0.05)

  const az = (38 * Math.PI) / 180
  const el = (26 * Math.PI) / 180
  const cosA = Math.cos(az)
  const sinA = Math.sin(az)
  const cosE = Math.cos(el)
  const sinE = Math.sin(el)

  const camDir = new THREE.Vector3(sinA * cosE, sinE, cosA * cosE).normalize()
  const keyDir = new THREE.Vector3(0.55, 0.78, 0.45).normalize()
  const fillDir = new THREE.Vector3(-0.65, 0.35, 0.55).normalize()
  const halfVec = camDir.clone().add(keyDir).normalize()

  const project = (v: THREE.Vector3): [number, number, number] => {
    const dx = v.x - rootCenter.x
    const dy = v.y - rootCenter.y
    const dz = v.z - rootCenter.z
    const rx = dx * cosA - dz * sinA
    const rz = dx * sinA + dz * cosA
    const ry = dy * cosE - rz * sinE
    const depth = dy * sinE + rz * cosE
    return [rx, ry, depth]
  }

  type RastTri = {
    x0: number; y0: number; z0: number
    x1: number; y1: number; z1: number
    x2: number; y2: number; z2: number
    r: number; g: number; b: number; alpha: number
  }
  const opaqueTris: RastTri[] = []
  const transTris: RastTri[] = []
  let minX = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY

  const v0 = new THREE.Vector3()
  const v1 = new THREE.Vector3()
  const v2 = new THREE.Vector3()
  const e1 = new THREE.Vector3()
  const e2 = new THREE.Vector3()
  const faceN = new THREE.Vector3()

  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (!mesh.isMesh || !mesh.geometry) return
    const posAttr = mesh.geometry.getAttribute('position')
    if (!posAttr || posAttr.count < 3) return

    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
    const std = mat as THREE.MeshStandardMaterial | undefined
    const col = std?.color ? std.color.clone() : new THREE.Color(0x94a3b8)
    const em = std?.emissive ? std.emissive.clone() : null
    const emInt = typeof std?.emissiveIntensity === 'number' ? std.emissiveIntensity : 0
    const roughness = typeof std?.roughness === 'number' ? std.roughness : 0.6
    const metalness = typeof std?.metalness === 'number' ? std.metalness : 0.0
    const isDoubleSide = std?.side === THREE.DoubleSide
    const alpha =
      std?.transparent && typeof std.opacity === 'number' ? Math.max(0.22, Math.min(1, std.opacity)) : 1

    const indexAttr = mesh.geometry.getIndex()
    const triCount = indexAttr ? Math.floor(indexAttr.count / 3) : Math.floor(posAttr.count / 3)
    const matW = mesh.matrixWorld

    for (let t = 0; t < triCount; t++) {
      const i0 = indexAttr ? indexAttr.getX(t * 3) : t * 3
      const i1 = indexAttr ? indexAttr.getX(t * 3 + 1) : t * 3 + 1
      const i2 = indexAttr ? indexAttr.getX(t * 3 + 2) : t * 3 + 2

      v0.fromBufferAttribute(posAttr, i0).applyMatrix4(matW)
      v1.fromBufferAttribute(posAttr, i1).applyMatrix4(matW)
      v2.fromBufferAttribute(posAttr, i2).applyMatrix4(matW)

      e1.subVectors(v1, v0)
      e2.subVectors(v2, v0)
      faceN.crossVectors(e1, e2)
      const area2 = faceN.length()
      if (area2 < 1e-9) continue
      faceN.divideScalar(area2)

      const viewDot = faceN.dot(camDir)
      if (!isDoubleSide && viewDot <= -0.02) continue
      if (viewDot < 0) faceN.negate()

      const p0 = project(v0)
      const p1 = project(v1)
      const p2 = project(v2)
      if (
        !Number.isFinite(p0[0]) || !Number.isFinite(p0[1]) || !Number.isFinite(p0[2]) ||
        !Number.isFinite(p1[0]) || !Number.isFinite(p1[1]) || !Number.isFinite(p1[2]) ||
        !Number.isFinite(p2[0]) || !Number.isFinite(p2[1]) || !Number.isFinite(p2[2])
      ) {
        continue
      }

      if (p0[0] < minX) minX = p0[0]
      if (p1[0] < minX) minX = p1[0]
      if (p2[0] < minX) minX = p2[0]
      if (p0[0] > maxX) maxX = p0[0]
      if (p1[0] > maxX) maxX = p1[0]
      if (p2[0] > maxX) maxX = p2[0]
      if (p0[1] < minY) minY = p0[1]
      if (p1[1] < minY) minY = p1[1]
      if (p2[1] < minY) minY = p2[1]
      if (p0[1] > maxY) maxY = p0[1]
      if (p1[1] > maxY) maxY = p1[1]
      if (p2[1] > maxY) maxY = p2[1]

      const key = Math.max(0, faceN.dot(keyDir))
      const fill = Math.max(0, faceN.dot(fillDir))
      const hemi = 0.34 + 0.16 * (faceN.y * 0.5 + 0.5)
      const specPow = Math.max(4, (1 - roughness) * 44)
      const spec = Math.pow(Math.max(0, faceN.dot(halfVec)), specPow) * (0.14 + metalness * 0.35)
      const diffScale = hemi + key * 0.62 + fill * 0.22

      const rLin = Math.min(1, col.r * diffScale + spec + (em ? em.r * emInt * 0.45 : 0))
      const gLin = Math.min(1, col.g * diffScale + spec + (em ? em.g * emInt * 0.45 : 0))
      const bLin = Math.min(1, col.b * diffScale + spec + (em ? em.b * emInt * 0.45 : 0))
      const r = Math.min(255, Math.pow(Math.max(0, rLin), 1 / 2.1) * 255)
      const g = Math.min(255, Math.pow(Math.max(0, gLin), 1 / 2.1) * 255)
      const b = Math.min(255, Math.pow(Math.max(0, bLin), 1 / 2.1) * 255)

      const tri: RastTri = {
        x0: p0[0], y0: p0[1], z0: p0[2],
        x1: p1[0], y1: p1[1], z1: p1[2],
        x2: p2[0], y2: p2[1], z2: p2[2],
        r, g, b, alpha,
      }
      if (alpha < 0.99) transTris.push(tri)
      else opaqueTris.push(tri)
    }
  })

  if (!Number.isFinite(minX) || !Number.isFinite(maxX) || !Number.isFinite(minY) || !Number.isFinite(maxY)) {
    minX = -0.5
    maxX = 0.5
    minY = -0.5
    maxY = 0.5
  }
  const spanX = Math.max(maxX - minX, maxDim * 0.2)
  const spanY = Math.max(maxY - minY, maxDim * 0.2)
  const scale = Math.min((W * 0.78) / spanX, (H * 0.75) / spanY)
  const midX = (minX + maxX) / 2
  const midY = (minY + maxY) / 2
  const ox = W * 0.5
  const oy = H * 0.515

  const rasterize = (tri: RastTri, isTrans: boolean) => {
    const sx0 = ox + (tri.x0 - midX) * scale
    const sy0 = oy - (tri.y0 - midY) * scale
    const sx1 = ox + (tri.x1 - midX) * scale
    const sy1 = oy - (tri.y1 - midY) * scale
    const sx2 = ox + (tri.x2 - midX) * scale
    const sy2 = oy - (tri.y2 - midY) * scale

    const minPx = Math.max(0, Math.floor(Math.min(sx0, sx1, sx2)))
    const maxPx = Math.min(W - 1, Math.ceil(Math.max(sx0, sx1, sx2)))
    const minPy = Math.max(0, Math.floor(Math.min(sy0, sy1, sy2)))
    const maxPy = Math.min(H - 1, Math.ceil(Math.max(sy0, sy1, sy2)))

    const denom = (sy1 - sy2) * (sx0 - sx2) + (sx2 - sx1) * (sy0 - sy2)
    if (Math.abs(denom) < 1e-6) return
    const invDenom = 1 / denom

    for (let py = minPy; py <= maxPy; py++) {
      const pcy = py + 0.5
      for (let px = minPx; px <= maxPx; px++) {
        const pcx = px + 0.5
        const w0 = ((sy1 - sy2) * (pcx - sx2) + (sx2 - sx1) * (pcy - sy2)) * invDenom
        if (w0 < -1e-4) continue
        const w1 = ((sy2 - sy0) * (pcx - sx2) + (sx0 - sx2) * (pcy - sy2)) * invDenom
        if (w1 < -1e-4) continue
        const w2 = 1 - w0 - w1
        if (w2 < -1e-4) continue

        const z = w0 * tri.z0 + w1 * tri.z1 + w2 * tri.z2
        const zi = py * W + px
        if (isTrans ? z <= zBuf[zi]! + 1e-5 : z <= zBuf[zi]!) continue
        const ci = zi * 4
        if (isTrans) {
          const a = tri.alpha
          colorBuf[ci] = colorBuf[ci]! * (1 - a) + tri.r * a
          colorBuf[ci + 1] = colorBuf[ci + 1]! * (1 - a) + tri.g * a
          colorBuf[ci + 2] = colorBuf[ci + 2]! * (1 - a) + tri.b * a
        } else {
          zBuf[zi] = z
          colorBuf[ci] = tri.r
          colorBuf[ci + 1] = tri.g
          colorBuf[ci + 2] = tri.b
        }
      }
    }
  }

  for (const t of opaqueTris) rasterize(t, false)
  transTris.sort((a, b) => (a.z0 + a.z1 + a.z2) - (b.z0 + b.z1 + b.z2))
  for (const t of transTris) rasterize(t, true)

  // 2x2 box-filter downsample for crisp anti-aliased edges
  const rgba = new Uint8ClampedArray(safeOut * safeOut * 4)
  for (let y = 0; y < safeOut; y++) {
    for (let x = 0; x < safeOut; x++) {
      let r = 0, g = 0, b = 0
      for (let dy = 0; dy < ss; dy++) {
        for (let dx = 0; dx < ss; dx++) {
          const si = ((y * ss + dy) * W + (x * ss + dx)) * 4
          r += colorBuf[si]!
          g += colorBuf[si + 1]!
          b += colorBuf[si + 2]!
        }
      }
      const di = (y * safeOut + x) * 4
      rgba[di] = Math.round(r / 4)
      rgba[di + 1] = Math.round(g / 4)
      rgba[di + 2] = Math.round(b / 4)
      rgba[di + 3] = 255
    }
  }
  return { width: safeOut, height: safeOut, rgba }
}

/**
 * Deterministic software 3D triangle renderer (SVG).
 */
export function renderIsometricPreviewSvg(
  group: THREE.Group,
  label: string,
  _category?: string,
): string {
  group.updateMatrixWorld(true)
  const rootBox = new THREE.Box3().setFromObject(group)
  const rootCenter = new THREE.Vector3()
  const rootSize = new THREE.Vector3()
  rootBox.getCenter(rootCenter)
  rootBox.getSize(rootSize)
  const maxDim = Math.max(rootSize.x, rootSize.y, rootSize.z, 0.05)

  // Three-quarter architectural isometric camera (azimuth 38 deg, elevation 26 deg)
  const az = (38 * Math.PI) / 180
  const el = (26 * Math.PI) / 180
  const cosA = Math.cos(az)
  const sinA = Math.sin(az)
  const cosE = Math.cos(el)
  const sinE = Math.sin(el)

  // Camera view direction (pointing toward camera from origin)
  const camDir = new THREE.Vector3(sinA * cosE, sinE, cosA * cosE).normalize()
  // Studio 3-point lighting directions (world space)
  const keyDir = new THREE.Vector3(0.55, 0.78, 0.45).normalize()
  const fillDir = new THREE.Vector3(-0.65, 0.35, 0.55).normalize()

  const project = (v: THREE.Vector3): [number, number, number] => {
    const dx = v.x - rootCenter.x
    const dy = v.y - rootCenter.y
    const dz = v.z - rootCenter.z
    const rx = dx * cosA - dz * sinA
    const rz = dx * sinA + dz * cosA
    const ry = dy * cosE - rz * sinE
    const depth = dy * sinE + rz * cosE
    return [rx, ry, depth]
  }

  let minX = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY

  const rawTris: Array<{
    pts: [number, number, number, number, number, number]
    depth: number
    fill: string
    opacity: number
  }> = []

  const v0 = new THREE.Vector3()
  const v1 = new THREE.Vector3()
  const v2 = new THREE.Vector3()
  const e1 = new THREE.Vector3()
  const e2 = new THREE.Vector3()
  const faceN = new THREE.Vector3()

  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (!mesh.isMesh || !mesh.geometry) return
    const posAttr = mesh.geometry.getAttribute('position')
    if (!posAttr || posAttr.count < 3) return

    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
    const std = mat as THREE.MeshStandardMaterial | undefined
    const col = std?.color ? std.color.clone() : new THREE.Color(0x94a3b8)
    const em = std?.emissive ? std.emissive.clone() : null
    const emInt = typeof std?.emissiveIntensity === 'number' ? std.emissiveIntensity : 0
    const isDoubleSide = std?.side === THREE.DoubleSide
    const opacity =
      std?.transparent && typeof std.opacity === 'number' ? Math.max(0.28, Math.min(1, std.opacity)) : 1

    const indexAttr = mesh.geometry.getIndex()
    const triCount = indexAttr ? Math.floor(indexAttr.count / 3) : Math.floor(posAttr.count / 3)
    const matW = mesh.matrixWorld

    for (let t = 0; t < triCount; t++) {
      const i0 = indexAttr ? indexAttr.getX(t * 3) : t * 3
      const i1 = indexAttr ? indexAttr.getX(t * 3 + 1) : t * 3 + 1
      const i2 = indexAttr ? indexAttr.getX(t * 3 + 2) : t * 3 + 2

      v0.fromBufferAttribute(posAttr, i0).applyMatrix4(matW)
      v1.fromBufferAttribute(posAttr, i1).applyMatrix4(matW)
      v2.fromBufferAttribute(posAttr, i2).applyMatrix4(matW)

      e1.subVectors(v1, v0)
      e2.subVectors(v2, v0)
      faceN.crossVectors(e1, e2)
      const area2 = faceN.length()
      if (area2 < 1e-9) continue
      faceN.divideScalar(area2)

      const viewDot = faceN.dot(camDir)
      if (!isDoubleSide && viewDot <= -0.02) continue
      if (viewDot < 0) faceN.negate()

      const p0 = project(v0)
      const p1 = project(v1)
      const p2 = project(v2)
      if (
        !Number.isFinite(p0[0]) || !Number.isFinite(p0[1]) || !Number.isFinite(p0[2]) ||
        !Number.isFinite(p1[0]) || !Number.isFinite(p1[1]) || !Number.isFinite(p1[2]) ||
        !Number.isFinite(p2[0]) || !Number.isFinite(p2[1]) || !Number.isFinite(p2[2])
      ) {
        continue
      }

      if (p0[0] < minX) minX = p0[0]
      if (p1[0] < minX) minX = p1[0]
      if (p2[0] < minX) minX = p2[0]
      if (p0[0] > maxX) maxX = p0[0]
      if (p1[0] > maxX) maxX = p1[0]
      if (p2[0] > maxX) maxX = p2[0]
      if (p0[1] < minY) minY = p0[1]
      if (p1[1] < minY) minY = p1[1]
      if (p2[1] < minY) minY = p2[1]
      if (p0[1] > maxY) maxY = p0[1]
      if (p1[1] > maxY) maxY = p1[1]
      if (p2[1] > maxY) maxY = p2[1]

      const depth = (p0[2] + p1[2] + p2[2]) / 3
      const key = Math.max(0, faceN.dot(keyDir))
      const fill = Math.max(0, faceN.dot(fillDir))
      const hemi = 0.36 + 0.14 * (faceN.y * 0.5 + 0.5)
      const shade = Math.min(1.22, hemi + key * 0.62 + fill * 0.22)

      const rLin = Math.min(1, col.r * shade + (em ? em.r * emInt * 0.45 : 0))
      const gLin = Math.min(1, col.g * shade + (em ? em.g * emInt * 0.45 : 0))
      const bLin = Math.min(1, col.b * shade + (em ? em.b * emInt * 0.45 : 0))
      // sRGB gamma lift for crisp studio thumbnails
      const r = Math.min(255, Math.round(Math.pow(Math.max(0, rLin), 1 / 2.0) * 255))
      const g = Math.min(255, Math.round(Math.pow(Math.max(0, gLin), 1 / 2.0) * 255))
      const b = Math.min(255, Math.round(Math.pow(Math.max(0, bLin), 1 / 2.0) * 255))

      rawTris.push({
        pts: [p0[0], p0[1], p1[0], p1[1], p2[0], p2[1]],
        depth,
        fill: `rgb(${r},${g},${b})`,
        opacity,
      })
    }
  })

  if (!Number.isFinite(minX) || !Number.isFinite(maxX) || !Number.isFinite(minY) || !Number.isFinite(maxY)) {
    minX = -0.5
    maxX = 0.5
    minY = -0.5
    maxY = 0.5
  }
  const spanX = Math.max(maxX - minX, maxDim * 0.2)
  const spanY = Math.max(maxY - minY, maxDim * 0.2)
  const scale = Math.min(200 / spanX, 194 / spanY)
  const midX = (minX + maxX) / 2
  const midY = (minY + maxY) / 2

  rawTris.sort((a, b) => a.depth - b.depth)
  const polys: ProjectedPoly[] = rawTris.map((t) => {
    const x0 = (128 + (t.pts[0] - midX) * scale).toFixed(1)
    const y0 = (132 - (t.pts[1] - midY) * scale).toFixed(1)
    const x1 = (128 + (t.pts[2] - midX) * scale).toFixed(1)
    const y1 = (132 - (t.pts[3] - midY) * scale).toFixed(1)
    const x2 = (128 + (t.pts[4] - midX) * scale).toFixed(1)
    const y2 = (132 - (t.pts[5] - midY) * scale).toFixed(1)
    return {
      points: `${x0},${y0} ${x1},${y1} ${x2},${y2}`,
      depth: t.depth,
      fill: t.fill,
      stroke: t.fill,
      opacity: t.opacity,
    }
  })

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <title>${escapeXml(label)}</title>
  <defs>
    <radialGradient id="bg" cx="50%" cy="42%" r="65%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </radialGradient>
  </defs>
  <rect width="256" height="256" rx="16" fill="url(#bg)"/>
  <ellipse cx="128" cy="218" rx="74" ry="16" fill="#94a3b8" fill-opacity="0.22"/>
  ${polys
    .map(
      (p) =>
        `<polygon points="${p.points}" fill="${p.fill}" fill-opacity="${p.opacity.toFixed(2)}" stroke="${p.stroke}" stroke-width="0.45" stroke-linejoin="round"/>`,
    )
    .join('\n  ')}
</svg>`
}
