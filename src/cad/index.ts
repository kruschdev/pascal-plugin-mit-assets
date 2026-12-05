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
 * Build a clean-room MIT procedural Three.js `Group` for any of the 155 Pascal item slugs.
 * Guaranteed grounded at `y = 0`, centered on `x = 0, z = 0`, matching target `[w, h, d]`.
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

  const inner = builder(w, h, d, palette, slug)
  const grounded = normalizeAndGroundGroup(inner, w, h, d)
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
 * Deterministic software isometric 3D preview renderer (SVG -> rasterized to `.webp` by sharp).
 * Projects every mesh's world-space oriented bounding prism in painter's-algorithm depth order
 * with directional studio shading so every item thumbnail accurately reflects its 3D silhouette and colors.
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

  // Isometric camera basis (azimuth 38 deg, elevation 28 deg)
  const az = (38 * Math.PI) / 180
  const el = (28 * Math.PI) / 180
  const cosA = Math.cos(az)
  const sinA = Math.sin(az)
  const cosE = Math.cos(el)
  const sinE = Math.sin(el)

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

  // Collect projected OBB faces from each mesh
  const polys: ProjectedPoly[] = []
  let minX = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY

  const rawFaces: Array<{
    pts: [number, number][]
    depth: number
    fill: string
    stroke: string
    opacity: number
  }> = []

  const unitCorners = [
    new THREE.Vector3(-1, -1, -1),
    new THREE.Vector3(1, -1, -1),
    new THREE.Vector3(1, 1, -1),
    new THREE.Vector3(-1, 1, -1),
    new THREE.Vector3(-1, -1, 1),
    new THREE.Vector3(1, -1, 1),
    new THREE.Vector3(1, 1, 1),
    new THREE.Vector3(-1, 1, 1),
  ]
  const boxFaces: Array<{ idx: [number, number, number, number]; shade: number }> = [
    { idx: [4, 5, 6, 7], shade: 0.96 }, // +Z front
    { idx: [1, 5, 6, 2], shade: 0.84 }, // +X right
    { idx: [3, 2, 6, 7], shade: 1.08 }, // +Y top
    { idx: [0, 4, 7, 3], shade: 0.78 }, // -X left
    { idx: [0, 1, 2, 3], shade: 0.74 }, // -Z back
    { idx: [0, 1, 5, 4], shade: 0.68 }, // -Y bottom
  ]

  const tmp = new THREE.Vector3()
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (!mesh.isMesh || !mesh.geometry) return
    mesh.geometry.computeBoundingBox()
    const bb = mesh.geometry.boundingBox
    if (!bb) return

    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
    const std = mat as THREE.MeshStandardMaterial | undefined
    const col = std?.color ? std.color.clone() : new THREE.Color(0x94a3b8)
    const opacity = std?.transparent && typeof std.opacity === 'number' ? Math.max(0.25, std.opacity) : 1

    const cx = (bb.min.x + bb.max.x) / 2
    const cy = (bb.min.y + bb.max.y) / 2
    const cz = (bb.min.z + bb.max.z) / 2
    const hx = Math.max(1e-4, (bb.max.x - bb.min.x) / 2)
    const hy = Math.max(1e-4, (bb.max.y - bb.min.y) / 2)
    const hz = Math.max(1e-4, (bb.max.z - bb.min.z) / 2)

    const projVerts = unitCorners.map((u) => {
      tmp.set(cx + u.x * hx, cy + u.y * hy, cz + u.z * hz).applyMatrix4(mesh.matrixWorld)
      const p = project(tmp)
      if (p[0] < minX) minX = p[0]
      if (p[0] > maxX) maxX = p[0]
      if (p[1] < minY) minY = p[1]
      if (p[1] > maxY) maxY = p[1]
      return p
    })

    for (const face of boxFaces) {
      const [i0, i1, i2, i3] = face.idx
      const p0 = projVerts[i0]!
      const p1 = projVerts[i1]!
      const p2 = projVerts[i2]!
      const p3 = projVerts[i3]!
      const depth = (p0[2] + p1[2] + p2[2] + p3[2]) / 4
      const r = Math.min(255, Math.round(col.r * 255 * face.shade))
      const g = Math.min(255, Math.round(col.g * 255 * face.shade))
      const b = Math.min(255, Math.round(col.b * 255 * face.shade))
      const sr = Math.max(0, Math.round(r * 0.72))
      const sg = Math.max(0, Math.round(g * 0.72))
      const sb = Math.max(0, Math.round(b * 0.72))
      rawFaces.push({
        pts: [
          [p0[0], p0[1]],
          [p1[0], p1[1]],
          [p2[0], p2[1]],
          [p3[0], p3[1]],
        ],
        depth,
        fill: `rgb(${r},${g},${b})`,
        stroke: `rgb(${sr},${sg},${sb})`,
        opacity,
      })
    }
  })

  const spanX = Math.max(maxX - minX, maxDim * 0.2)
  const spanY = Math.max(maxY - minY, maxDim * 0.2)
  const scale = Math.min(196 / spanX, 190 / spanY)
  const midX = (minX + maxX) / 2
  const midY = (minY + maxY) / 2

  rawFaces.sort((a, b) => a.depth - b.depth)
  for (const f of rawFaces) {
    const pts = f.pts
      .map(([px, py]) => `${(128 + (px - midX) * scale).toFixed(1)},${(132 - (py - midY) * scale).toFixed(1)}`)
      .join(' ')
    polys.push({
      points: pts,
      depth: f.depth,
      fill: f.fill,
      stroke: f.stroke,
      opacity: f.opacity,
    })
  }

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
        `<polygon points="${p.points}" fill="${p.fill}" fill-opacity="${p.opacity.toFixed(2)}" stroke="${p.stroke}" stroke-width="0.6" stroke-linejoin="round"/>`,
    )
    .join('\n  ')}
</svg>`
}
