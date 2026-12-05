/**
 * Clean-room MIT Parametric 3D CAD Builders:
 * Doors, Windows, Stairs, Columns, Fences, Outdoor Structures & Botanicals.
 * Strictly Three.js + ./primitives only. Zero React, @pascal-app/*, Next, or node:* imports.
 * Never caches global materials; uses only the passed MaterialPalette.
 */

import * as THREE from 'three'
import {
  addBox,
  addCyl,
  addRoundedRectExtrude,
  addSphere,
  addTorus,
  normalizeAndGroundGroup,
  type MaterialPalette,
  type SlugBuilderFn,
} from './primitives'

/**
 * Shared outer door jamb & casing frame helper.
 */
function addDoorFrame(
  g: THREE.Group,
  w: number,
  h: number,
  d: number,
  frameMat: THREE.Material,
  jambW: number,
): void {
  // Left jamb, right jamb, head jamb
  addBox(g, jambW, h, d, -w * 0.5 + jambW * 0.5, h * 0.5, 0, frameMat)
  addBox(g, jambW, h, d, w * 0.5 - jambW * 0.5, h * 0.5, 0, frameMat)
  addBox(g, w, jambW, d, 0, h - jambW * 0.5, 0, frameMat)
  // Front & back decorative casing trim
  const trimW = jambW * 1.35
  const trimD = d * 0.14
  for (const sz of [-1, 1]) {
    const z = sz * (d * 0.5 + trimD * 0.35)
    addBox(g, trimW, h, trimD, -w * 0.5 + jambW * 0.5, h * 0.5, z, frameMat)
    addBox(g, trimW, h, trimD, w * 0.5 - jambW * 0.5, h * 0.5, z, frameMat)
    addBox(g, w + trimW * 0.4, trimW, trimD, 0, h - jambW * 0.4, z, frameMat)
  }
}

/**
 * Shared outer rectangular window frame & sill helper.
 */
function addWindowFrame(
  g: THREE.Group,
  w: number,
  h: number,
  d: number,
  frameMat: THREE.Material,
  sillMat: THREE.Material,
  frameThick: number,
): { innerW: number; innerH: number; centerY: number } {
  // Perimeter jambs
  addBox(g, frameThick, h, d * 0.86, -w * 0.5 + frameThick * 0.5, h * 0.5, 0, frameMat)
  addBox(g, frameThick, h, d * 0.86, w * 0.5 - frameThick * 0.5, h * 0.5, 0, frameMat)
  addBox(g, w, frameThick, d * 0.86, 0, h - frameThick * 0.5, 0, frameMat)
  addBox(g, w, frameThick, d * 0.86, 0, frameThick * 0.5, 0, frameMat)
  // Protruding architectural sill ledge
  addBox(g, w * 1.04, frameThick * 0.72, d * 1.12, 0, frameThick * 0.36, 0, sillMat)

  return {
    innerW: w - frameThick * 2,
    innerH: h - frameThick * 2,
    centerY: h * 0.5,
  }
}

/**
 * Shared sash + glass + optional grid muntin builder.
 */
function addWindowSash(
  parent: THREE.Object3D,
  sw: number,
  sh: number,
  sd: number,
  x: number,
  y: number,
  z: number,
  frameMat: THREE.Material,
  glassMat: THREE.Material,
  cols: number,
  rows: number,
  railThick = 0.032,
): void {
  const sash = new THREE.Group()
  sash.position.set(x, y, z)
  const t = Math.min(railThick, sw * 0.14, sh * 0.14)

  // 4 sash rails
  addBox(sash, t, sh, sd, -sw * 0.5 + t * 0.5, 0, 0, frameMat)
  addBox(sash, t, sh, sd, sw * 0.5 - t * 0.5, 0, 0, frameMat)
  addBox(sash, sw, t, sd, 0, sh * 0.5 - t * 0.5, 0, frameMat)
  addBox(sash, sw, t, sd, 0, -sh * 0.5 + t * 0.5, 0, frameMat)

  // Glazing pane
  addBox(sash, Math.max(0.01, sw - t * 1.8), Math.max(0.01, sh - t * 1.8), sd * 0.22, 0, 0, 0, glassMat)

  // Muntin grid dividers
  const muntinT = t * 0.45
  for (let c = 1; c < cols; c++) {
    const mx = -sw * 0.5 + (c / cols) * sw
    addBox(sash, muntinT, sh - t * 1.6, sd * 0.55, mx, 0, 0, frameMat)
  }
  for (let r = 1; r < rows; r++) {
    const my = -sh * 0.5 + (r / rows) * sh
    addBox(sash, sw - t * 1.6, muntinT, sd * 0.55, 0, my, 0, frameMat)
  }

  parent.add(sash)
}

// ---------------------------------------------------------------------------
// Doors & Architectural (8)
// ---------------------------------------------------------------------------

const buildDoor: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const jambW = Math.min(0.06, w * 0.075)
  addDoorFrame(g, w, h, d * 0.88, p.paintWhite, jambW)

  // Main wood door leaf
  const leafW = w - jambW * 2.05
  const leafH = h - jambW * 1.15
  const leafD = d * 0.48
  addBox(g, leafW, leafH, leafD, 0, leafH * 0.5, 0, p.woodWarm)

  // 6 molded recessed/raised architectural door panels on both faces
  const panelRows: ReadonlyArray<readonly [number, number]> = [
    [0.78, 0.16],
    [0.5, 0.24],
    [0.2, 0.22],
  ]
  for (const sz of [-1, 1]) {
    for (const [yFrac, hFrac] of panelRows) {
      for (const sx of [-0.23, 0.23]) {
        addBox(
          g,
          leafW * 0.34,
          leafH * hFrac,
          leafD * 0.22,
          sx * leafW,
          leafH * yFrac,
          sz * leafD * 0.48,
          p.woodDark,
        )
        addBox(
          g,
          leafW * 0.28,
          leafH * hFrac * 0.84,
          leafD * 0.16,
          sx * leafW,
          leafH * yFrac,
          sz * leafD * 0.56,
          p.woodWarm,
        )
      }
    }
  }

  // Dual chrome lever handles, rosettes & deadbolt
  const handleX = leafW * 0.38
  const handleY = h * 0.47
  for (const sz of [-1, 1]) {
    addCyl(g, 0.026, 0.026, d * 0.12, handleX, handleY, sz * leafD * 0.56, p.metalChrome, 14, [
      Math.PI / 2,
      0,
      0,
    ])
    addBox(g, 0.12, 0.022, 0.018, handleX - 0.045, handleY, sz * (leafD * 0.56 + 0.045), p.metalChrome)
    addCyl(g, 0.02, 0.02, d * 0.12, handleX, handleY + 0.1, sz * leafD * 0.55, p.metalChrome, 12, [
      Math.PI / 2,
      0,
      0,
    ])
  }

  // 3 barrel hinges on hinge jamb
  for (const hy of [0.16, 0.5, 0.84]) {
    addCyl(g, 0.012, 0.012, 0.09, -leafW * 0.5, h * hy, leafD * 0.45, p.metalBrushed, 10)
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildDoorBar: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const jambW = Math.min(0.06, w * 0.07)
  addDoorFrame(g, w, h, d * 0.86, p.metalDark, jambW)

  // Heavy-duty steel fire-exit door leaf
  const leafW = w - jambW * 2.05
  const leafH = h - jambW * 1.15
  const leafD = d * 0.48
  addBox(g, leafW, leafH, leafD, 0, leafH * 0.5, 0, p.metalBrushed)

  // Narrow vertical fire-rated vision lite window
  const litX = leafW * 0.22
  const litY = leafH * 0.68
  addBox(g, leafW * 0.2, leafH * 0.34, leafD * 1.14, litX, litY, 0, p.metalDark)
  addBox(g, leafW * 0.15, leafH * 0.3, leafD * 1.2, litX, litY, 0, p.glass)

  // Horizontal stainless steel panic crash bar assembly on front (+Z)
  const barY = h * 0.46
  const barZ = leafD * 0.5 + d * 0.26
  addBox(g, leafW * 0.11, 0.12, d * 0.34, -leafW * 0.36, barY, leafD * 0.5 + d * 0.14, p.metalDark)
  addBox(g, leafW * 0.11, 0.12, d * 0.34, leafW * 0.36, barY, leafD * 0.5 + d * 0.14, p.metalDark)
  addBox(g, leafW * 0.72, 0.075, d * 0.18, 0, barY, barZ, p.metalChrome)

  // Exterior pull handle on reverse (-Z)
  addBox(g, 0.024, 0.22, 0.05, leafW * 0.36, barY, -leafD * 0.5 - 0.03, p.metalChrome)

  // Overhead hydraulic door closer + articulated arm
  addBox(g, leafW * 0.28, 0.07, d * 0.35, -leafW * 0.22, leafH - 0.08, leafD * 0.5 + d * 0.14, p.metalDark)
  addBox(
    g,
    leafW * 0.24,
    0.022,
    0.025,
    -leafW * 0.12,
    leafH - 0.02,
    leafD * 0.5 + d * 0.24,
    p.metalBrushed,
    [0, 0.3, 0],
  )

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildDoorWithBar: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const jambW = Math.min(0.065, w * 0.075)
  addDoorFrame(g, w, h, d * 0.86, p.metalDark, jambW)

  // Commercial wood/composite leaf with stainless bottom kickplate
  const leafW = w - jambW * 2.05
  const leafH = h - jambW * 1.15
  const leafD = d * 0.46
  addBox(g, leafW, leafH, leafD, 0, leafH * 0.5, 0, p.woodDark)
  addBox(g, leafW * 0.96, leafH * 0.14, leafD * 1.08, 0, leafH * 0.075, 0, p.metalBrushed)

  // Upper half-lite security glazing
  addBox(g, leafW * 0.66, leafH * 0.3, leafD * 1.12, 0, leafH * 0.74, 0, p.metalDark)
  addBox(g, leafW * 0.58, leafH * 0.25, leafD * 1.18, 0, leafH * 0.74, 0, p.glass)

  // Panic bar with red emergency push pad strip
  const barY = h * 0.46
  addBox(g, leafW * 0.1, 0.11, d * 0.32, -leafW * 0.37, barY, leafD * 0.5 + d * 0.14, p.metalDark)
  addBox(g, leafW * 0.1, 0.11, d * 0.32, leafW * 0.37, barY, leafD * 0.5 + d * 0.14, p.metalDark)
  addBox(g, leafW * 0.74, 0.08, d * 0.16, 0, barY, leafD * 0.5 + d * 0.26, p.metalChrome)
  addBox(g, leafW * 0.56, 0.042, d * 0.06, 0, barY, leafD * 0.5 + d * 0.35, p.paintRed)

  // Top closer
  addBox(g, leafW * 0.26, 0.065, d * 0.3, leafW * 0.24, leafH - 0.07, leafD * 0.5 + d * 0.12, p.metalDark)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildDoorwayFront: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const pilasterW = w * 0.09
  const transomH = h * 0.16

  // Stone/metal exterior threshold sill
  addBox(g, w, 0.055, d * 1.06, 0, 0.0275, 0, p.stoneDark)

  // Fluted classical pilasters & crown header entablature
  for (const sx of [-1, 1]) {
    addBox(g, pilasterW, h * 0.92, d * 0.88, sx * (w * 0.5 - pilasterW * 0.5), h * 0.46, 0, p.paintWhite)
    addBox(
      g,
      pilasterW * 1.18,
      0.09,
      d * 0.98,
      sx * (w * 0.5 - pilasterW * 0.5),
      h * 0.91,
      0,
      p.paintWhite,
    )
  }
  addBox(g, w * 1.04, h * 0.08, d * 1.04, 0, h * 0.96, 0, p.paintWhite)

  // Transom window bar & 3-lite glazed transom above door
  const innerW = Math.max(0.05, w - pilasterW * 2)
  const doorH = Math.max(0.08, h - transomH - h * 0.08)
  const barH = Math.min(0.055, h * 0.05)
  const transomClearH = Math.max(0.02, transomH - barH)
  const leafH = Math.max(0.04, doorH - barH)
  addBox(g, innerW, barH, d * 0.78, 0, doorH + barH * 0.5, 0, p.paintWhite)
  addWindowSash(
    g,
    innerW,
    transomClearH,
    d * 0.45,
    0,
    doorH + barH + transomClearH * 0.5,
    0,
    p.paintWhite,
    p.glass,
    3,
    1,
    Math.min(0.028, transomClearH * 0.25, innerW * 0.1),
  )

  // Solid mahogany/dark wood entry door leaf
  const leafD = d * 0.4
  addBox(g, innerW * 0.96, leafH, leafD, 0, barH + leafH * 0.5, 0, p.woodDark)

  // Lower raised molding panels
  for (const sx of [-0.22, 0.22]) {
    addBox(g, innerW * 0.34, doorH * 0.32, leafD * 1.24, sx * innerW, doorH * 0.26, 0, p.woodWarm)
  }

  // Upper divided-lite entry window inside door leaf
  addWindowSash(g, innerW * 0.66, doorH * 0.34, leafD * 1.18, 0, doorH * 0.72, 0, p.paintWhite, p.glass, 3, 2, 0.024)

  // Brass entry pull handle, thumb latch, deadbolt & mail slot
  for (const sz of [-1, 1]) {
    addBox(g, 0.045, 0.22, 0.024, innerW * 0.37, doorH * 0.46, sz * (leafD * 0.5 + 0.015), p.metalCopper)
    addBox(g, 0.024, 0.14, 0.045, innerW * 0.37, doorH * 0.44, sz * (leafD * 0.5 + 0.045), p.metalCopper)
  }
  addBox(g, innerW * 0.22, 0.048, leafD * 1.18, 0, doorH * 0.46, 0, p.metalCopper)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildGlassDoor: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const jambW = Math.min(0.055, w * 0.065)
  addDoorFrame(g, w, h, d * 0.88, p.metalDark, jambW)

  // Bottom threshold strip
  addBox(g, w, 0.03, d * 0.96, 0, 0.015, 0, p.metalBrushed)

  // Full-lite French patio glass door sash (stiles, wide bottom kick rail, 2x4 grid)
  const leafW = w - jambW * 2.05
  const leafH = h - jambW * 1.15 - 0.03
  const leafD = d * 0.44
  const leafY = 0.03 + leafH * 0.5

  // Bottom kick rail
  addBox(g, leafW, leafH * 0.1, leafD, 0, 0.03 + leafH * 0.05, 0, p.metalDark)
  // Upper full glass sash with clean French muntins
  addWindowSash(
    g,
    leafW,
    leafH * 0.9,
    leafD,
    0,
    leafY + leafH * 0.05,
    0,
    p.metalDark,
    p.glass,
    2,
    4,
    0.045,
  )

  // Sleek vertical stainless tubular pull handles on both faces
  for (const sz of [-1, 1]) {
    const hz = sz * (leafD * 0.5 + 0.045)
    addCyl(g, 0.014, 0.014, 0.52, leafW * 0.38, h * 0.48, hz, p.metalChrome, 12)
    addCyl(g, 0.01, 0.01, 0.05, leafW * 0.38, h * 0.48 + 0.18, sz * (leafD * 0.5 + 0.022), p.metalChrome, 10, [
      Math.PI / 2,
      0,
      0,
    ])
    addCyl(g, 0.01, 0.01, 0.05, leafW * 0.38, h * 0.48 - 0.18, sz * (leafD * 0.5 + 0.022), p.metalChrome, 10, [
      Math.PI / 2,
      0,
      0,
    ])
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildColumn: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const baseW = Math.min(w, d)
  const shaftR = baseW * 0.36

  // Square plinth + stepped Attic base torus moldings
  addBox(g, baseW, h * 0.06, baseW, 0, h * 0.03, 0, p.stoneLight)
  addTorus(g, shaftR * 1.18, baseW * 0.07, 0, h * 0.075, 0, p.stoneLight, [Math.PI / 2, 0, 0])
  addCyl(g, shaftR * 1.08, shaftR * 1.15, h * 0.035, 0, h * 0.105, 0, p.stoneLight, 24)

  // Tapered classical shaft with 12 vertical architectural fluting ribs
  const shaftH = h * 0.78
  const shaftY = h * 0.12 + shaftH * 0.5
  addCyl(g, shaftR * 0.88, shaftR, shaftH, 0, shaftY, 0, p.stoneLight, 24)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const r = shaftR * 0.94
    addCyl(
      g,
      shaftR * 0.065,
      shaftR * 0.078,
      shaftH * 0.96,
      Math.cos(a) * r,
      shaftY,
      Math.sin(a) * r,
      p.ceramicMatte,
      8,
    )
  }

  // Astragal necking ring, flared echinus bell & square abacus capital slab
  addTorus(g, shaftR * 0.92, baseW * 0.045, 0, h * 0.905, 0, p.stoneLight, [Math.PI / 2, 0, 0])
  addCyl(g, shaftR * 1.24, shaftR * 0.9, h * 0.045, 0, h * 0.935, 0, p.stoneLight, 24)
  addBox(g, baseW, h * 0.05, baseW, 0, h * 0.975, 0, p.stoneLight)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildPillar: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Stepped dark stone footing plinth
  addBox(g, w, h * 0.12, d, 0, h * 0.06, 0, p.stoneDark)
  addBox(g, w * 0.9, h * 0.06, d * 0.9, 0, h * 0.15, 0, p.stoneLight)

  // Dressed masonry pier shaft with rusticated reveal course bands
  const shaftH = h * 0.62
  const shaftY = h * 0.18 + shaftH * 0.5
  addBox(g, w * 0.78, shaftH, d * 0.78, 0, shaftY, 0, p.stoneLight)
  for (let i = 0; i < 4; i++) {
    const cy = h * (0.26 + i * 0.15)
    addBox(g, w * 0.82, h * 0.025, d * 0.82, 0, cy, 0, p.stoneDark)
  }

  // Overhanging beveled coping capstone + spherical finial
  addBox(g, w * 0.98, h * 0.07, d * 0.98, 0, h * 0.835, 0, p.stoneDark)
  addBox(g, w * 0.76, h * 0.04, d * 0.76, 0, h * 0.89, 0, p.stoneLight)
  addSphere(g, Math.min(w, d) * 0.22, 0, h * 0.95, 0, p.stoneLight, [1, 0.92, 1], 14)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildStairs: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  // Ascend from front (+Z, y=0) to back (-Z, y=h) so treads & risers face forward (+Z)
  const steps = 13
  const railH = Math.min(0.86, h * 0.28)
  const flightH = Math.max(h * 0.68, h - railH)
  const stepRise = flightH / steps
  const stepRun = d / steps
  const treadThick = Math.min(0.048, stepRise * 0.28)
  const stringerW = Math.min(0.065, w * 0.07)
  const stairLen = Math.hypot(d, flightH)
  const slopeAngle = Math.atan2(flightH, d)

  // Twin sloped structural steel side stringers rising from +Z (y=0) to -Z (y=flightH)
  for (const sx of [-1, 1]) {
    addBox(
      g,
      stringerW,
      stepRise * 1.4,
      stairLen,
      sx * (w * 0.5 - stringerW * 0.5),
      flightH * 0.5 - stepRise * 0.25,
      0,
      p.metalDark,
      [slopeAngle, 0, 0],
    )
  }

  // Individual wood treads + clean painted risers ascending from +Z (y=0) to -Z (y=flightH)
  const treadW = w - stringerW * 1.4
  for (let i = 0; i < steps; i++) {
    const topY = (i + 1) * stepRise
    const zCenter = d * 0.5 - (i + 0.5) * stepRun
    // Solid wood tread with slight bullnose overhang toward +Z
    addBox(g, treadW, treadThick, stepRun * 1.1, 0, topY - treadThick * 0.5, zCenter + stepRun * 0.03, p.woodWarm)
    // Recessed crisp vertical riser facing +Z
    addBox(
      g,
      treadW * 0.98,
      stepRise - treadThick * 0.4,
      0.025,
      0,
      topY - stepRise * 0.5,
      zCenter + stepRun * 0.48,
      p.paintWhite,
    )
  }

  // Left & right guardrails: newel posts, vertical balusters, and sloped wood handrails
  const railInset = stringerW * 0.5
  for (const sx of [-1, 1]) {
    const rx = sx * (w * 0.5 - railInset)
    for (let i = 0; i <= steps; i += 2) {
      const frac = i / steps
      const baseY = frac * flightH
      const pz = d * 0.5 - frac * d
      const isNewel = i === 0 || i >= steps - 1
      const postW = isNewel ? 0.05 : 0.02
      addBox(g, postW, railH, postW, rx, baseY + railH * 0.5, pz, isNewel ? p.metalDark : p.metalBrushed)
    }
    // Continuous sloped handrail
    addBox(g, 0.055, 0.048, stairLen * 1.03, rx, flightH * 0.5 + railH, 0, p.woodWarm, [slopeAngle, 0, 0])
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

// ---------------------------------------------------------------------------
// Windows (9)
// ---------------------------------------------------------------------------

const buildWindowDouble: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const ft = Math.min(0.06, w * 0.05, h * 0.05)
  const { innerW, innerH, centerY } = addWindowFrame(g, w, h, d, p.paintWhite, p.woodLight, ft)

  // Center vertical mullion
  const mullW = ft * 0.85
  addBox(g, mullW, innerH, d * 0.72, 0, centerY, 0, p.paintWhite)

  // Left & right casement sashes with 1x2 muntins & chrome latches
  const sashW = (innerW - mullW) * 0.5
  for (const sx of [-1, 1]) {
    addWindowSash(g, sashW, innerH, d * 0.45, sx * (mullW * 0.5 + sashW * 0.5), centerY, 0, p.paintWhite, p.glass, 1, 2)
    addBox(g, 0.018, 0.075, 0.028, sx * (mullW * 0.65), centerY, d * 0.28, p.metalChrome)
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildWindowLarge: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const ft = Math.min(0.065, w * 0.04, h * 0.05)
  const { innerW, innerH, centerY } = addWindowFrame(g, w, h, d, p.metalDark, p.stoneLight, ft)

  // 3-bay picture window: wide fixed center bay + 2 narrower flanking casements
  const mullW = ft * 0.9
  const sideW = innerW * 0.24
  const centerW = innerW - sideW * 2 - mullW * 2

  for (const sx of [-1, 1]) {
    addBox(g, mullW, innerH, d * 0.76, sx * (centerW * 0.5 + mullW * 0.5), centerY, 0, p.metalDark)
    addWindowSash(
      g,
      sideW,
      innerH,
      d * 0.44,
      sx * (centerW * 0.5 + mullW + sideW * 0.5),
      centerY,
      0,
      p.metalDark,
      p.glass,
      1,
      2,
    )
    addBox(g, 0.018, 0.08, 0.03, sx * (centerW * 0.5 + mullW + sideW * 0.14), centerY - innerH * 0.1, d * 0.28, p.metalChrome)
  }
  addWindowSash(g, centerW, innerH, d * 0.42, 0, centerY, 0, p.metalDark, p.glass, 2, 1)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildWindowRectangle: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const ft = Math.min(0.055, w * 0.05, h * 0.055)
  const { innerW, innerH, centerY } = addWindowFrame(g, w, h, d, p.paintWhite, p.paintWhite, ft)

  // Horizontal sliding twin sashes offset cleanly in Z
  const sashW = innerW * 0.52
  addWindowSash(g, sashW, innerH, d * 0.32, -innerW * 0.24, centerY, -d * 0.12, p.paintWhite, p.glass, 1, 1)
  addWindowSash(g, sashW, innerH, d * 0.32, innerW * 0.24, centerY, d * 0.12, p.paintWhite, p.glass, 1, 1)
  // Center sliding lock latch
  addBox(g, 0.022, 0.065, 0.035, 0.01, centerY, d * 0.3, p.metalChrome)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildWindowRound: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const outerR = Math.min(w, h) * 0.5
  const casingW = outerR * 0.16
  const sashW = outerR * 0.08
  const glassR = outerR - casingW - sashW * 0.8

  // Helper for crisp flat-faced architectural circular casing/sash ring (not an inflated donut!)
  const addFlatRing = (rOut: number, rIn: number, depth: number, mat: THREE.Material): void => {
    const shape = new THREE.Shape()
    shape.absarc(0, 0, rOut, 0, Math.PI * 2, false)
    const hole = new THREE.Path()
    hole.absarc(0, 0, Math.max(1e-3, rIn), 0, Math.PI * 2, true)
    shape.holes.push(hole)
    const bev = Math.min(0.008, (rOut - rIn) * 0.15, depth * 0.15)
    const coreD = Math.max(1e-3, depth - bev * 2)
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: coreD,
      bevelEnabled: bev > 1e-4,
      bevelThickness: bev,
      bevelSize: bev,
      bevelSegments: 2,
      curveSegments: 36,
    })
    geom.translate(0, 0, -coreD / 2)
    const mesh = new THREE.Mesh(geom, mat)
    mesh.position.set(0, h * 0.5, 0)
    g.add(mesh)
  }

  // Flat-faced outer molded white architectural casing + recessed inner wood sash ring
  addFlatRing(outerR, outerR - casingW, d * 0.92, p.paintWhite)
  addFlatRing(outerR - casingW * 0.92, glassR, d * 0.58, p.woodLight)

  // Circular clear glass disc
  addCyl(g, glassR * 1.02, glassR * 1.02, d * 0.14, 0, h * 0.5, 0, p.glass, 36, [
    Math.PI / 2,
    0,
    0,
  ])

  // Crisp flat cruciform architectural muntin crossbars + center boss
  const barLen = glassR * 2.02
  const barT = Math.max(0.018, outerR * 0.055)
  addBox(g, barLen, barT, d * 0.34, 0, h * 0.5, 0, p.paintWhite)
  addBox(g, barT, barLen, d * 0.34, 0, h * 0.5, 0, p.paintWhite)
  addCyl(g, barT * 0.9, barT * 0.9, d * 0.38, 0, h * 0.5, 0, p.paintWhite, 16, [Math.PI / 2, 0, 0])

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildWindowSimple: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const ft = Math.min(0.055, w * 0.06, h * 0.05)
  const { innerW, innerH, centerY } = addWindowFrame(g, w, h, d, p.paintWhite, p.woodLight, ft)

  // Classic double-hung upper & lower sashes with meeting rail & lock
  const sashH = innerH * 0.52
  addWindowSash(g, innerW, sashH, d * 0.3, 0, centerY + innerH * 0.24, -d * 0.12, p.paintWhite, p.glass, 2, 2)
  addWindowSash(g, innerW, sashH, d * 0.3, 0, centerY - innerH * 0.24, d * 0.12, p.paintWhite, p.glass, 2, 1)
  // Chrome sash lock at center meeting rail
  addBox(g, 0.05, 0.025, 0.04, 0, centerY + 0.015, d * 0.28, p.metalChrome)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildWindowSmall: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const ft = Math.min(0.05, w * 0.08, h * 0.07)
  const { innerW, innerH, centerY } = addWindowFrame(g, w, h, d, p.paintWhite, p.paintWhite, ft)

  // Compact single-pane awning sash + bottom crank handle
  addWindowSash(g, innerW, innerH, d * 0.42, 0, centerY, 0, p.paintWhite, p.glass, 1, 1)
  addBox(g, 0.05, 0.02, 0.04, 0, ft + 0.02, d * 0.3, p.metalChrome)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildWindowSmall2: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const ft = Math.min(0.05, w * 0.08, h * 0.06)
  const { innerW, innerH, centerY } = addWindowFrame(g, w, h, d, p.woodWarm, p.woodDark, ft)

  // Portrait casement divided by horizontal transom bar (top 1/3 fixed, lower 2/3 casement)
  const transomY = centerY + innerH * 0.18
  addBox(g, innerW, ft * 0.7, d * 0.72, 0, transomY, 0, p.woodWarm)
  addWindowSash(g, innerW, innerH * 0.3, d * 0.42, 0, centerY + innerH * 0.35, 0, p.woodWarm, p.glass, 1, 1)
  addWindowSash(g, innerW, innerH * 0.64, d * 0.44, 0, centerY - innerH * 0.18, 0, p.woodWarm, p.glass, 1, 1)
  addBox(g, 0.02, 0.08, 0.03, innerW * 0.42, centerY - innerH * 0.16, d * 0.28, p.metalChrome)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildWindowSquare: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const ft = Math.min(0.055, w * 0.06, h * 0.06)
  const { innerW, innerH, centerY } = addWindowFrame(g, w, h, d, p.metalDark, p.stoneLight, ft)

  // Crisp 2x2 cruciform architectural square grid window
  addWindowSash(g, innerW, innerH, d * 0.44, 0, centerY, 0, p.metalDark, p.glass, 2, 2, 0.036)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildWindowBlackOpen: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const ft = Math.min(0.055, w * 0.05, h * 0.045)
  const frameD = d * 0.48
  const { innerW, innerH, centerY } = addWindowFrame(g, w, h, frameD, p.metalDark, p.metalDark, ft)

  // Center vertical mullion
  const mullW = ft * 0.78
  addBox(g, mullW, innerH, frameD * 0.8, 0, centerY, 0, p.metalDark)

  const sashW = (innerW - mullW) * 0.5
  // Left closed industrial divided-lite sash
  addWindowSash(g, sashW, innerH, frameD * 0.45, -(mullW * 0.5 + sashW * 0.5), centerY, 0, p.metalDark, p.glass, 1, 3, 0.028)

  // Right hinged casement swung open outward (~28 deg around right jamb hinge!)
  const pivot = new THREE.Group()
  pivot.position.set(w * 0.5 - ft, centerY, frameD * 0.2)
  pivot.rotation.y = 0.46
  addWindowSash(pivot, sashW, innerH, frameD * 0.45, -sashW * 0.5, 0, 0, p.metalDark, p.glass, 1, 3, 0.028)
  // Chrome casement handle on open sash
  addBox(pivot, 0.018, 0.09, 0.032, -sashW + 0.03, -0.05, 0.03, p.metalChrome)
  g.add(pivot)

  // Brushed metal friction stay strut bridging sill to open sash
  addBox(g, sashW * 0.42, 0.012, 0.016, w * 0.28, ft + 0.02, frameD * 0.65, p.metalBrushed, [0, 0.42, 0])

  return normalizeAndGroundGroup(g, w, h, d)
}

// ---------------------------------------------------------------------------
// Fences & Outdoor Structures (8)
// ---------------------------------------------------------------------------

const buildFence: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const postW = Math.min(0.095, d * 0.95, w * 0.25)

  // End square wood posts with pyramid caps
  for (const sx of [-1, 1]) {
    const px = sx * (w * 0.5 - postW * 0.5)
    addBox(g, postW, h * 0.96, postW, px, h * 0.48, 0, p.woodDark)
    addCyl(g, 0.005, postW * 0.72, h * 0.05, px, h * 0.985, 0, p.woodDark, 4, [0, Math.PI / 4, 0])
  }

  // Twin horizontal rails
  const spanW = w - postW * 1.4
  addBox(g, spanW, h * 0.06, d * 0.4, 0, h * 0.25, -d * 0.14, p.woodWarm)
  addBox(g, spanW, h * 0.06, d * 0.4, 0, h * 0.72, -d * 0.14, p.woodWarm)

  // Evenly spaced vertical pickets
  const picketCount = Math.max(8, Math.round(spanW / 0.13))
  const step = spanW / picketCount
  const picketW = step * 0.72
  for (let i = 0; i < picketCount; i++) {
    const x = -spanW * 0.5 + (i + 0.5) * step
    addBox(g, picketW, h * 0.88, d * 0.26, x, h * 0.46, d * 0.18, p.woodWarm)
    addBox(g, picketW * 0.7, picketW * 0.7, d * 0.25, x, h * 0.9, d * 0.18, p.woodWarm, [0, 0, Math.PI / 4])
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildLowFence: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const postW = Math.min(0.09, d * 0.92, w * 0.25)

  // Classic white cottage garden picket fence
  for (const sx of [-1, 1]) {
    const px = sx * (w * 0.5 - postW * 0.5)
    addBox(g, postW, h * 0.9, postW, px, h * 0.45, 0, p.paintWhite)
    addBox(g, postW * 1.22, h * 0.05, postW * 1.22, px, h * 0.91, 0, p.paintWhite)
    addSphere(g, postW * 0.42, px, h * 0.96, 0, p.paintWhite, undefined, 10)
  }

  const spanW = w - postW * 1.4
  addBox(g, spanW, h * 0.08, d * 0.36, 0, h * 0.24, -d * 0.12, p.paintWhite)
  addBox(g, spanW, h * 0.08, d * 0.36, 0, h * 0.66, -d * 0.12, p.paintWhite)

  const picketCount = Math.max(9, Math.round(spanW / 0.12))
  const step = spanW / picketCount
  const picketW = step * 0.64
  for (let i = 0; i < picketCount; i++) {
    const x = -spanW * 0.5 + (i + 0.5) * step
    addBox(g, picketW, h * 0.8, d * 0.24, x, h * 0.44, d * 0.18, p.paintWhite)
    addBox(g, picketW * 0.7, picketW * 0.7, d * 0.23, x, h * 0.84, d * 0.18, p.paintWhite, [0, 0, Math.PI / 4])
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildMediumFence: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const postW = Math.min(0.085, d * 0.9, w * 0.25)

  // Modern architectural steel posts + horizontal cedar slats
  for (const sx of [-1, 1]) {
    const px = sx * (w * 0.5 - postW * 0.5)
    addBox(g, postW, h, postW, px, h * 0.5, 0, p.metalDark)
    addBox(g, postW * 1.12, 0.025, postW * 1.12, px, h, 0, p.metalBrushed)
  }

  // Center vertical stiffener bar
  addBox(g, postW * 0.45, h * 0.94, d * 0.3, 0, h * 0.48, -d * 0.18, p.metalDark)

  // 8 horizontal warm wood slats with clean daylight shadow gaps
  const slats = 8
  const spanW = w - postW * 1.2
  const slatH = (h * 0.9) / slats
  for (let i = 0; i < slats; i++) {
    const sy = h * 0.07 + (i + 0.5) * slatH
    addBox(g, spanW, slatH * 0.74, d * 0.36, 0, sy, d * 0.08, p.woodWarm)
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildHighFence: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const postW = Math.min(0.1, d * 0.96, w * 0.25)

  // Heavy timber posts with stone collars & top cap rail
  for (const sx of [-1, 1]) {
    const px = sx * (w * 0.5 - postW * 0.5)
    addBox(g, postW * 1.18, h * 0.05, postW * 1.18, px, h * 0.025, 0, p.stoneLight)
    addBox(g, postW, h * 0.98, postW, px, h * 0.5, 0, p.woodDark)
  }
  addBox(g, w, h * 0.035, d * 1.04, 0, h * 0.985, 0, p.woodDark)

  const spanW = w - postW * 1.5
  const solidH = h * 0.76
  // Lower board-on-board solid privacy planks
  const boards = 12
  const bw = spanW / boards
  for (let i = 0; i < boards; i++) {
    const bx = -spanW * 0.5 + (i + 0.5) * bw
    const zOff = (i % 2 === 0 ? 1 : -1) * d * 0.12
    addBox(g, bw * 0.96, solidH, d * 0.24, bx, solidH * 0.5 + h * 0.02, zOff, i % 2 === 0 ? p.woodWarm : p.woodLight)
  }

  // Mid horizontal divider rail separating privacy section from top lattice
  addBox(g, spanW, h * 0.035, d * 0.6, 0, solidH + h * 0.025, 0, p.woodDark)

  // Upper open architectural trellis lattice band
  const latY = solidH + h * 0.04 + h * 0.09
  const latH = h * 0.18
  for (let i = 1; i < 8; i++) {
    const lx = -spanW * 0.5 + (i / 8) * spanW
    addBox(g, 0.024, latH, d * 0.24, lx, latY, 0, p.woodWarm)
  }
  addBox(g, spanW, 0.024, d * 0.24, 0, latY, 0, p.woodWarm)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildParkingSpot: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const padH = Math.min(0.015, h * 0.15)
  const stripeH = padH * 0.35
  const stripeW = Math.min(0.11, d * 0.05)

  // Asphalt parking bay base slab (matching surfaceHeight ~0.015)
  addBox(g, w, padH, d, 0, padH * 0.5, 0, p.stoneDark)

  // Painted white perimeter bay striping lines (sides & front edge)
  addBox(g, w * 0.98, stripeH, stripeW, 0, padH + stripeH * 0.5, -d * 0.5 + stripeW * 0.5, p.paintWhite)
  addBox(g, w * 0.98, stripeH, stripeW, 0, padH + stripeH * 0.5, d * 0.5 - stripeW * 0.5, p.paintWhite)
  addBox(g, stripeW, stripeH, d, w * 0.5 - stripeW * 0.5, padH + stripeH * 0.5, 0, p.paintWhite)
  // Entry tick marks
  addBox(g, stripeW * 2.2, stripeH, stripeW, -w * 0.46, padH + stripeH * 0.5, 0, p.paintWhite)

  // Precast concrete wheel-stop bumper curb with yellow safety stripes near front end
  const curbH = h - padH
  const curbX = w * 0.34
  const curbD = d * 0.72
  addBox(g, 0.16, curbH * 0.72, curbD, curbX, padH + curbH * 0.36, 0, p.stoneLight)
  addBox(g, 0.11, curbH * 0.3, curbD * 0.98, curbX, padH + curbH * 0.85, 0, p.stoneLight)
  for (const sz of [-0.3, 0, 0.3]) {
    addBox(g, 0.165, curbH * 0.75, curbD * 0.12, curbX, padH + curbH * 0.38, sz * curbD, p.paintYellow)
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildPatioUmbrella: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const spanR = Math.min(w, d) * 0.5
  const poleR = Math.min(0.036, Math.max(0.016, spanR * 0.04))
  const baseR = Math.min(0.32, spanR * 0.32)

  // Heavy circular cast-stone umbrella stand base + stainless collar
  addCyl(g, baseR * 0.92, baseR, h * 0.035, 0, h * 0.0175, 0, p.stoneDark, 20)
  addCyl(g, poleR * 1.7, poleR * 2.0, h * 0.06, 0, h * 0.06, 0, p.metalBrushed, 14)

  // Tall slender vertical wood/aluminum umbrella mast + hand crank assembly
  addCyl(g, poleR, poleR, h * 0.9, 0, h * 0.51, 0, p.woodWarm, 14)
  addBox(g, poleR * 2.8, h * 0.042, poleR * 2.8, 0, h * 0.36, 0, p.metalDark)
  addBox(g, poleR * 4.5, h * 0.012, poleR * 0.9, poleR * 2.2, h * 0.36, 0, p.metalChrome)

  // Runner collar + 8 structural support ribs radiating smoothly to canopy perimeter
  const canopyBottomY = h * 0.72
  const canopyTopY = h * 0.93
  addCyl(g, poleR * 1.9, poleR * 1.9, h * 0.035, 0, canopyBottomY - h * 0.05, 0, p.metalBrushed, 14)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    const ribHolder = new THREE.Group()
    ribHolder.rotation.y = a
    addBox(
      ribHolder,
      spanR * 0.9,
      h * 0.008,
      poleR * 0.55,
      spanR * 0.45,
      canopyBottomY + h * 0.015,
      0,
      p.metalBrushed,
      [0, 0, 0.16],
    )
    g.add(ribHolder)
  }

  // Wide faceted octagonal fabric umbrella canopy + scalloped white valance skirt + vented wind-cap + finial
  addCyl(g, spanR * 0.16, spanR, canopyTopY - canopyBottomY, 0, (canopyTopY + canopyBottomY) * 0.5, 0, p.fabricAccent, 8)
  addCyl(g, spanR, spanR * 0.985, h * 0.045, 0, canopyBottomY - h * 0.015, 0, p.paintWhite, 8)
  addCyl(g, spanR * 0.05, spanR * 0.34, h * 0.042, 0, canopyTopY + h * 0.018, 0, p.fabricAccent, 8)
  addCyl(g, poleR * 0.45, poleR * 1.0, h * 0.042, 0, h * 0.975, 0, p.metalChrome, 10)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildSunbed: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const bedY = h * 0.32
  const legH = bedY - 0.03

  // Frame rails + 4 legs + 2 rear transport wheels
  addBox(g, w * 0.9, 0.055, d * 0.96, 0, bedY, 0, p.woodWarm)
  for (const sx of [-1, 1]) {
    // Front legs
    addBox(g, 0.05, legH, 0.05, sx * w * 0.4, legH * 0.5, d * 0.4, p.woodWarm)
    // Rear legs + transport wheels
    addBox(g, 0.05, legH * 0.85, 0.05, sx * w * 0.4, legH * 0.52, -d * 0.4, p.woodWarm)
    addCyl(g, h * 0.08, h * 0.08, 0.04, sx * w * 0.45, h * 0.08, -d * 0.4, p.rubberBlack, 14, [
      0,
      0,
      Math.PI / 2,
    ])
    addCyl(g, h * 0.035, h * 0.035, 0.045, sx * w * 0.45, h * 0.08, -d * 0.4, p.metalChrome, 10, [
      0,
      0,
      Math.PI / 2,
    ])
    // Low side armrests
    addBox(g, 0.05, 0.035, d * 0.48, sx * w * 0.46, bedY + h * 0.16, 0, p.woodWarm)
    addBox(g, 0.04, h * 0.16, 0.04, sx * w * 0.46, bedY + h * 0.08, d * 0.18, p.woodWarm)
  }

  // Horizontal seat cushion pad (front half)
  addRoundedRectExtrude(g, w * 0.84, d * 0.56, h * 0.09, 0.04, 0, bedY + h * 0.06, d * 0.2, p.fabricNeutral)

  // Reclined angled backrest frame, support struts & cushion (rear half)
  const backLen = Math.hypot(h * 0.62, d * 0.42)
  const tilt = 0.92
  addBox(g, w * 0.88, 0.045, backLen, 0, bedY + h * 0.34, -d * 0.24, p.woodWarm, [tilt, 0, 0])
  addBox(g, w * 0.82, h * 0.08, backLen * 0.94, 0, bedY + h * 0.38, -d * 0.21, p.fabricNeutral, [tilt, 0, 0])
  // Rear brushed aluminum adjustable ratchet prop arms
  for (const sx of [-1, 1]) {
    addCyl(g, 0.014, 0.014, h * 0.38, sx * w * 0.32, bedY + h * 0.18, -d * 0.34, p.metalBrushed, 8, [
      -0.38,
      0,
      0,
    ])
  }

  // Accent headrest bolster pillow
  addCyl(g, h * 0.065, h * 0.065, w * 0.62, 0, h * 0.91, -d * 0.34, p.fabricAccent, 14, [0, 0, Math.PI / 2])

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildOutdoorPlayhouse: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const deckH = h * 0.08
  const wallH = h * 0.52
  const wallY = deckH + wallH * 0.5

  // Raised timber deck platform with small front porch
  addBox(g, w, deckH, d, 0, deckH * 0.5, 0, p.woodDark)

  // Cottage walls (occupying rear 76% of depth, leaving front porch)
  const houseD = d * 0.74
  const houseZ = -d * 0.12
  addBox(g, w * 0.9, wallH, houseD, 0, wallY, houseZ, p.paintWhite)

  // Corner trim boards & porch support posts
  for (const sx of [-1, 1]) {
    addBox(g, w * 0.06, wallH, w * 0.06, sx * w * 0.44, wallY, d * 0.44, p.woodLight)
    addBox(g, w * 0.05, wallH * 0.36, d * 0.26, sx * w * 0.44, deckH + wallH * 0.22, d * 0.34, p.woodLight)
  }

  // Front framed dutch door opening
  const frontZ = houseZ + houseD * 0.5
  addBox(g, w * 0.38, wallH * 0.8, 0.025, 0, deckH + wallH * 0.4, frontZ + 0.008, p.woodWarm)
  addBox(g, w * 0.28, wallH * 0.34, 0.03, 0, deckH + wallH * 0.58, frontZ + 0.012, p.glass)

  // Side windows with blue shutters & flower boxes
  for (const sx of [-1, 1]) {
    const wx = sx * (w * 0.45 + 0.008)
    addBox(g, 0.02, wallH * 0.4, houseD * 0.36, wx, wallY + wallH * 0.05, houseZ, p.glass)
    addBox(g, 0.025, wallH * 0.42, houseD * 0.12, wx, wallY + wallH * 0.05, houseZ - houseD * 0.24, p.paintBlue)
    addBox(g, 0.025, wallH * 0.42, houseD * 0.12, wx, wallY + wallH * 0.05, houseZ + houseD * 0.24, p.paintBlue)
    addBox(g, 0.04, wallH * 0.12, houseD * 0.4, wx + sx * 0.015, wallY - wallH * 0.18, houseZ, p.terracotta)
    addBox(g, 0.035, wallH * 0.09, houseD * 0.36, wx + sx * 0.015, wallY - wallH * 0.1, houseZ, p.foliageLight)
  }

  // Gabled pitched roof covering cottage + front porch + chimney stack
  const roofBaseY = deckH + wallH
  const roofPeakH = h * 0.38
  const slopeLen = Math.hypot(w * 0.56, roofPeakH)
  const pitch = Math.atan2(roofPeakH, w * 0.52)
  addBox(g, slopeLen, h * 0.04, d * 1.04, -w * 0.26, roofBaseY + roofPeakH * 0.48, 0, p.terracotta, [0, 0, pitch])
  addBox(g, slopeLen, h * 0.04, d * 1.04, w * 0.26, roofBaseY + roofPeakH * 0.48, 0, p.terracotta, [0, 0, -pitch])
  // Triangular gable end fills (approximated cleanly by stepped gable wedge)
  addCyl(g, 0.005, w * 0.46, roofPeakH * 0.95, 0, roofBaseY + roofPeakH * 0.44, houseZ, p.woodLight, 3, [0, Math.PI / 6, 0])
  // Ridge cap beam & miniature terracotta chimney
  addBox(g, w * 0.08, h * 0.05, d * 1.05, 0, roofBaseY + roofPeakH * 0.94, 0, p.woodDark)
  addBox(g, w * 0.14, h * 0.22, d * 0.14, w * 0.22, roofBaseY + roofPeakH * 0.72, -d * 0.2, p.paintRed)

  return normalizeAndGroundGroup(g, w, h, d)
}

// ---------------------------------------------------------------------------
// Botanicals & Plants (8)
// ---------------------------------------------------------------------------

const buildTree: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const rx = w * 0.5
  const rz = d * 0.5
  const trunkR = Math.min(rx, rz) * 0.13

  // Flared root base & sturdy tapered bark trunk
  addCyl(g, trunkR * 0.82, trunkR * 1.5, h * 0.14, 0, h * 0.07, 0, p.barkBrown, 10)
  addCyl(g, trunkR * 0.56, trunkR * 0.86, h * 0.44, 0, h * 0.34, 0, p.barkBrown, 10)

  // 4 structural boughs rising cleanly from upper trunk directly into crown interior (zero bare sticks)
  const boughs: ReadonlyArray<readonly [number, number, number]> = [
    [0.16, 0.12, 0.36],
    [-0.16, 0.1, -0.34],
    [0.1, -0.16, -0.32],
    [-0.12, -0.14, 0.32],
  ]
  for (const [bx, bz, tilt] of boughs) {
    addCyl(
      g,
      trunkR * 0.24,
      trunkR * 0.45,
      h * 0.18,
      bx * rx * 0.75,
      h * 0.56,
      bz * rz * 0.75,
      p.barkBrown,
      8,
      [bz * 0.9, 0, -tilt],
    )
  }

  // Lush 12-lobe organic broadleaf canopy (dark shaded lower volume, sunlit upper foliage puffs)
  const canopyClusters: ReadonlyArray<readonly [number, number, number, number, boolean]> = [
    [0, 0.72, 0, 0.78, false],
    [0.44, 0.62, 0.28, 0.56, false],
    [-0.44, 0.64, 0.24, 0.56, false],
    [0.28, 0.63, -0.42, 0.56, false],
    [-0.34, 0.66, -0.38, 0.54, false],
    [0.02, 0.58, 0.42, 0.48, false],
    [-0.04, 0.6, -0.44, 0.48, false],
    [0.36, 0.8, -0.14, 0.5, true],
    [-0.32, 0.82, 0.18, 0.48, true],
    [0.08, 0.86, 0.28, 0.46, true],
    [-0.12, 0.88, -0.22, 0.44, true],
    [0, 0.93, 0, 0.42, true],
  ]
  for (const [cx, cy, cz, scaleFrac, isLight] of canopyClusters) {
    addSphere(
      g,
      1,
      cx * rx * 0.68,
      cy * h,
      cz * rz * 0.68,
      isLight ? p.foliageLight : p.foliageDark,
      [rx * scaleFrac, h * 0.16 * scaleFrac * 1.4, rz * scaleFrac],
      12,
    )
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildFirTree: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const rx = w * 0.5
  const rz = d * 0.5
  const trunkR = Math.min(rx, rz) * 0.15

  // Tapered bark trunk visible at lower section
  addCyl(g, trunkR * 0.45, trunkR, h * 0.34, 0, h * 0.17, 0, p.barkBrown, 10)

  // 8 lush overlapping faceted conical evergreen bough tiers tapering cleanly to spire
  const tiers = 8
  for (let i = 0; i < tiers; i++) {
    const frac = i / (tiers - 1)
    const tierY = h * (0.2 + frac * 0.72)
    const tierH = h * (0.24 - frac * 0.1)
    const botR = Math.max(0.04, (1 - frac * 0.8) * 1.0)
    const topR = i === tiers - 1 ? 0.008 : botR * 0.28
    const mesh = addCyl(
      g,
      topR,
      botR,
      tierH,
      0,
      tierY,
      0,
      i % 2 === 0 ? p.foliageDark : p.foliageLight,
      9,
      [0, i * 0.38, 0],
    )
    mesh.scale.set(rx, 1, rz)
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildPalm: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const rx = w * 0.5
  const rz = d * 0.5
  const trunkR = Math.min(rx, rz) * 0.11

  // Gently curving segmented ring-bark palm trunk
  const segments = 9
  const trunkTopY = h * 0.76
  const segH = trunkTopY / segments
  let topX = 0
  for (let i = 0; i < segments; i++) {
    const t = i / (segments - 1)
    const curveX = Math.sin(t * Math.PI * 0.75) * rx * 0.18
    const rBot = trunkR * (1.32 - t * 0.52)
    const rTop = trunkR * (1.22 - t * 0.54)
    addCyl(g, rTop, rBot, segH * 1.08, curveX, (i + 0.5) * segH, 0, p.barkBrown, 10, [0, 0, -0.06 * Math.cos(t * 2)])
    topX = curveX
  }

  // Green crownshaft + 3 coconuts tucked beneath fronds
  addCyl(g, trunkR * 0.82, trunkR * 0.74, h * 0.08, topX, trunkTopY + h * 0.03, 0, p.foliageDark, 10)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    addSphere(
      g,
      trunkR * 0.54,
      topX + Math.cos(a) * trunkR * 0.9,
      trunkTopY + h * 0.01,
      Math.sin(a) * trunkR * 0.9,
      p.woodDark,
      undefined,
      8,
    )
  }

  // 10 gracefully arching multi-segment palm fronds radiating 360 deg with wide tropical spread
  const fronds = 10
  for (let i = 0; i < fronds; i++) {
    const a = (i / fronds) * Math.PI * 2
    const upper = i % 2 === 0
    const frondHolder = new THREE.Group()
    frondHolder.position.set(topX, trunkTopY + h * 0.055, 0)
    frondHolder.rotation.y = a

    const span = Math.max(rx, rz) * (upper ? 0.84 : 0.98)
    const matFrond = upper ? p.foliageLight : p.foliageDark
    // Inner rising petiole & leaflets
    addBox(frondHolder, span * 0.44, h * 0.015, span * 0.22, span * 0.21, h * (upper ? 0.075 : 0.035), 0, matFrond, [
      0,
      0,
      upper ? 0.44 : 0.2,
    ])
    // Mid arching frond blade
    addBox(frondHolder, span * 0.46, h * 0.014, span * 0.26, span * 0.56, h * (upper ? 0.11 : 0.025), 0, matFrond, [
      0,
      0,
      upper ? -0.14 : -0.34,
    ])
    // Outer drooping frond tip
    addBox(frondHolder, span * 0.34, h * 0.012, span * 0.15, span * 0.84, h * (upper ? 0.045 : -0.055), 0, matFrond, [
      0,
      0,
      -0.72,
    ])
    g.add(frondHolder)
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildBush: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Dense lush central foliage mass so lobes merge organically instead of reading as separate balls
  addSphere(g, 1, 0, h * 0.46, 0, p.foliageDark, [w * 0.44, h * 0.42, d * 0.44], 16)

  // 16 densely overlapping varied-scale organic foliage lobes around crown & flanks
  const lobes: ReadonlyArray<readonly [number, number, number, number, number, number, boolean]> = [
    [-0.36, 0.42, 0.08, 0.22, 0.38, 0.36, false],
    [-0.22, 0.58, -0.1, 0.25, 0.42, 0.38, true],
    [-0.1, 0.52, 0.18, 0.24, 0.4, 0.36, false],
    [0.02, 0.64, -0.02, 0.26, 0.42, 0.38, true],
    [0.16, 0.54, 0.16, 0.24, 0.4, 0.36, false],
    [0.26, 0.58, -0.1, 0.25, 0.42, 0.38, true],
    [0.37, 0.42, 0.06, 0.22, 0.36, 0.34, false],
    [-0.3, 0.36, 0.2, 0.2, 0.34, 0.32, true],
    [-0.18, 0.38, -0.22, 0.22, 0.34, 0.32, false],
    [0.04, 0.42, -0.24, 0.22, 0.36, 0.34, false],
    [0.2, 0.38, -0.22, 0.22, 0.34, 0.32, true],
    [0.32, 0.36, 0.2, 0.2, 0.34, 0.32, true],
    [-0.12, 0.72, 0.06, 0.2, 0.32, 0.3, true],
    [0.14, 0.7, -0.06, 0.2, 0.32, 0.3, true],
    [0, 0.48, 0.26, 0.22, 0.34, 0.3, true],
    [-0.28, 0.5, -0.12, 0.2, 0.34, 0.32, false],
  ]
  for (const [fx, fy, fz, rw, rh, rd, isLight] of lobes) {
    addSphere(
      g,
      1,
      fx * w,
      fy * h,
      fz * d,
      isLight ? p.foliageLight : p.foliageDark,
      [rw * w, rh * h, rd * d],
      12,
    )
  }

  // Subtle decorative garden blossom buds
  for (const [bx, by, bz] of [
    [-0.24, 0.78, 0.18],
    [0.02, 0.86, 0.14],
    [0.24, 0.76, -0.12],
    [0.14, 0.72, 0.22],
  ] as const) {
    addSphere(g, Math.min(h, d) * 0.042, bx * w, by * h, bz * d, p.paintWhite, undefined, 8)
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildHedge: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Low soil/mulch base strip
  addBox(g, w * 0.94, h * 0.07, d * 0.84, 0, h * 0.035, 0, p.barkBrown)

  // Sculpted manicured boxwood hedge core with softly beveled top crown
  addRoundedRectExtrude(g, w * 0.96, d * 0.88, h * 0.86, d * 0.24, 0, h * 0.5, 0, p.foliageDark)

  // Continuous tightly overlapping boxwood foliage tufts softening top & side silhouette organically
  const tufts = 11
  for (let i = 0; i < tufts; i++) {
    const t = i / (tufts - 1) - 0.5
    const tx = t * w * 0.9
    const tz = (i % 2 === 0 ? 1 : -1) * d * 0.12
    addSphere(
      g,
      1,
      tx,
      h * (0.86 + (i % 3) * 0.022),
      tz,
      i % 2 === 0 ? p.foliageLight : p.foliageDark,
      [w * 0.11, h * 0.12, d * 0.36],
      10,
    )
    for (const sz of [-1, 1]) {
      addSphere(
        g,
        1,
        tx,
        h * (0.42 + ((i + (sz > 0 ? 1 : 0)) % 3) * 0.14),
        sz * d * 0.36,
        (i + (sz > 0 ? 1 : 0)) % 2 === 0 ? p.foliageLight : p.foliageDark,
        [w * 0.11, h * 0.22, d * 0.18],
        9,
      )
    }
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildIndoorPlant: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const potR = Math.min(w, d) * 0.28
  const potH = h * 0.25

  // Mid-century wooden planter stand legs + cross brace
  const standH = h * 0.16
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4
    addCyl(
      g,
      potR * 0.09,
      potR * 0.07,
      standH * 1.4,
      Math.cos(a) * potR * 1.02,
      standH * 0.7,
      Math.sin(a) * potR * 1.02,
      p.woodWarm,
      8,
    )
  }
  addBox(g, potR * 2.1, h * 0.018, potR * 0.16, 0, standH * 0.45, 0, p.woodWarm)
  addBox(g, potR * 0.16, h * 0.018, potR * 2.1, 0, standH * 0.45, 0, p.woodWarm)

  // Tapered ceramic/terracotta pot + rolled rim + dark soil disc
  const potY = standH * 0.48 + potH * 0.5
  addCyl(g, potR, potR * 0.78, potH, 0, potY, 0, p.ceramicMatte, 20)
  addTorus(g, potR * 0.99, potR * 0.07, 0, potY + potH * 0.48, 0, p.ceramicWhite, [Math.PI / 2, 0, 0])
  addCyl(g, potR * 0.92, potR * 0.92, h * 0.02, 0, potY + potH * 0.44, 0, p.barkBrown, 16)

  // Multi-stem woody fiddle-leaf fig branches
  const soilY = potY + potH * 0.44
  const stems: ReadonlyArray<readonly [number, number, number, number]> = [
    [0, 0, 0.56, 0.05],
    [0.06, 0.04, 0.48, -0.18],
    [-0.06, -0.04, 0.44, 0.2],
  ]
  for (const [sx, sz, lenFrac, tilt] of stems) {
    addCyl(
      g,
      potR * 0.07,
      potR * 0.12,
      h * lenFrac,
      sx * w,
      soilY + h * lenFrac * 0.46,
      sz * d,
      p.barkBrown,
      8,
      [sz * 0.8, 0, tilt],
    )
  }

  // 14 broad paddle foliage leaves fanning at varied heights & azimuths
  const leafCount = 14
  for (let i = 0; i < leafCount; i++) {
    const a = i * 2.399 // golden angle distribution
    const frac = i / (leafCount - 1)
    const ly = soilY + h * (0.22 + frac * 0.44)
    const radial = Math.min(w, d) * (0.34 - Math.abs(frac - 0.5) * 0.24)
    const leafHolder = new THREE.Group()
    leafHolder.position.set(0, ly, 0)
    leafHolder.rotation.y = a
    addSphere(
      leafHolder,
      1,
      radial * 0.72,
      0,
      0,
      i % 2 === 0 ? p.foliageDark : p.foliageLight,
      [radial * 0.55, h * 0.028, radial * 0.36],
      10,
    )
    leafHolder.rotation.z = 0.25 - frac * 0.35
    g.add(leafHolder)
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildSmallIndoorPlant: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const potR = Math.min(w, d) * 0.34
  const potH = h * 0.34

  // Matching saucer + glazed ceramic pot + soil disc
  addCyl(g, potR * 1.06, potR * 0.94, h * 0.05, 0, h * 0.025, 0, p.ceramicMatte, 20)
  addCyl(g, potR, potR * 0.82, potH, 0, h * 0.05 + potH * 0.5, 0, p.ceramicWhite, 20)
  const soilY = h * 0.05 + potH * 0.95
  addCyl(g, potR * 0.9, potR * 0.9, h * 0.02, 0, soilY, 0, p.barkBrown, 16)

  // 10 fanning botanical sword/monstera leaves radiating outward
  const leafCount = 10
  for (let i = 0; i < leafCount; i++) {
    const a = (i / leafCount) * Math.PI * 2 + (i % 2) * 0.18
    const inner = i % 2 === 0
    const leafH = h * (inner ? 0.56 : 0.44)
    const leafHolder = new THREE.Group()
    leafHolder.position.set(0, soilY, 0)
    leafHolder.rotation.y = a

    const leaf = addSphere(
      leafHolder,
      1,
      potR * (inner ? 0.34 : 0.58),
      leafH * 0.5,
      0,
      inner ? p.foliageDark : p.foliageLight,
      [potR * 0.12, leafH * 0.52, potR * 0.36],
      10,
    )
    leaf.rotation.z = inner ? -0.22 : -0.48
    g.add(leafHolder)
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildCactus: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const potR = Math.min(w, d) * 0.38
  const potH = h * 0.32

  // Tapered terracotta clay pot with wide collar rim & sandy soil
  addCyl(g, potR * 0.96, potR * 0.72, potH, 0, potH * 0.5, 0, p.terracotta, 18)
  addCyl(g, potR * 1.05, potR * 1.0, potH * 0.24, 0, potH * 0.88, 0, p.terracotta, 18)
  addCyl(g, potR * 0.92, potR * 0.92, h * 0.02, 0, potH * 0.94, 0, p.stoneLight, 16)

  // Ribbed central saguaro column + rounded dome crown
  const colR = potR * 0.46
  const colH = h * 0.56
  const colBaseY = potH * 0.9
  addCyl(g, colR * 0.95, colR, colH, 0, colBaseY + colH * 0.5, 0, p.foliageDark, 14)
  addSphere(g, colR * 0.95, 0, colBaseY + colH, 0, p.foliageDark, [1, 0.9, 1], 12)
  // Longitudinal ribs along main cactus body
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    addCyl(
      g,
      colR * 0.16,
      colR * 0.16,
      colH * 0.96,
      Math.cos(a) * colR * 0.9,
      colBaseY + colH * 0.5,
      Math.sin(a) * colR * 0.9,
      p.foliageLight,
      6,
    )
  }

  // Two iconic curved L-shaped saguaro arms (left higher, right lower)
  const arms: ReadonlyArray<readonly [number, number, number]> = [
    [-1, 0.54, 0.24],
    [1, 0.42, 0.2],
  ]
  for (const [sx, armYFrac, armHFrac] of arms) {
    const armR = colR * 0.62
    const elbowX = sx * (colR + armR * 1.45)
    const elbowY = h * armYFrac
    // Horizontal joint from trunk to elbow
    addCyl(g, armR, armR, armR * 2.1, sx * (colR + armR * 0.6), elbowY, 0, p.foliageDark, 10, [
      0,
      0,
      Math.PI / 2,
    ])
    addSphere(g, armR, elbowX, elbowY, 0, p.foliageDark, undefined, 10)
    // Vertical ascending arm + dome tip
    const upH = h * armHFrac
    addCyl(g, armR * 0.94, armR, upH, elbowX, elbowY + upH * 0.5, 0, p.foliageDark, 10)
    addSphere(g, armR * 0.94, elbowX, elbowY + upH, 0, p.foliageLight, undefined, 10)
  }

  // Tiny desert blossom on top crown
  addSphere(g, colR * 0.34, 0, colBaseY + colH + colR * 0.95, 0, p.paintYellow, [1, 0.7, 1], 10)

  return normalizeAndGroundGroup(g, w, h, d)
}

export const OUTDOOR_FENESTRATION_BUILDERS: Record<string, SlugBuilderFn> = {
  // Doors & Architectural (8)
  door: buildDoor,
  'door-bar': buildDoorBar,
  'door-with-bar': buildDoorWithBar,
  'doorway-front': buildDoorwayFront,
  'glass-door': buildGlassDoor,
  column: buildColumn,
  pillar: buildPillar,
  stairs: buildStairs,

  // Windows (9)
  'window-double': buildWindowDouble,
  'window-large': buildWindowLarge,
  'window-rectangle': buildWindowRectangle,
  'window-round': buildWindowRound,
  'window-simple': buildWindowSimple,
  'window-small': buildWindowSmall,
  'window-small-2': buildWindowSmall2,
  'window-square': buildWindowSquare,
  'window1-black-open-1731': buildWindowBlackOpen,

  // Fences & Outdoor Structures (8)
  fence: buildFence,
  'low-fence': buildLowFence,
  'medium-fence': buildMediumFence,
  'high-fence': buildHighFence,
  'parking-spot': buildParkingSpot,
  'patio-umbrella': buildPatioUmbrella,
  sunbed: buildSunbed,
  'outdoor-playhouse': buildOutdoorPlayhouse,

  // Botanicals & Plants (8)
  tree: buildTree,
  'fir-tree': buildFirTree,
  palm: buildPalm,
  bush: buildBush,
  hedge: buildHedge,
  'indoor-plant': buildIndoorPlant,
  'small-indoor-plant': buildSmallIndoorPlant,
  cactus: buildCactus,
}
