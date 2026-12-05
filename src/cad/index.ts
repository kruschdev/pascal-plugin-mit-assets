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
 * Generate a crisp architectural 2D top-down CAD drafting SVG (`128x128`) for any item slug.
 * Uses standard architectural plan conventions (door swing arcs, stair treads + UP arrow,
 * sanitary fixture bowls/drains, stove burners, cushion/pillow lines, canopy ribs, etc.).
 */
export function renderFloorPlanSvg(slug: string, widthM: number, depthM: number): string {
  const safeW = clampDim(widthM, 0.8, 0.05, 30)
  const safeD = clampDim(depthM, 0.8, 0.05, 30)
  const s = slug.toLowerCase()
  const pad = 14
  const maxSpan = 128 - pad * 2
  const scale = Math.min(maxSpan / safeW, maxSpan / safeD)
  const rw = Math.max(12, safeW * scale)
  const rd = Math.max(12, safeD * scale)
  const x = (128 - rw) / 2
  const y = (128 - rd) / 2
  const f = (n: number) => n.toFixed(1)

  const parts: string[] = []
  const strokeMain = '#1e293b'
  const strokeDetail = '#475569'
  const fillBase = '#f1f5f9'
  const fillAccent = '#e2e8f0'
  let drawFrontTick = true

  // 1. Doors (wall jambs + 90-degree open leaf + quarter-circle architectural swing arc)
  if (/^door($|-)|glass-door|doorway-front/.test(s)) {
    drawFrontTick = false
    const leaf = 76
    const x0 = 26
    const y0 = 98
    parts.push(
      `<line x1="14" y1="${y0}" x2="${x0}" y2="${y0}" stroke="${strokeMain}" stroke-width="4" stroke-linecap="round"/>`,
      `<line x1="${x0 + leaf}" y1="${y0}" x2="114" y2="${y0}" stroke="${strokeMain}" stroke-width="4" stroke-linecap="round"/>`,
      `<path d="M ${x0 + leaf} ${y0} A ${leaf} ${leaf} 0 0 0 ${x0} ${y0 - leaf}" fill="none" stroke="${strokeDetail}" stroke-width="1.6" stroke-dasharray="4 3"/>`,
      `<rect x="${x0}" y="${y0 - leaf}" width="6" height="${leaf}" rx="1.5" fill="${fillAccent}" stroke="${strokeMain}" stroke-width="2"/>`,
    )
  }
  // 2. Windows (including window-round — flat architectural wall cut with jambs & center glazing line)
  else if (/^window/.test(s)) {
    drawFrontTick = false
    const wh = 18
    const wy = 64 - wh / 2
    parts.push(
      `<rect x="16" y="${wy}" width="96" height="${wh}" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<line x1="16" y1="64" x2="112" y2="64" stroke="${strokeMain}" stroke-width="1.8"/>`,
      `<line x1="22" y1="${wy}" x2="22" y2="${wy + wh}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<line x1="106" y1="${wy}" x2="106" y2="${wy + wh}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<line x1="64" y1="${wy + 2}" x2="64" y2="${wy + wh - 2}" stroke="${strokeDetail}" stroke-width="1.6"/>`,
    )
  }
  // 3. Stairs (parallel treads, diagonal architectural break line & UP arrow)
  else if (s === 'stairs') {
    drawFrontTick = false
    const sw = Math.max(36, rw)
    const sx = (128 - sw) / 2
    parts.push(`<rect x="${f(sx)}" y="${f(y)}" width="${f(sw)}" height="${f(rd)}" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`)
    const treads = 11
    for (let i = 1; i < treads; i++) {
      const ty = y + (rd * i) / treads
      parts.push(`<line x1="${f(sx)}" y1="${f(ty)}" x2="${f(sx + sw)}" y2="${f(ty)}" stroke="${strokeDetail}" stroke-width="1.3"/>`)
    }
    // Center UP arrow pointing from bottom (+Z) to top (-Z)
    parts.push(
      `<line x1="64" y1="${f(y + rd - 10)}" x2="64" y2="${f(y + 12)}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<polyline points="57,${f(y + 20)} 64,${f(y + 11)} 71,${f(y + 20)}" fill="none" stroke="${strokeMain}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<line x1="${f(sx - 4)}" y1="${f(y + rd * 0.54)}" x2="${f(sx + sw + 4)}" y2="${f(y + rd * 0.46)}" stroke="${strokeMain}" stroke-width="2"/>`,
    )
  }
  // 4. Bathtub / Tub (outer rim + recessed oval soaking basin + drain + faucet)
  else if (s === 'bathtub' || s === 'tub') {
    drawFrontTick = false
    const inset = Math.min(7, rw * 0.22, rd * 0.22)
    const innerW = Math.max(2, rw - inset * 2)
    const innerH = Math.max(2, rd - inset * 2)
    parts.push(
      `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd)}" rx="${f(Math.min(s === 'bathtub' ? 14 : 4, rw / 2, rd / 2))}" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.4"/>`,
      `<rect x="${f(x + inset)}" y="${f(y + inset)}" width="${f(innerW)}" height="${f(innerH)}" rx="${f(Math.min(18, innerW / 2, innerH / 2))}" fill="#ffffff" stroke="${strokeDetail}" stroke-width="1.6"/>`,
      `<circle cx="${f(x + rw * 0.72)}" cy="64" r="${f(Math.min(3.5, innerW * 0.2, innerH * 0.2))}" fill="none" stroke="${strokeMain}" stroke-width="1.8"/>`,
      `<line x1="${f(x + rw - 2)}" y1="64" x2="${f(x + rw - Math.min(14, rw * 0.4))}" y2="64" stroke="${strokeMain}" stroke-width="2.4" stroke-linecap="round"/>`,
    )
  }
  // 5. Toilet (rear cistern tank + oval bowl + inner seat)
  else if (s === 'toilet') {
    drawFrontTick = false
    const tankH = rd * 0.28
    const bowlCy = y + tankH + (rd - tankH) * 0.52
    const bowlRy = (rd - tankH) * 0.48
    parts.push(
      `<rect x="${f(x + 2)}" y="${f(y)}" width="${f(rw - 4)}" height="${f(tankH)}" rx="4" fill="${fillAccent}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<ellipse cx="64" cy="${f(bowlCy)}" rx="${f(rw * 0.44)}" ry="${f(bowlRy)}" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<ellipse cx="64" cy="${f(bowlCy + 2)}" rx="${f(rw * 0.3)}" ry="${f(bowlRy * 0.68)}" fill="#ffffff" stroke="${strokeDetail}" stroke-width="1.4"/>`,
    )
  }
  // 6. Urinal (wall backplate + D-basin + drain)
  else if (s === 'urinal') {
    drawFrontTick = false
    parts.push(
      `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd * 0.22)}" rx="2" fill="${fillAccent}" stroke="${strokeMain}" stroke-width="2"/>`,
      `<path d="M ${f(x + 4)} ${f(y + rd * 0.22)} L ${f(x + 4)} ${f(y + rd * 0.58)} A ${f(rw * 0.46)} ${f(rd * 0.42)} 0 0 0 ${f(x + rw - 4)} ${f(y + rd * 0.58)} L ${f(x + rw - 4)} ${f(y + rd * 0.22)} Z" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<circle cx="64" cy="${f(y + rd * 0.56)}" r="3.5" fill="none" stroke="${strokeDetail}" stroke-width="1.6"/>`,
    )
  }
  // 7. Showers (pentagon neo-angle vs square stall + diagonal X-drain lines)
  else if (/^shower($|-angle|-square)/.test(s)) {
    drawFrontTick = false
    if (s === 'shower-angle') {
      const c = rw * 0.38
      const pts = `${f(x)},${f(y)} ${f(x + rw)},${f(y)} ${f(x + rw)},${f(y + rd - c)} ${f(x + rw - c)},${f(y + rd)} ${f(x)},${f(y + rd)}`
      parts.push(
        `<polygon points="${pts}" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.4"/>`,
        `<line x1="${f(x + 4)}" y1="${f(y + 4)}" x2="${f(x + rw - c * 0.55)}" y2="${f(y + rd - c * 0.55)}" stroke="${strokeDetail}" stroke-width="1.3"/>`,
        `<line x1="${f(x + rw - 4)}" y1="${f(y + 4)}" x2="${f(x + 4)}" y2="${f(y + rd - 4)}" stroke="${strokeDetail}" stroke-width="1.3"/>`,
        `<circle cx="${f(x + rw * 0.44)}" cy="${f(y + rd * 0.44)}" r="4.5" fill="#ffffff" stroke="${strokeMain}" stroke-width="1.8"/>`,
      )
    } else {
      parts.push(
        `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd)}" rx="3" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.4"/>`,
        `<line x1="${f(x + 4)}" y1="${f(y + 4)}" x2="${f(x + rw - 4)}" y2="${f(y + rd - 4)}" stroke="${strokeDetail}" stroke-width="1.3"/>`,
        `<line x1="${f(x + rw - 4)}" y1="${f(y + 4)}" x2="${f(x + 4)}" y2="${f(y + rd - 4)}" stroke="${strokeDetail}" stroke-width="1.3"/>`,
        `<circle cx="64" cy="64" r="4.5" fill="#ffffff" stroke="${strokeMain}" stroke-width="1.8"/>`,
      )
    }
  }
  // 8. Sinks & Kitchen Units (recessed basin + faucet + optional 4-burner cooktop)
  else if (s === 'kitchen' || /sink/.test(s)) {
    drawFrontTick = false
    parts.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd)}" rx="3" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`)
    if (s === 'kitchen') {
      const bw = rw * 0.28
      const bh = rd * 0.62
      const bx = x + rw * 0.22
      const by = y + rd * 0.22
      parts.push(
        `<rect x="${f(bx)}" y="${f(by)}" width="${f(bw)}" height="${f(bh)}" rx="3" fill="#ffffff" stroke="${strokeDetail}" stroke-width="1.6"/>`,
        `<circle cx="${f(bx + bw / 2)}" cy="${f(by + bh / 2)}" r="2.2" fill="${strokeMain}"/>`,
      )
      // 4 cooktop burners on right
      const cx0 = x + rw * 0.72
      const cy0 = y + rd * 0.52
      const rxOff = rw * 0.08
      const ryOff = rd * 0.2
      for (const [dx, dy, r] of [[-1, -1, 4.2], [1, -1, 3.4], [-1, 1, 3.4], [1, 1, 4.2]] as const) {
        parts.push(`<circle cx="${f(cx0 + dx * rxOff)}" cy="${f(cy0 + dy * ryOff)}" r="${r}" fill="none" stroke="${strokeMain}" stroke-width="1.5"/>`)
      }
    } else if (s === 'bathroom-sink' && rw > rd * 1.8) {
      // Double vanity basins
      for (const fx of [0.28, 0.72]) {
        const bx = x + rw * fx
        parts.push(
          `<ellipse cx="${f(bx)}" cy="${f(y + rd * 0.55)}" rx="${f(rw * 0.14)}" ry="${f(rd * 0.3)}" fill="#ffffff" stroke="${strokeDetail}" stroke-width="1.6"/>`,
          `<circle cx="${f(bx)}" cy="${f(y + rd * 0.55)}" r="2" fill="${strokeMain}"/>`,
          `<line x1="${f(bx)}" y1="${f(y + 3)}" x2="${f(bx)}" y2="${f(y + rd * 0.32)}" stroke="${strokeMain}" stroke-width="2"/>`,
        )
      }
    } else {
      parts.push(
        `<rect x="${f(x + rw * 0.15)}" y="${f(y + rd * 0.22)}" width="${f(rw * 0.7)}" height="${f(rd * 0.62)}" rx="4" fill="#ffffff" stroke="${strokeDetail}" stroke-width="1.6"/>`,
        `<circle cx="64" cy="${f(y + rd * 0.52)}" r="2.6" fill="${strokeMain}"/>`,
        `<line x1="64" y1="${f(y + 3)}" x2="64" y2="${f(y + rd * 0.3)}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      )
    }
  }
  // 9. Stove / Range (4 circular cooktop burner rings)
  else if (s === 'stove') {
    drawFrontTick = false
    parts.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd)}" rx="3" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`)
    parts.push(`<line x1="${f(x)}" y1="${f(y + rd * 0.14)}" x2="${f(x + rw)}" y2="${f(y + rd * 0.14)}" stroke="${strokeDetail}" stroke-width="1.4"/>`)
    for (const [fx, fy, r] of [[0.3, 0.38, 12], [0.7, 0.38, 9.5], [0.3, 0.72, 9.5], [0.7, 0.72, 12]] as const) {
      const br = Math.min(r, rw * 0.14, rd * 0.14)
      parts.push(
        `<circle cx="${f(x + rw * fx)}" cy="${f(y + rd * fy)}" r="${f(br)}" fill="#ffffff" stroke="${strokeMain}" stroke-width="1.8"/>`,
        `<circle cx="${f(x + rw * fx)}" cy="${f(y + rd * fy)}" r="${f(br * 0.42)}" fill="none" stroke="${strokeDetail}" stroke-width="1.2"/>`,
      )
    }
  }
  // 10. Sofas, Couches & Armchairs (backrest + armrests + seat cushion dividers)
  else if (/sofa|couch|livingroom-chair/.test(s)) {
    drawFrontTick = false
    const seats = s === 'livingroom-chair' ? 1 : s === 'sofa' || /leather-couch/.test(s) ? 3 : 2
    const armW = Math.max(7, rw * (seats === 1 ? 0.16 : 0.1))
    const backD = Math.max(8, rd * 0.24)
    parts.push(
      `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd)}" rx="5" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(backD)}" rx="3" fill="${fillAccent}" stroke="${strokeMain}" stroke-width="1.8"/>`,
      `<rect x="${f(x)}" y="${f(y + backD)}" width="${f(armW)}" height="${f(rd - backD)}" rx="2" fill="${fillAccent}" stroke="${strokeMain}" stroke-width="1.8"/>`,
      `<rect x="${f(x + rw - armW)}" y="${f(y + backD)}" width="${f(armW)}" height="${f(rd - backD)}" rx="2" fill="${fillAccent}" stroke="${strokeMain}" stroke-width="1.8"/>`,
    )
    const innerW = rw - armW * 2
    for (let i = 1; i < seats; i++) {
      const cx = x + armW + (innerW * i) / seats
      parts.push(`<line x1="${f(cx)}" y1="${f(y + backD)}" x2="${f(cx)}" y2="${f(y + rd)}" stroke="${strokeDetail}" stroke-width="1.5"/>`)
    }
  }
  // 11. Lounge Chair + Ottoman (two distinct top-down contours)
  else if (s === 'lounge-chair') {
    drawFrontTick = false
    const chairD = rd * 0.54
    const ottD = rd * 0.28
    parts.push(
      `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(chairD)}" rx="6" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<rect x="${f(x + 4)}" y="${f(y + 4)}" width="${f(rw - 8)}" height="${f(chairD * 0.28)}" rx="3" fill="${fillAccent}" stroke="${strokeDetail}" stroke-width="1.5"/>`,
      `<rect x="${f(x + rw * 0.1)}" y="${f(y + rd - ottD)}" width="${f(rw * 0.8)}" height="${f(ottD)}" rx="5" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
    )
  }
  // 12. Beds (headboard + pillows + folded duvet fold line)
  else if (/bed/.test(s) && s !== 'sunbed') {
    drawFrontTick = false
    const isDouble = s === 'double-bed' || rw > rd * 0.65
    const hbH = Math.max(5, rd * 0.08)
    parts.push(
      `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd)}" rx="4" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(hbH)}" rx="2" fill="${fillAccent}" stroke="${strokeMain}" stroke-width="1.8"/>`,
    )
    const pY = y + hbH + 5
    const pH = Math.max(10, rd * 0.16)
    if (isDouble) {
      const pW = rw * 0.38
      parts.push(
        `<rect x="${f(x + rw * 0.08)}" y="${f(pY)}" width="${f(pW)}" height="${f(pH)}" rx="4" fill="#ffffff" stroke="${strokeDetail}" stroke-width="1.5"/>`,
        `<rect x="${f(x + rw * 0.54)}" y="${f(pY)}" width="${f(pW)}" height="${f(pH)}" rx="4" fill="#ffffff" stroke="${strokeDetail}" stroke-width="1.5"/>`,
      )
    } else {
      parts.push(`<rect x="${f(x + rw * 0.16)}" y="${f(pY)}" width="${f(rw * 0.68)}" height="${f(pH)}" rx="4" fill="#ffffff" stroke="${strokeDetail}" stroke-width="1.5"/>`)
    }
    const foldY = y + rd * 0.42
    parts.push(
      `<line x1="${f(x)}" y1="${f(foldY)}" x2="${f(x + rw)}" y2="${f(foldY)}" stroke="${strokeMain}" stroke-width="1.8"/>`,
      `<line x1="${f(x)}" y1="${f(foldY + 8)}" x2="${f(x + rw)}" y2="${f(foldY + 8)}" stroke="${strokeDetail}" stroke-width="1.2"/>`,
    )
  }
  // 13. Vehicles (aligned along their longer axis: hood, windshield, roof, rear window, 4 wheels)
  else if (s === 'tesla' || /camaro/.test(s)) {
    drawFrontTick = false
    const horiz = rw > rd
    parts.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd)}" rx="${horiz ? 12 : 12}" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`)
    if (horiz) {
      // Oriented along X (front at right +X)
      parts.push(
        `<rect x="${f(x + rw * 0.24)}" y="${f(y + rd * 0.14)}" width="${f(rw * 0.44)}" height="${f(rd * 0.72)}" rx="5" fill="${fillAccent}" stroke="${strokeDetail}" stroke-width="1.6"/>`,
        `<line x1="${f(x + rw * 0.54)}" y1="${f(y + rd * 0.14)}" x2="${f(x + rw * 0.68)}" y2="${f(y + rd * 0.18)}" stroke="${strokeMain}" stroke-width="1.5"/>`,
        `<line x1="${f(x + rw * 0.54)}" y1="${f(y + rd * 0.86)}" x2="${f(x + rw * 0.68)}" y2="${f(y + rd * 0.82)}" stroke="${strokeMain}" stroke-width="1.5"/>`,
        `<line x1="${f(x + rw * 0.54)}" y1="${f(y + rd * 0.14)}" x2="${f(x + rw * 0.54)}" y2="${f(y + rd * 0.86)}" stroke="${strokeMain}" stroke-width="1.5"/>`,
        `<line x1="${f(x + rw * 0.34)}" y1="${f(y + rd * 0.14)}" x2="${f(x + rw * 0.34)}" y2="${f(y + rd * 0.86)}" stroke="${strokeDetail}" stroke-width="1.4"/>`,
      )
    } else {
      // Oriented along Z (front at bottom +Z)
      parts.push(
        `<rect x="${f(x + rw * 0.14)}" y="${f(y + rd * 0.24)}" width="${f(rw * 0.72)}" height="${f(rd * 0.46)}" rx="5" fill="${fillAccent}" stroke="${strokeDetail}" stroke-width="1.6"/>`,
        `<line x1="${f(x + rw * 0.14)}" y1="${f(y + rd * 0.56)}" x2="${f(x + rw * 0.86)}" y2="${f(y + rd * 0.56)}" stroke="${strokeMain}" stroke-width="1.5"/>`,
        `<line x1="${f(x + rw * 0.14)}" y1="${f(y + rd * 0.35)}" x2="${f(x + rw * 0.86)}" y2="${f(y + rd * 0.35)}" stroke="${strokeDetail}" stroke-width="1.4"/>`,
      )
    }
  }
  // 14. Patio Umbrella (octagonal canopy + 8 ribs + center pole)
  else if (s === 'patio-umbrella') {
    drawFrontTick = false
    const R = 48
    const pts: string[] = []
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8
      const px = 64 + Math.cos(a) * R
      const py = 64 + Math.sin(a) * R
      pts.push(`${f(px)},${f(py)}`)
      parts.push(`<line x1="64" y1="64" x2="${f(px)}" y2="${f(py)}" stroke="${strokeDetail}" stroke-width="1.2"/>`)
    }
    parts.unshift(`<polygon points="${pts.join(' ')}" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`)
    parts.push(`<circle cx="64" cy="64" r="4" fill="${strokeMain}"/>`)
  }
  // 15. Botanicals (palm fronds, tree/fir-tree concentric organic foliage + trunk center)
  else if (s === 'palm') {
    drawFrontTick = false
    const R = 48
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      const px = 64 + Math.cos(a) * R
      const py = 64 + Math.sin(a) * R
      const mx = 64 + Math.cos(a + 0.18) * R * 0.58
      const my = 64 + Math.sin(a + 0.18) * R * 0.58
      const nx = 64 + Math.cos(a - 0.18) * R * 0.58
      const ny = 64 + Math.sin(a - 0.18) * R * 0.58
      parts.push(`<polygon points="64,64 ${f(mx)},${f(my)} ${f(px)},${f(py)} ${f(nx)},${f(ny)}" fill="${fillBase}" stroke="${strokeMain}" stroke-width="1.6"/>`)
    }
    parts.push(`<circle cx="64" cy="64" r="6" fill="${fillAccent}" stroke="${strokeMain}" stroke-width="2"/>`)
  } else if (/^(tree|fir-tree|indoor-plant|small-indoor-plant|cactus)$/.test(s)) {
    drawFrontTick = false
    const R = 46
    parts.push(
      `<circle cx="64" cy="64" r="${R}" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<circle cx="64" cy="64" r="${(R * 0.64).toFixed(1)}" fill="none" stroke="${strokeDetail}" stroke-width="1.3" stroke-dasharray="5 3"/>`,
      `<circle cx="64" cy="64" r="5" fill="${fillAccent}" stroke="${strokeMain}" stroke-width="2"/>`,
    )
  }
  // 16. Pool Table (outer wood rail + inner felt + 6 pockets)
  else if (s === 'pool-table') {
    drawFrontTick = false
    const rail = Math.min(7, rw * 0.22, rd * 0.22)
    const feltW = Math.max(2, rw - rail * 2)
    const feltH = Math.max(2, rd - rail * 2)
    const pocketR = Math.min(3.4, rail * 0.7)
    parts.push(
      `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd)}" rx="5" fill="${fillAccent}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<rect x="${f(x + rail)}" y="${f(y + rail)}" width="${f(feltW)}" height="${f(feltH)}" rx="2" fill="${fillBase}" stroke="${strokeDetail}" stroke-width="1.4"/>`,
    )
    for (const [px, py] of [
      [x + rail, y + rail], [x + rw - rail, y + rail], [x + rail, y + rd - rail],
      [x + rw - rail, y + rd - rail], [x + rail, 64], [x + rw - rail, 64],
    ] as const) {
      parts.push(`<circle cx="${f(px)}" cy="${f(py)}" r="${f(pocketR)}" fill="${strokeMain}"/>`)
    }
  }
  // 17. Piano (cabinet + projecting front keyboard strip with key dividers)
  else if (s === 'piano') {
    drawFrontTick = false
    parts.push(
      `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd * 0.62)}" rx="3" fill="${fillAccent}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<rect x="${f(x + 4)}" y="${f(y + rd * 0.62)}" width="${f(rw - 8)}" height="${f(rd * 0.38)}" rx="2" fill="#ffffff" stroke="${strokeMain}" stroke-width="2"/>`,
    )
    for (let i = 1; i < 10; i++) {
      const kx = x + 4 + ((rw - 8) * i) / 10
      parts.push(`<line x1="${f(kx)}" y1="${f(y + rd * 0.62)}" x2="${f(kx)}" y2="${f(y + rd)}" stroke="${strokeDetail}" stroke-width="1"/>`)
    }
  }
  // 18. Circular Fixtures (ac-block fan, suspended-fireplace hearth, bean-bag, lamps, round mirrors/rugs)
  else if (s === 'ac-block' || s === 'suspended-fireplace') {
    drawFrontTick = false
    if (s === 'ac-block') {
      parts.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd)}" rx="5" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`)
    }
    const r = Math.min(rw, rd) * (s === 'suspended-fireplace' ? 0.46 : 0.36)
    parts.push(
      `<circle cx="64" cy="64" r="${f(r)}" fill="${s === 'suspended-fireplace' ? fillBase : '#ffffff'}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<circle cx="64" cy="64" r="${f(r * 0.42)}" fill="${fillAccent}" stroke="${strokeDetail}" stroke-width="1.5"/>`,
      `<line x1="${f(64 - r)}" y1="64" x2="${f(64 + r)}" y2="64" stroke="${strokeDetail}" stroke-width="1.2"/>`,
      `<line x1="64" y1="${f(64 - r)}" x2="64" y2="${f(64 + r)}" stroke="${strokeDetail}" stroke-width="1.2"/>`,
    )
  } else if (s === 'bean-bag') {
    drawFrontTick = false
    const r = Math.min(rw, rd) * 0.48
    parts.push(
      `<circle cx="64" cy="64" r="${f(r)}" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<path d="M ${f(64 - r * 0.56)} ${f(64 - r * 0.1)} Q 64 ${f(64 - r * 0.62)} ${f(64 + r * 0.56)} ${f(64 - r * 0.1)}" fill="none" stroke="${strokeDetail}" stroke-width="1.6"/>`,
    )
  } else if (/lamp|light|ceiling-fan/.test(s)) {
    drawFrontTick = false
    const r = Math.min(rw, rd, 44) * 0.46
    parts.push(
      `<circle cx="64" cy="64" r="${f(Math.max(16, r))}" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<line x1="${f(64 - Math.max(16, r))}" y1="64" x2="${f(64 + Math.max(16, r))}" y2="64" stroke="${strokeDetail}" stroke-width="1.3"/>`,
      `<line x1="64" y1="${f(64 - Math.max(16, r))}" x2="64" y2="${f(64 + Math.max(16, r))}" stroke="${strokeDetail}" stroke-width="1.3"/>`,
      `<circle cx="64" cy="64" r="4" fill="${strokeMain}"/>`,
    )
  } else if (/electric-panel|ev-wall-charger/.test(s)) {
    drawFrontTick = false
    parts.push(
      `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd)}" rx="3" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + rw)}" y2="${f(y + rd)}" stroke="${strokeMain}" stroke-width="1.8"/>`,
      `<polygon points="${f(x)},${f(y)} ${f(x + rw)},${f(y)} ${f(x + rw)},${f(y + rd)}" fill="${strokeMain}" fill-opacity="0.18"/>`,
    )
  } else if (/office-chair|herman-miller|dining-chair|stool/.test(s)) {
    drawFrontTick = false
    parts.push(
      `<rect x="${f(x + rw * 0.08)}" y="${f(y + rd * 0.18)}" width="${f(rw * 0.84)}" height="${f(rd * 0.74)}" rx="8" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<rect x="${f(x + rw * 0.12)}" y="${f(y + rd * 0.06)}" width="${f(rw * 0.76)}" height="${f(rd * 0.18)}" rx="4" fill="${fillAccent}" stroke="${strokeMain}" stroke-width="2"/>`,
    )
  } else if (/fridge|freezer|washing-machine|dishwasher|microwave/.test(s)) {
    drawFrontTick = false
    parts.push(
      `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd)}" rx="3" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
      `<line x1="${f(x)}" y1="${f(y + rd - 10)}" x2="${f(x + rw)}" y2="${f(y + rd - 10)}" stroke="${strokeMain}" stroke-width="1.6"/>`,
      `<line x1="${f(x + rw * 0.25)}" y1="${f(y + rd - 5)}" x2="${f(x + rw * 0.75)}" y2="${f(y + rd - 5)}" stroke="${strokeMain}" stroke-width="2.4" stroke-linecap="round"/>`,
    )
  } else {
    // Clean architectural fallback with crisp inner inset border
    const isRound = /round|circular|ball|hydrant|sprinkler|smoke-detector|toilet-brush/.test(s)
    if (isRound) {
      parts.push(
        `<ellipse cx="64" cy="64" rx="${f(rw / 2)}" ry="${f(rd / 2)}" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
        `<ellipse cx="64" cy="64" rx="${f(rw * 0.34)}" ry="${f(rd * 0.34)}" fill="none" stroke="${strokeDetail}" stroke-width="1.2"/>`,
      )
    } else {
      parts.push(
        `<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rd)}" rx="4" fill="${fillBase}" stroke="${strokeMain}" stroke-width="2.2"/>`,
        `<rect x="${f(x + 5)}" y="${f(y + 5)}" width="${f(Math.max(4, rw - 10))}" height="${f(Math.max(4, rd - 10))}" rx="2" fill="none" stroke="${strokeDetail}" stroke-width="1.1"/>`,
      )
    }
  }

  if (drawFrontTick) {
    const tickY = y + rd
    parts.push(`<line x1="56" y1="${f(tickY)}" x2="72" y2="${f(tickY)}" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round"/>`)
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <title>${escapeXml(slug)}</title>
  ${parts.join('\n  ')}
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
