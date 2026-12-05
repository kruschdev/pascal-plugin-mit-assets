/**
 * Clean-room MIT Parametric 3D CAD Builders:
 * Vehicles, Mobility, Gym, Sports, Musical Instruments, Games & Props.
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
 * Helper to add a 4-part spoked wheel assembly (rubber tire, alloy rim, 5 spokes, brake hub).
 * Axis is 'x' when the car travels along Z (e.g. Tesla), or 'z' when the car travels along X (e.g. Camaro).
 */
function addCarWheel(
  parent: THREE.Object3D,
  radius: number,
  tireW: number,
  x: number,
  y: number,
  z: number,
  axleAxis: 'x' | 'z',
  p: MaterialPalette,
  chromeRim = false,
): void {
  const rot: [number, number, number] = axleAxis === 'x' ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]
  const rimMat = chromeRim ? p.metalChrome : p.metalBrushed
  addCyl(parent, radius, radius, tireW, x, y, z, p.rubberBlack, 24, rot)
  addCyl(parent, radius * 0.72, radius * 0.72, tireW * 1.03, x, y, z, p.metalDark, 18, rot)
  addTorus(
    parent,
    radius * 0.68,
    radius * 0.06,
    x + (axleAxis === 'x' ? Math.sign(x) * tireW * 0.48 : 0),
    y,
    z + (axleAxis === 'z' ? Math.sign(z) * tireW * 0.48 : 0),
    rimMat,
    axleAxis === 'x' ? [0, Math.PI / 2, 0] : [0, 0, 0],
  )
  // 5 turbine/rally spokes on outer face
  const wheelGroup = new THREE.Group()
  wheelGroup.position.set(
    x + (axleAxis === 'x' ? Math.sign(x) * tireW * 0.51 : 0),
    y,
    z + (axleAxis === 'z' ? Math.sign(z) * tireW * 0.51 : 0),
  )
  if (axleAxis === 'x') wheelGroup.rotation.y = Math.PI / 2
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    addBox(
      wheelGroup,
      radius * 0.13,
      radius * 0.62,
      tireW * 0.08,
      Math.cos(a) * radius * 0.3,
      Math.sin(a) * radius * 0.3,
      0,
      rimMat,
      [0, 0, a - Math.PI / 2],
    )
  }
  parent.add(wheelGroup)
  addCyl(parent, radius * 0.22, radius * 0.22, tireW * 1.1, x, y, z, rimMat, 12, rot)
}

/**
 * Extrude a 2D vehicle side profile along the car width with smooth chamfered shoulders.
 * Points are in `(longitudinal, vertical)` coordinates; extruded symmetrically across `width`.
 */
function addCarProfileExtrude(
  parent: THREE.Object3D,
  pts: ReadonlyArray<readonly [number, number]>,
  width: number,
  bevelThickness: number,
  bevelSize: number,
  axis: 'z' | 'x',
  mat: THREE.Material,
): THREE.Mesh {
  const shape = new THREE.Shape()
  const [x0, y0] = pts[0]!
  shape.moveTo(x0, y0)
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i]!
    shape.lineTo(px, py)
  }
  shape.closePath()

  const safeBevelT = Math.min(bevelThickness, width * 0.35)
  const safeBevelS = Math.min(bevelSize, width * 0.25)
  const coreW = Math.max(1e-3, width - safeBevelT * 2)
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: coreW,
    bevelEnabled: safeBevelT > 1e-4 && safeBevelS > 1e-4,
    bevelThickness: safeBevelT,
    bevelSize: safeBevelS,
    bevelSegments: 3,
    curveSegments: 8,
  })
  geom.translate(0, 0, -coreW / 2)
  const mesh = new THREE.Mesh(geom, mat)
  if (axis === 'z') {
    // Shape X maps to +Z (front of car), Shape Y stays +Y, extrusion Z maps to X (width)
    mesh.rotation.y = -Math.PI / 2
  }
  parent.add(mesh)
  return mesh
}

// ---------------------------------------------------------------------------
// Vehicles & Mobility (4)
// ---------------------------------------------------------------------------

const buildTesla: SlugBuilderFn = (w, h, d, p) => {
  // Build natively along Z (front +Z, rear -Z); rotate if w > d override is passed
  const alongZ = d >= w
  const carW = alongZ ? w : d
  const carL = alongZ ? d : w
  const inner = new THREE.Group()

  const wheelR = Math.min(h * 0.245, carL * 0.086)
  const tireW = carW * 0.135
  const axleY = wheelR
  const sillY = wheelR * 0.56
  const bodyH = h - sillY

  // Sculpted dark aerodynamic undertray & rocker sill skirt
  addBox(inner, carW * 0.84, bodyH * 0.08, carL * 0.84, 0, sillY + bodyH * 0.04, 0, p.plasticDark)

  // Sculpted fastback lower body shell (sleek Model 3 / Model Y side profile with beveled fenders)
  const lowerPts: ReadonlyArray<readonly [number, number]> = [
    [-carL * 0.45, sillY + bodyH * 0.04],
    [-carL * 0.485, sillY + bodyH * 0.16],
    [-carL * 0.49, sillY + bodyH * 0.36],
    [-carL * 0.455, sillY + bodyH * 0.54],
    [-carL * 0.34, sillY + bodyH * 0.6],
    [carL * 0.22, sillY + bodyH * 0.55],
    [carL * 0.38, sillY + bodyH * 0.46],
    [carL * 0.475, sillY + bodyH * 0.32],
    [carL * 0.49, sillY + bodyH * 0.16],
    [carL * 0.455, sillY + bodyH * 0.04],
  ]
  addCarProfileExtrude(inner, lowerPts, carW * 0.94, carW * 0.08, bodyH * 0.055, 'z', p.ceramicWhite)

  // Sculpted tapered fastback greenhouse cabin (narrower upper tumblehome + smooth arched coupe roof)
  const cabinPts: ReadonlyArray<readonly [number, number]> = [
    [-carL * 0.39, sillY + bodyH * 0.53],
    [-carL * 0.25, sillY + bodyH * 0.84],
    [-carL * 0.05, sillY + bodyH * 0.97],
    [carL * 0.1, sillY + bodyH * 0.94],
    [carL * 0.26, sillY + bodyH * 0.53],
  ]
  addCarProfileExtrude(inner, cabinPts, carW * 0.78, carW * 0.065, bodyH * 0.04, 'z', p.ceramicWhite)

  // Panoramic dark smoked automotive glass roof + raked windshield + fastback hatch glass (high contrast vs white body)
  const autoGlass = p.custom(0x1b2636, 0.1, 0.24)
  const glassRoofPts: ReadonlyArray<readonly [number, number]> = [
    [-carL * 0.375, sillY + bodyH * 0.56],
    [-carL * 0.245, sillY + bodyH * 0.875],
    [-carL * 0.045, sillY + bodyH * 1.0],
    [carL * 0.105, sillY + bodyH * 0.975],
    [carL * 0.275, sillY + bodyH * 0.56],
  ]
  addCarProfileExtrude(inner, glassRoofPts, carW * 0.68, carW * 0.025, bodyH * 0.022, 'z', autoGlass)

  // Flush dark smoked side-window daylight opening (DLO) cleanly proud of cabin side tumblehome
  const sideWinPts: ReadonlyArray<readonly [number, number]> = [
    [-carL * 0.28, sillY + bodyH * 0.59],
    [-carL * 0.19, sillY + bodyH * 0.81],
    [-carL * 0.03, sillY + bodyH * 0.88],
    [carL * 0.08, sillY + bodyH * 0.86],
    [carL * 0.18, sillY + bodyH * 0.58],
  ]
  addCarProfileExtrude(inner, sideWinPts, carW * 0.825, carW * 0.01, bodyH * 0.012, 'z', autoGlass)
  // Gloss-black B-pillar divider bar on side glass
  addBox(inner, carW * 0.84, bodyH * 0.27, carL * 0.024, 0, sillY + bodyH * 0.72, -carL * 0.04, p.plasticDark)

  // Recessed dark wheel-well arch liners + subtle flared fender lips
  for (const sx of [-1, 1]) {
    for (const sz of [-0.305, 0.305]) {
      addCyl(inner, wheelR * 1.12, wheelR * 1.12, tireW * 0.92, sx * carW * 0.4, axleY, sz * carL, p.plasticDark, 20, [
        0,
        0,
        Math.PI / 2,
      ])
    }
  }

  // Sculpted side wing mirrors on dark stalks + flush black door handles (proud of door panel)
  for (const sx of [-1, 1]) {
    addBox(inner, carW * 0.05, bodyH * 0.035, carL * 0.022, sx * carW * 0.45, sillY + bodyH * 0.56, carL * 0.14, p.plasticDark)
    addRoundedRectExtrude(
      inner,
      carW * 0.095,
      carL * 0.048,
      bodyH * 0.065,
      carL * 0.015,
      sx * carW * 0.5,
      sillY + bodyH * 0.59,
      carL * 0.135,
      p.ceramicWhite,
    )
    addBox(inner, carW * 0.018, bodyH * 0.02, carL * 0.055, sx * carW * 0.478, sillY + bodyH * 0.43, carL * 0.03, p.metalDark)
    addBox(inner, carW * 0.018, bodyH * 0.02, carL * 0.055, sx * carW * 0.478, sillY + bodyH * 0.43, -carL * 0.14, p.metalDark)
  }

  // Front lower aero intake grille, swept LED DRL headlights, rear diffuser & sleek LED taillight bar
  addBox(inner, carW * 0.56, bodyH * 0.09, carL * 0.03, 0, sillY + bodyH * 0.11, carL * 0.485, p.plasticDark)
  addBox(inner, carW * 0.78, bodyH * 0.12, carL * 0.04, 0, sillY + bodyH * 0.1, -carL * 0.482, p.plasticDark)
  for (const sx of [-1, 1]) {
    addBox(inner, carW * 0.21, bodyH * 0.055, carL * 0.045, sx * carW * 0.3, sillY + bodyH * 0.35, carL * 0.468, p.emissiveWarm, [
      0,
      sx * -0.26,
      0,
    ])
    addBox(inner, carW * 0.22, bodyH * 0.06, carL * 0.035, sx * carW * 0.31, sillY + bodyH * 0.43, -carL * 0.486, p.emissiveRed)
  }
  addBox(inner, carW * 0.64, bodyH * 0.024, carL * 0.03, 0, sillY + bodyH * 0.43, -carL * 0.49, p.emissiveRed)
  // Rear license plate recessed badge
  addBox(inner, carW * 0.2, bodyH * 0.075, carL * 0.016, 0, sillY + bodyH * 0.26, -carL * 0.496, p.ceramicWhite)

  // 4 turbine alloy wheels
  for (const sx of [-1, 1]) {
    for (const sz of [-0.305, 0.305]) {
      addCarWheel(inner, wheelR, tireW, sx * (carW * 0.44), axleY, sz * carL, 'x', p, false)
    }
  }

  const root = new THREE.Group()
  if (!alongZ) inner.rotation.y = Math.PI / 2
  root.add(inner)
  return normalizeAndGroundGroup(root, w, h, d)
}

const buildCamaro1967: SlugBuilderFn = (w, h, d, p) => {
  // Build natively along X (front +X, rear -X) matching [4.09, 1.22, 1.89]
  const alongX = w >= d
  const carL = alongX ? w : d
  const carW = alongX ? d : w
  const inner = new THREE.Group()

  const wheelR = Math.min(h * 0.27, carL * 0.088)
  const tireW = carW * 0.145
  const axleY = wheelR
  const sillY = wheelR * 0.52
  const bodyH = h - sillY

  // Lower dark rocker panels & dual chrome rear exhaust pipes
  addBox(inner, carL * 0.86, bodyH * 0.09, carW * 0.84, 0, sillY + bodyH * 0.05, 0, p.metalDark)
  for (const sz of [-0.26, 0.26]) {
    addCyl(inner, h * 0.028, h * 0.028, carL * 0.08, -carL * 0.49, sillY + bodyH * 0.06, sz * carW, p.metalChrome, 10, [
      0,
      0,
      Math.PI / 2,
    ])
  }

  // Classic long-hood, short-deck 1967 muscle coupe sculpted body profile
  const bodyPts: ReadonlyArray<readonly [number, number]> = [
    [-carL * 0.47, sillY + bodyH * 0.06],
    [-carL * 0.49, sillY + bodyH * 0.22],
    [-carL * 0.475, sillY + bodyH * 0.56],
    [-carL * 0.28, sillY + bodyH * 0.58],
    [carL * 0.14, sillY + bodyH * 0.59],
    [carL * 0.46, sillY + bodyH * 0.53],
    [carL * 0.49, sillY + bodyH * 0.32],
    [carL * 0.47, sillY + bodyH * 0.08],
  ]
  addCarProfileExtrude(inner, bodyPts, carW * 0.92, carW * 0.055, bodyH * 0.04, 'x', p.paintBlue)

  // Low-slung pony-car coupe greenhouse cabin (set rearward for classic proportions)
  const cabinPts: ReadonlyArray<readonly [number, number]> = [
    [-carL * 0.34, sillY + bodyH * 0.56],
    [-carL * 0.2, sillY + bodyH * 0.96],
    [carL * 0.01, sillY + bodyH * 0.98],
    [carL * 0.14, sillY + bodyH * 0.57],
  ]
  addCarProfileExtrude(inner, cabinPts, carW * 0.78, carW * 0.045, bodyH * 0.03, 'x', p.paintBlue)

  // Clean proud dark smoked automotive windshield + rear fastback glass + side windows (zero Z-fighting!)
  const camaroGlass = p.custom(0x1b2636, 0.1, 0.24)
  const glassPts: ReadonlyArray<readonly [number, number]> = [
    [-carL * 0.325, sillY + bodyH * 0.58],
    [-carL * 0.215, sillY + bodyH * 0.91],
    [carL * 0.015, sillY + bodyH * 0.93],
    [carL * 0.138, sillY + bodyH * 0.59],
  ]
  addCarProfileExtrude(inner, glassPts, carW * 0.72, carW * 0.012, bodyH * 0.015, 'x', camaroGlass)
  const sideWinPts: ReadonlyArray<readonly [number, number]> = [
    [-carL * 0.25, sillY + bodyH * 0.62],
    [-carL * 0.17, sillY + bodyH * 0.89],
    [-carL * 0.01, sillY + bodyH * 0.9],
    [carL * 0.09, sillY + bodyH * 0.62],
  ]
  addCarProfileExtrude(inner, sideWinPts, carW * 0.805, carW * 0.008, bodyH * 0.01, 'x', camaroGlass)

  // Raised cowl power-bulge hood + twin proud white racing stripes (+0.012m clearance)
  addBox(inner, carL * 0.3, bodyH * 0.065, carW * 0.44, carL * 0.28, sillY + bodyH * 0.615, 0, p.paintBlue)
  for (const sz of [-0.115, 0.115]) {
    addBox(inner, carL * 0.32, bodyH * 0.025, carW * 0.11, carL * 0.29, sillY + bodyH * 0.655, sz * carW, p.paintWhite)
    addBox(inner, carL * 0.15, bodyH * 0.025, carW * 0.11, -carL * 0.39, sillY + bodyH * 0.605, sz * carW, p.paintWhite)
  }

  // Rear ducktail spoiler lip
  addBox(inner, carL * 0.06, bodyH * 0.09, carW * 0.84, -carL * 0.465, sillY + bodyH * 0.62, 0, p.paintBlue, [0, 0, 0.38])

  // Recessed black front grille, twin round chrome headlights & wrap-around chrome bumpers
  addBox(inner, carL * 0.04, bodyH * 0.22, carW * 0.84, carL * 0.482, sillY + bodyH * 0.34, 0, p.plasticDark)
  for (const sz of [-0.32, 0.32]) {
    addCyl(inner, h * 0.082, h * 0.082, carL * 0.042, carL * 0.492, sillY + bodyH * 0.35, sz * carW, p.metalChrome, 14, [
      0,
      0,
      Math.PI / 2,
    ])
    addCyl(inner, h * 0.062, h * 0.062, carL * 0.048, carL * 0.497, sillY + bodyH * 0.35, sz * carW, p.emissiveWarm, 12, [
      0,
      0,
      Math.PI / 2,
    ])
    // Rectangular classic rear taillights
    addBox(inner, carL * 0.032, bodyH * 0.12, carW * 0.24, -carL * 0.49, sillY + bodyH * 0.38, sz * carW, p.emissiveRed)
  }
  // Front & rear gleaming chrome bumpers
  addBox(inner, carL * 0.055, bodyH * 0.1, carW * 0.96, carL * 0.505, sillY + bodyH * 0.16, 0, p.metalChrome)
  addBox(inner, carL * 0.055, bodyH * 0.1, carW * 0.96, -carL * 0.505, sillY + bodyH * 0.18, 0, p.metalChrome)

  // Chrome side trim strips, dark wheel wells & round retro mirrors
  for (const sz of [-1, 1]) {
    addBox(inner, carL * 0.62, bodyH * 0.025, carW * 0.024, -carL * 0.04, sillY + bodyH * 0.44, sz * carW * 0.475, p.metalChrome)
    addCyl(inner, h * 0.042, h * 0.042, carL * 0.04, carL * 0.1, sillY + bodyH * 0.62, sz * carW * 0.495, p.metalChrome, 10, [
      0,
      0,
      Math.PI / 2,
    ])
    for (const sx of [-0.31, 0.31]) {
      addCyl(inner, wheelR * 1.12, wheelR * 1.12, tireW * 0.9, sx * carL, axleY, sz * (carW * 0.4), p.plasticDark, 18, [
        Math.PI / 2,
        0,
        0,
      ])
    }
  }

  // 4 chrome-rimmed deep-dish rally wheels
  for (const sz of [-1, 1]) {
    for (const sx of [-0.31, 0.31]) {
      addCarWheel(inner, wheelR, tireW, sx * carL, axleY, sz * (carW * 0.44), 'z', p, true)
    }
  }

  const root = new THREE.Group()
  if (!alongX) inner.rotation.y = Math.PI / 2
  root.add(inner)
  return normalizeAndGroundGroup(root, w, h, d)
}

const buildScooter: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const wheelR = Math.min(h * 0.14, w * 0.13)
  const deckY = wheelR * 1.15

  // Front & rear wheels + rear mudguard fender
  for (const sx of [-0.38, 0.36]) {
    addCyl(g, wheelR, wheelR, d * 0.12, sx * w, wheelR, 0, p.rubberBlack, 18, [Math.PI / 2, 0, 0])
    addCyl(g, wheelR * 0.56, wheelR * 0.56, d * 0.13, sx * w, wheelR, 0, p.metalBrushed, 12, [Math.PI / 2, 0, 0])
  }
  addBox(g, wheelR * 1.8, wheelR * 0.28, d * 0.16, -w * 0.38, wheelR * 2.05, 0, p.metalDark, [0, 0, 0.28])

  // Low footboard deck + rubber grip tape + red accent strip
  addBox(g, w * 0.62, h * 0.05, d * 0.34, -w * 0.04, deckY, 0, p.metalDark)
  addBox(g, w * 0.56, h * 0.015, d * 0.28, -w * 0.04, deckY + h * 0.03, 0, p.rubberBlack)
  addBox(g, w * 0.58, h * 0.02, d * 0.36, -w * 0.04, deckY, 0, p.paintRed)

  // Folding neck joint, angled front fork & tall steering column stem
  addBox(g, w * 0.14, h * 0.08, d * 0.14, w * 0.28, deckY + h * 0.08, 0, p.metalDark, [0, 0, 0.55])
  addCyl(g, d * 0.045, d * 0.055, h * 0.84, w * 0.29, h * 0.54, 0, p.metalDark, 12, [0, 0, 0.16])

  // T-bar handlebars spanning Z + rubber handgrips + brake lever + front LED headlight
  addCyl(g, d * 0.038, d * 0.038, d * 0.96, w * 0.22, h * 0.94, 0, p.metalBrushed, 12, [Math.PI / 2, 0, 0])
  for (const sz of [-1, 1]) {
    addCyl(g, d * 0.055, d * 0.055, d * 0.28, w * 0.22, h * 0.94, sz * d * 0.35, p.rubberBlack, 12, [
      Math.PI / 2,
      0,
      0,
    ])
  }
  addBox(g, w * 0.06, h * 0.05, d * 0.1, w * 0.27, h * 0.9, 0, p.emissiveWarm)
  addBox(g, w * 0.05, h * 0.035, d * 0.14, w * 0.22, h * 0.97, 0, p.screenGlow)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildSkate: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const wheelR = h * 0.28
  const deckY = h * 0.62

  // Maple plywood flat deck + upturned nose & tail kicktails + dark grip tape
  addBox(g, w * 0.62, h * 0.14, d * 0.94, 0, deckY, 0, p.woodLight)
  addBox(g, w * 0.6, h * 0.04, d * 0.9, 0, deckY + h * 0.08, 0, p.rubberBlack)
  // Graphic underside stripe
  addBox(g, w * 0.44, h * 0.02, d * 0.48, 0, deckY - h * 0.075, 0, p.paintRed)

  for (const sx of [-1, 1]) {
    // Angled nose/tail kicktail
    addBox(g, w * 0.22, h * 0.13, d * 0.88, sx * w * 0.39, deckY + h * 0.16, 0, p.woodLight, [0, 0, sx * 0.32])
    addBox(g, w * 0.2, h * 0.04, d * 0.84, sx * w * 0.39, deckY + h * 0.22, 0, p.rubberBlack, [0, 0, sx * 0.32])

    // Cast aluminum skateboard truck (baseplate + hanger axle)
    const tx = sx * w * 0.26
    addBox(g, w * 0.08, h * 0.12, d * 0.36, tx, deckY - h * 0.12, 0, p.metalBrushed)
    addCyl(g, h * 0.1, h * 0.1, d * 0.84, tx, wheelR, 0, p.metalBrushed, 10, [Math.PI / 2, 0, 0])

    // Pair of urethane skate wheels with chrome bearing hubs
    for (const sz of [-1, 1]) {
      addCyl(g, wheelR, wheelR, d * 0.18, tx, wheelR, sz * d * 0.4, p.paintYellow, 16, [Math.PI / 2, 0, 0])
      addCyl(g, wheelR * 0.42, wheelR * 0.42, d * 0.2, tx, wheelR, sz * d * 0.4, p.metalChrome, 10, [
        Math.PI / 2,
        0,
        0,
      ])
    }
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

// ---------------------------------------------------------------------------
// Gym & Sports (6)
// ---------------------------------------------------------------------------

const buildBarbell: SlugBuilderFn = (w, h, d, p) => {
  // Runs along Z (d = 1.72, w = 0.38, h = 0.38)
  const g = new THREE.Group()
  const plateR = Math.min(w, h) * 0.5
  const barY = plateR

  // Olympic knurled steel bar shaft + thicker rotating end sleeves
  addCyl(g, plateR * 0.085, plateR * 0.085, d * 0.72, 0, barY, 0, p.metalChrome, 14, [Math.PI / 2, 0, 0])
  for (const sz of [-1, 1]) {
    // Rotating sleeve + inner flange
    addCyl(g, plateR * 0.15, plateR * 0.15, d * 0.18, 0, barY, sz * d * 0.41, p.metalBrushed, 14, [
      Math.PI / 2,
      0,
      0,
    ])
    addCyl(g, plateR * 0.22, plateR * 0.22, d * 0.02, 0, barY, sz * d * 0.33, p.metalBrushed, 14, [
      Math.PI / 2,
      0,
      0,
    ])

    // 3 stacked Olympic bumper plates per end (20kg black + 15kg blue + 10kg red)
    const plates: ReadonlyArray<readonly [number, number, number, THREE.Material]> = [
      [0.36, 1.0, 0.036, p.rubberBlack],
      [0.405, 0.92, 0.03, p.paintBlue],
      [0.445, 0.8, 0.026, p.paintRed],
    ]
    for (const [zFrac, rScale, thickFrac, matPlate] of plates) {
      addCyl(g, plateR * rScale, plateR * rScale, d * thickFrac, 0, barY, sz * d * zFrac, matPlate, 24, [
        Math.PI / 2,
        0,
        0,
      ])
      addCyl(g, plateR * 0.28, plateR * 0.28, d * (thickFrac + 0.004), 0, barY, sz * d * zFrac, p.metalBrushed, 16, [
        Math.PI / 2,
        0,
        0,
      ])
    }

    // Spring lock collar
    addCyl(g, plateR * 0.2, plateR * 0.2, d * 0.025, 0, barY, sz * d * 0.475, p.metalChrome, 12, [
      Math.PI / 2,
      0,
      0,
    ])
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildBarbellStand: SlugBuilderFn = (w, h, d, p) => {
  // Power squat rack / barbell stand [1.34, 1.22, 1.72]: bar spans Z, depth along X
  const g = new THREE.Group()
  const tube = 0.065

  // Heavy H-frame matte steel base rails + rubber floor feet
  for (const sz of [-1, 1]) {
    const zPos = sz * d * 0.34
    addBox(g, w * 0.92, tube, tube, 0, tube * 0.5, zPos, p.metalDark)
    // Vertical rack columns
    addBox(g, tube, h * 0.9, tube, -w * 0.18, h * 0.45, zPos, p.metalDark)
    // Angled rear gusset brace
    addBox(g, w * 0.28, tube * 0.8, tube * 0.8, -w * 0.32, h * 0.18, zPos, p.metalDark, [0, 0, 0.72])
    // Safety spotter catch arm extending forward
    addBox(g, w * 0.48, tube * 0.85, tube * 0.9, w * 0.06, h * 0.52, zPos, p.metalDark)
    // Upper J-cup barbell cradle
    addBox(g, w * 0.14, tube * 0.9, tube * 1.1, -w * 0.12, h * 0.82, zPos, p.metalBrushed)
    // Side weight storage horn + stored bumper plates
    addCyl(g, 0.024, 0.024, w * 0.24, -w * 0.3, h * 0.34, zPos, p.metalChrome, 10, [0, 0, Math.PI / 2])
    addCyl(g, h * 0.16, h * 0.16, 0.045, -w * 0.28, h * 0.34, zPos, p.rubberBlack, 18, [0, 0, Math.PI / 2])
    addCyl(g, h * 0.13, h * 0.13, 0.04, -w * 0.34, h * 0.34, zPos, p.paintRed, 18, [0, 0, Math.PI / 2])
  }

  // Rear structural crossbars joining left & right uprights
  addBox(g, tube, tube, d * 0.68, -w * 0.4, tube * 0.5, 0, p.metalDark)
  addBox(g, tube, tube, d * 0.68, -w * 0.18, h * 0.34, 0, p.metalDark)
  addBox(g, tube, tube, d * 0.68, -w * 0.18, h * 0.74, 0, p.metalDark)

  // Racked Olympic barbell with bumper plates resting across top J-cups
  const barX = -w * 0.1
  const barY = h * 0.87
  addCyl(g, 0.02, 0.02, d * 0.98, barX, barY, 0, p.metalChrome, 14, [Math.PI / 2, 0, 0])
  for (const sz of [-1, 1]) {
    addCyl(g, h * 0.18, h * 0.18, 0.05, barX, barY, sz * d * 0.42, p.rubberBlack, 20, [Math.PI / 2, 0, 0])
    addCyl(g, h * 0.15, h * 0.15, 0.045, barX, barY, sz * d * 0.46, p.paintBlue, 20, [Math.PI / 2, 0, 0])
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildThreadmill: SlugBuilderFn = (w, h, d, p) => {
  // Oriented along X (w = 2.1 length, d = 0.9 width, front motor/console at +X)
  const g = new THREE.Group()
  const deckH = h * 0.11

  // Running deck frame, dark textured running belt & brushed aluminum side foot rails
  addBox(g, w * 0.94, deckH, d * 0.92, -w * 0.02, deckH * 0.5, 0, p.metalDark)
  addBox(g, w * 0.72, deckH * 0.25, d * 0.66, -w * 0.11, deckH + deckH * 0.05, 0, p.rubberBlack)
  for (const sz of [-1, 1]) {
    addBox(g, w * 0.74, deckH * 0.3, d * 0.11, -w * 0.11, deckH + deckH * 0.08, sz * d * 0.4, p.metalBrushed)
  }

  // Front motor hood cowling with red sport accent trim
  addBox(g, w * 0.22, h * 0.16, d * 0.9, w * 0.36, deckH + h * 0.06, 0, p.plasticDark)
  addBox(g, w * 0.23, h * 0.025, d * 0.92, w * 0.36, deckH + h * 0.12, 0, p.paintRed)

  // Twin angled upright console masts & ergonomic side handrails
  for (const sz of [-1, 1]) {
    addBox(g, w * 0.07, h * 0.84, d * 0.08, w * 0.36, h * 0.52, sz * d * 0.42, p.metalDark, [0, 0, 0.16])
    // Side handrails with foam grips
    addCyl(g, d * 0.032, d * 0.032, w * 0.32, w * 0.16, h * 0.72, sz * d * 0.42, p.rubberBlack, 10, [
      0,
      0,
      Math.PI / 2 - 0.12,
    ])
  }

  // Angled cockpit console head, glowing telemetry display, cup holders & red safety key
  const conX = w * 0.27
  const conY = h * 0.88
  addBox(g, w * 0.22, h * 0.16, d * 0.92, conX, conY, 0, p.plasticDark, [0, 0, 0.48])
  addBox(g, w * 0.04, h * 0.16, d * 0.52, conX - w * 0.05, conY + h * 0.06, 0, p.screenGlow, [0, 0, 0.48])
  // Red magnetic emergency stop clip & cross grip bar
  addBox(g, w * 0.035, h * 0.035, d * 0.07, conX - w * 0.08, conY - h * 0.04, 0, p.paintRed)
  addCyl(g, d * 0.025, d * 0.025, d * 0.62, conX - w * 0.11, conY - h * 0.06, 0, p.metalChrome, 10, [
    Math.PI / 2,
    0,
    0,
  ])

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildExerciseBike: SlugBuilderFn = (w, h, d, p) => {
  // Oriented along Z (d = 1.12 length, w = 0.58 width, flywheel at +Z)
  const g = new THREE.Group()

  // Front & rear horizontal floor stabilizer bars with rubber leveling feet
  for (const sz of [-0.42, 0.42]) {
    addBox(g, w * 0.92, h * 0.05, d * 0.08, 0, h * 0.035, sz * d, p.metalDark)
    for (const sx of [-1, 1]) {
      addCyl(g, w * 0.06, w * 0.07, h * 0.03, sx * w * 0.44, h * 0.015, sz * d, p.rubberBlack, 10)
    }
  }

  // Diagonal steel spin-bike main frame & bottom bracket shell
  addBox(g, w * 0.14, h * 0.08, d * 0.84, 0, h * 0.09, 0, p.metalDark)
  addBox(g, w * 0.14, h * 0.46, d * 0.1, 0, h * 0.34, -d * 0.2, p.metalDark, [0.34, 0, 0])
  addBox(g, w * 0.14, h * 0.5, d * 0.1, 0, h * 0.36, d * 0.22, p.metalDark, [-0.36, 0, 0])
  addBox(g, w * 0.16, h * 0.08, d * 0.46, 0, h * 0.48, 0.01, p.paintRed, [-0.15, 0, 0])

  // Heavy weighted front flywheel + tension knob
  const flyR = Math.min(h * 0.21, d * 0.22)
  addCyl(g, flyR, flyR, w * 0.11, 0, h * 0.34, d * 0.34, p.metalBrushed, 24, [0, 0, Math.PI / 2])
  addCyl(g, flyR * 0.65, flyR * 0.65, w * 0.125, 0, h * 0.34, d * 0.34, p.metalDark, 18, [0, 0, Math.PI / 2])
  addCyl(g, w * 0.05, w * 0.04, h * 0.07, 0, h * 0.58, d * 0.22, p.paintRed, 10)

  // Pedals & crank arms
  for (const sx of [-1, 1]) {
    addBox(g, w * 0.04, h * 0.16, d * 0.04, sx * w * 0.16, h * 0.26 + sx * h * 0.06, -d * 0.04, p.metalBrushed)
    addBox(g, w * 0.16, h * 0.03, d * 0.12, sx * w * 0.26, h * 0.26 + sx * h * 0.12, -d * 0.04, p.plasticDark)
  }

  // Chrome seat post + sculpted cycling saddle
  addCyl(g, w * 0.035, w * 0.035, h * 0.34, 0, h * 0.66, -d * 0.28, p.metalChrome, 10, [0.22, 0, 0])
  addSphere(g, w * 0.18, 0, h * 0.84, -d * 0.31, p.leatherDark, [0.75, 0.35, 1.35], 12)

  // Front handlebar post, bullhorn aero bars, water bottle & mini telemetry LCD
  addCyl(g, w * 0.038, w * 0.038, h * 0.38, 0, h * 0.72, d * 0.28, p.metalChrome, 10, [-0.24, 0, 0])
  addCyl(g, w * 0.032, w * 0.032, w * 0.9, 0, h * 0.92, d * 0.34, p.rubberBlack, 10, [0, 0, Math.PI / 2])
  for (const sx of [-1, 1]) {
    addCyl(g, w * 0.032, w * 0.032, d * 0.24, sx * w * 0.42, h * 0.94, d * 0.25, p.rubberBlack, 10, [
      Math.PI / 2 - 0.18,
      0,
      0,
    ])
  }
  addBox(g, w * 0.28, h * 0.1, d * 0.05, 0, h * 0.96, d * 0.34, p.screenGlow, [-0.55, 0, 0])
  addCyl(g, w * 0.075, w * 0.07, h * 0.18, 0, h * 0.52, d * 0.02, p.paintBlue, 12)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildBasketHoop: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Weighted ballast base + front roller wheels
  addBox(g, w * 0.88, h * 0.08, d * 0.88, 0, h * 0.04, -d * 0.04, p.plasticDark)
  for (const sx of [-1, 1]) {
    addCyl(g, h * 0.025, h * 0.025, w * 0.08, sx * w * 0.38, h * 0.025, d * 0.38, p.rubberBlack, 10, [
      0,
      0,
      Math.PI / 2,
    ])
  }

  // Telescoping steel vertical support mast + diagonal brace struts
  addCyl(g, w * 0.07, w * 0.085, h * 0.84, 0, h * 0.48, -d * 0.26, p.metalDark, 14)
  for (const sx of [-1, 1]) {
    addCyl(g, w * 0.022, w * 0.022, h * 0.28, sx * w * 0.18, h * 0.18, -d * 0.04, p.metalBrushed, 8, [
      -0.65,
      0,
      sx * 0.3,
    ])
  }
  // Upper backboard offset arm
  addBox(g, w * 0.14, h * 0.04, d * 0.34, 0, h * 0.82, -d * 0.09, p.metalDark)

  // Clear polycarbonate backboard with outer white border & shooter's square
  const bbY = h * 0.86
  const bbZ = d * 0.06
  const bbW = w * 0.98
  const bbH = h * 0.26
  addBox(g, bbW, bbH, d * 0.04, 0, bbY, bbZ, p.glass)
  // Perimeter frame bars
  const bf = 0.022
  addBox(g, bbW, bf, d * 0.055, 0, bbY + bbH * 0.5, bbZ, p.metalDark)
  addBox(g, bbW, bf, d * 0.055, 0, bbY - bbH * 0.5, bbZ, p.metalDark)
  addBox(g, bf, bbH, d * 0.055, -bbW * 0.5, bbY, bbZ, p.metalDark)
  addBox(g, bf, bbH, d * 0.055, bbW * 0.5, bbY, bbZ, p.metalDark)
  // Inner painted shooter's rectangle
  addBox(g, bbW * 0.38, bf * 0.7, d * 0.05, 0, bbY + bbH * 0.1, bbZ + 0.004, p.paintWhite)
  addBox(g, bbW * 0.38, bf * 0.7, d * 0.05, 0, bbY - bbH * 0.22, bbZ + 0.004, p.paintWhite)
  addBox(g, bf * 0.7, bbH * 0.32, d * 0.05, -bbW * 0.19, bbY - bbH * 0.06, bbZ + 0.004, p.paintWhite)
  addBox(g, bf * 0.7, bbH * 0.32, d * 0.05, bbW * 0.19, bbY - bbH * 0.06, bbZ + 0.004, p.paintWhite)

  // Bright orange-red steel rim torus + hanging tapered white net cords
  const rimR = Math.min(w * 0.26, d * 0.28)
  const rimY = bbY - bbH * 0.22
  const rimZ = bbZ + rimR + d * 0.05
  addBox(g, rimR * 0.45, h * 0.03, d * 0.08, 0, rimY, bbZ + d * 0.04, p.paintRed)
  addTorus(g, rimR, 0.014, 0, rimY, rimZ, p.paintRed, [Math.PI / 2, 0, 0])

  const netH = h * 0.14
  addTorus(g, rimR * 0.64, 0.008, 0, rimY - netH, rimZ, p.ceramicWhite, [Math.PI / 2, 0, 0])
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    const mx = Math.cos(a) * rimR * 0.82
    const mz = rimZ + Math.sin(a) * rimR * 0.82
    addCyl(g, 0.006, 0.006, netH * 1.05, mx, rimY - netH * 0.5, mz, p.ceramicWhite, 6, [
      Math.sin(a) * 0.26,
      0,
      -Math.cos(a) * 0.26,
    ])
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildBall: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const r = Math.min(w, h, d) * 0.5

  // Classic basketball pebble-leather sphere with crisp dark channel seam ribs
  addSphere(g, r * 0.985, 0, r, 0, p.terracotta, undefined, 20)
  // Equatorial & meridian recessed seam tori
  const seamTube = r * 0.032
  addTorus(g, r * 0.985, seamTube, 0, r, 0, p.rubberBlack, [Math.PI / 2, 0, 0])
  addTorus(g, r * 0.985, seamTube, 0, r, 0, p.rubberBlack, [0, 0, 0])
  addTorus(g, r * 0.985, seamTube, 0, r, 0, p.rubberBlack, [0, Math.PI / 2, 0])
  // Side curved grip channel ribs
  addTorus(g, r * 0.72, seamTube * 0.85, r * 0.66, r, 0, p.rubberBlack, [0, Math.PI / 2, 0])
  addTorus(g, r * 0.72, seamTube * 0.85, -r * 0.66, r, 0, p.rubberBlack, [0, Math.PI / 2, 0])

  return normalizeAndGroundGroup(g, w, h, d)
}

// ---------------------------------------------------------------------------
// Music, Games & Small Props (6)
// ---------------------------------------------------------------------------

const buildPiano: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const cabD = d * 0.56
  const cabZ = -d * 0.22

  // Main upright polished wood cabinet + beveled top lid + brass hinge trim
  addBox(g, w * 0.96, h * 0.95, cabD, 0, h * 0.475, cabZ, p.woodDark)
  addBox(g, w, h * 0.045, cabD * 1.06, 0, h * 0.975, cabZ, p.woodDark)
  addBox(g, w * 0.92, h * 0.015, d * 0.03, 0, h * 0.955, cabZ + cabD * 0.5, p.metalCopper)

  // Decorative recessed upper front panel & tilting sheet-music desk with open score
  addBox(g, w * 0.86, h * 0.34, d * 0.04, 0, h * 0.74, cabZ + cabD * 0.51, p.woodWarm)
  addBox(g, w * 0.44, h * 0.03, d * 0.08, 0, h * 0.62, cabZ + cabD * 0.56, p.woodDark)
  addBox(g, w * 0.36, h * 0.22, d * 0.02, 0, h * 0.74, cabZ + cabD * 0.57, p.ceramicWhite, [-0.15, 0, 0])

  // Extending keybed shelf + front cheek blocks + console support legs & toe blocks
  const keyY = h * 0.52
  const keyBedD = d * 0.46
  const keyBedZ = d * 0.24
  addBox(g, w * 0.96, h * 0.08, keyBedD, 0, keyY - h * 0.04, keyBedZ, p.woodDark)
  for (const sx of [-1, 1]) {
    addBox(g, w * 0.065, h * 0.1, keyBedD * 0.95, sx * w * 0.45, keyY + h * 0.02, keyBedZ, p.woodDark)
    // Console leg + lower toe block
    addBox(g, w * 0.065, h * 0.48, d * 0.1, sx * w * 0.44, h * 0.24, d * 0.36, p.woodDark)
    addBox(g, w * 0.09, h * 0.06, d * 0.48, sx * w * 0.44, h * 0.03, d * 0.22, p.woodDark)
  }

  // Crisp 28 white natural keys + grouped 2+3 raised black sharp/flat keys
  const whiteKeys = 28
  const keySpanW = w * 0.82
  const kw = keySpanW / whiteKeys
  for (let i = 0; i < whiteKeys; i++) {
    const kx = -keySpanW * 0.5 + (i + 0.5) * kw
    addBox(g, kw * 0.88, h * 0.035, keyBedD * 0.72, kx, keyY + h * 0.015, keyBedZ + d * 0.02, p.ceramicWhite)
    const noteInOctave = i % 7
    if (i < whiteKeys - 1 && noteInOctave !== 2 && noteInOctave !== 6) {
      addBox(
        g,
        kw * 0.58,
        h * 0.04,
        keyBedD * 0.45,
        kx + kw * 0.5,
        keyY + h * 0.034,
        keyBedZ - d * 0.04,
        p.plasticDark,
      )
    }
  }

  // 3 brass foot pedals in recessed bottom pedal box
  addBox(g, w * 0.32, h * 0.09, d * 0.06, 0, h * 0.06, cabZ + cabD * 0.51, p.plasticDark)
  for (const sx of [-0.08, 0, 0.08]) {
    addBox(g, w * 0.028, h * 0.02, d * 0.14, sx * w, h * 0.055, cabZ + cabD * 0.58, p.metalCopper, [0.15, 0, 0])
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildGuitar: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const bodyD = d * 0.85

  // Classic acoustic figure-8 soundbox: lower bout + waist + upper bout
  const lowerR = w * 0.48
  const upperR = w * 0.35
  const lowerY = h * 0.2
  const upperY = h * 0.39
  // Back & sides (mahogany) + warm spruce soundboard face
  addCyl(g, lowerR, lowerR, bodyD, 0, lowerY, 0, p.woodDark, 24, [Math.PI / 2, 0, 0])
  addCyl(g, upperR, upperR, bodyD, 0, upperY, 0, p.woodDark, 22, [Math.PI / 2, 0, 0])
  addBox(g, w * 0.54, h * 0.16, bodyD, 0, h * 0.3, 0, p.woodDark)
  addCyl(g, lowerR * 0.96, lowerR * 0.96, bodyD * 0.14, 0, lowerY, bodyD * 0.46, p.woodLight, 24, [
    Math.PI / 2,
    0,
    0,
  ])
  addCyl(g, upperR * 0.96, upperR * 0.96, bodyD * 0.14, 0, upperY, bodyD * 0.46, p.woodLight, 22, [
    Math.PI / 2,
    0,
    0,
  ])

  const topZ = bodyD * 0.54
  // Recessed dark soundhole + decorative rosette ring
  addCyl(g, w * 0.15, w * 0.15, bodyD * 0.08, 0, h * 0.34, topZ, p.plasticDark, 20, [Math.PI / 2, 0, 0])
  addTorus(g, w * 0.17, w * 0.018, 0, h * 0.34, topZ + 0.002, p.woodWarm, [0, 0, 0])

  // Teardrop pickguard + rosewood bridge with white saddle
  addSphere(g, w * 0.11, w * 0.16, h * 0.25, topZ + 0.003, p.leatherDark, [0.8, 1.3, 0.12], 12)
  addBox(g, w * 0.32, h * 0.032, bodyD * 0.14, 0, h * 0.16, topZ + 0.006, p.woodDark)
  addBox(g, w * 0.24, h * 0.01, bodyD * 0.18, 0, h * 0.165, topZ + 0.01, p.ceramicWhite)

  // Slender tapered neck + dark rosewood fretboard + metal frets
  const neckW = w * 0.16
  addBox(g, neckW, h * 0.42, bodyD * 0.38, 0, h * 0.67, bodyD * 0.24, p.woodWarm)
  addBox(g, neckW * 1.04, h * 0.46, bodyD * 0.12, 0, h * 0.65, bodyD * 0.46, p.woodDark)
  for (let i = 0; i < 10; i++) {
    addBox(g, neckW * 1.05, 0.004, bodyD * 0.14, 0, h * (0.48 + i * 0.036), bodyD * 0.49, p.metalChrome)
  }

  // Headstock + 6 chrome tuning pegs
  addBox(g, neckW * 1.38, h * 0.14, bodyD * 0.22, 0, h * 0.93, bodyD * 0.34, p.woodDark, [-0.14, 0, 0])
  for (let i = 0; i < 3; i++) {
    const py = h * (0.89 + i * 0.04)
    for (const sx of [-1, 1]) {
      addCyl(g, 0.01, 0.01, w * 0.09, sx * neckW * 0.88, py, bodyD * 0.32, p.metalChrome, 8, [0, 0, Math.PI / 2])
    }
  }

  // 6 steel strings spanning bridge to nut
  for (let i = 0; i < 6; i++) {
    const sx = (-0.5 + i / 5) * neckW * 0.72
    addCyl(g, 0.0022, 0.0022, h * 0.7, sx, h * 0.51, topZ + 0.014, p.metalBrushed, 6)
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildPoolTable: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const apronH = h * 0.22
  const tableTopY = h * 0.88
  const legH = tableTopY - apronH

  // 4 sturdy tapered mahogany legs with brass leveler feet
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const lx = sx * w * 0.39
      const lz = sz * d * 0.4
      addCyl(g, w * 0.07, w * 0.052, legH, lx, legH * 0.5, lz, p.woodDark, 14)
      addCyl(g, w * 0.056, w * 0.062, h * 0.05, lx, h * 0.025, lz, p.metalCopper, 12)
    }
  }

  // Heavy boxed apron cabinet (kept strictly below felt bed to avoid coplanar Z-fighting)
  addBox(g, w * 0.92, apronH, d * 0.94, 0, tableTopY - apronH * 0.5 - 0.012, 0, p.woodDark)

  // Tournament green baize felt playfield (cleanly proud above slate/apron)
  const railW = w * 0.085
  const railH = h * 0.075
  const feltY = tableTopY + h * 0.018
  addBox(g, w - railW * 1.4, h * 0.032, d - railW * 1.4, 0, feltY, 0, p.feltGreen)

  // 4 beveled mahogany outer cushion rails + green inner cushions + diamond sights
  const railY = tableTopY + railH * 0.5 + 0.008
  // Left & right long rails
  for (const sx of [-1, 1]) {
    addBox(g, railW, railH, d, sx * (w * 0.5 - railW * 0.5), railY, 0, p.woodWarm)
    addBox(g, railW * 0.32, railH * 0.65, d * 0.84, sx * (w * 0.5 - railW * 1.05), railY, 0, p.feltGreen)
    for (const sz of [-0.32, -0.16, 0.16, 0.32]) {
      addBox(g, 0.022, 0.01, 0.022, sx * (w * 0.5 - railW * 0.45), railY + railH * 0.52, sz * d, p.ceramicWhite, [
        0,
        Math.PI / 4,
        0,
      ])
    }
  }
  // Head & foot short rails
  for (const sz of [-1, 1]) {
    addBox(g, w, railH, railW, 0, railY, sz * (d * 0.5 - railW * 0.5), p.woodWarm)
    addBox(g, w * 0.8, railH * 0.65, railW * 0.32, 0, railY, sz * (d * 0.5 - railW * 1.05), p.feltGreen)
  }

  // 6 drop pockets (4 corners + 2 side pockets) with brass corner castings
  const pocketR = railW * 0.52
  const pockets: ReadonlyArray<readonly [number, number]> = [
    [-w * 0.5 + railW * 0.72, -d * 0.5 + railW * 0.72],
    [w * 0.5 - railW * 0.72, -d * 0.5 + railW * 0.72],
    [-w * 0.5 + railW * 0.72, d * 0.5 - railW * 0.72],
    [w * 0.5 - railW * 0.72, d * 0.5 - railW * 0.72],
    [-w * 0.5 + railW * 0.6, 0],
    [w * 0.5 - railW * 0.6, 0],
  ]
  for (const [px, pz] of pockets) {
    addCyl(g, pocketR, pocketR, railH * 1.08, px, railY, pz, p.rubberBlack, 14)
    addTorus(g, pocketR * 1.04, 0.012, px, railY + railH * 0.52, pz, p.metalCopper, [Math.PI / 2, 0, 0])
  }

  // Racked billiard balls at foot spot + white cue ball at break spot
  const ballR = Math.min(w * 0.022, 0.032)
  const ballY = feltY + h * 0.015 + ballR
  const ballMats = [p.paintYellow, p.paintBlue, p.paintRed, p.plasticDark, p.paintRed, p.paintYellow, p.paintBlue]
  let idx = 0
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col <= row; col++) {
      const bx = (col - row * 0.5) * ballR * 2.12
      const bz = -d * 0.22 - row * ballR * 1.85
      const bm = row === 2 && col === 1 ? p.plasticDark : (ballMats[idx % ballMats.length] ?? p.paintRed)
      addSphere(g, ballR, bx, ballY, bz, bm, undefined, 10)
      idx++
    }
  }
  // White cue ball
  addSphere(g, ballR, 0, ballY, d * 0.24, p.ceramicWhite, undefined, 10)

  // 2 tapered maple pool cues resting neatly along the side rail
  for (const [offsetX, rotY] of [
    [w * 0.45, 0.02],
    [-w * 0.45, -0.02],
  ] as const) {
    addCyl(g, 0.016, 0.008, d * 0.56, offsetX, railY + railH * 0.66, 0, p.woodLight, 10, [Math.PI / 2, rotY, 0])
    addCyl(g, 0.017, 0.015, d * 0.22, offsetX, railY + railH * 0.66, -d * 0.17, p.woodDark, 10, [
      Math.PI / 2,
      rotY,
      0,
    ])
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildBooks: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // 4 standing hardcover books on the left with covers, spines & recessed cream pages
  const standingSpecs: ReadonlyArray<readonly [number, number, number, THREE.Material]> = [
    [-0.36, 0.15, 0.96, p.paintBlue],
    [-0.2, 0.13, 0.88, p.paintRed],
    [-0.06, 0.14, 0.92, p.woodDark],
    [0.09, 0.12, 0.82, p.fabricAccent],
  ]
  for (const [xFrac, thickFrac, hFrac, coverMat] of standingSpecs) {
    const bw = w * thickFrac
    const bh = h * hFrac
    const bd = d * (0.82 + (hFrac - 0.8) * 0.6)
    const bx = xFrac * w
    // Outer cover & spine
    addBox(g, bw, bh, bd, bx, bh * 0.5, 0, coverMat)
    // Cream paper page block peeking from top and front edge
    addBox(g, bw * 0.72, bh * 0.94, bd * 0.92, bx, bh * 0.5, -bd * 0.05, p.ceramicWhite)
    // Gold/copper spine band accent
    addBox(g, bw * 1.03, bh * 0.06, d * 0.04, bx, bh * 0.78, bd * 0.49, p.metalCopper)
  }

  // 2 books stacked horizontally on the right for organic curated composition
  addBox(g, w * 0.34, h * 0.18, d * 0.88, w * 0.33, h * 0.09, 0, p.paintYellow)
  addBox(g, w * 0.31, h * 0.13, d * 0.84, w * 0.33, h * 0.09, 0, p.ceramicWhite)
  addBox(g, w * 0.3, h * 0.15, d * 0.8, w * 0.32, h * 0.255, 0.01, p.woodWarm, [0, 0.12, 0])
  addBox(g, w * 0.27, h * 0.11, d * 0.76, w * 0.32, h * 0.255, 0.01, p.ceramicWhite, [0, 0.12, 0])

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildToy: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Classic painted wooden articulated nursery robot toy figure on plinth
  addBox(g, w * 0.74, h * 0.06, d * 0.74, 0, h * 0.03, 0, p.woodLight)

  // Feet & articulated wooden legs
  for (const sx of [-1, 1]) {
    addBox(g, w * 0.24, h * 0.08, d * 0.38, sx * w * 0.19, h * 0.1, d * 0.06, p.paintRed)
    addCyl(g, w * 0.09, w * 0.09, h * 0.24, sx * w * 0.19, h * 0.26, 0, p.woodLight, 12)
  }

  // Rounded painted blue wooden torso + colorful front control dials
  addRoundedRectExtrude(g, w * 0.56, d * 0.46, h * 0.3, w * 0.08, 0, h * 0.52, 0, p.paintBlue)
  addBox(g, w * 0.38, h * 0.16, d * 0.06, 0, h * 0.54, d * 0.24, p.ceramicWhite)
  addCyl(g, w * 0.055, w * 0.055, d * 0.05, -w * 0.1, h * 0.55, d * 0.27, p.paintRed, 10, [Math.PI / 2, 0, 0])
  addCyl(g, w * 0.055, w * 0.055, d * 0.05, w * 0.1, h * 0.55, d * 0.27, p.paintYellow, 10, [Math.PI / 2, 0, 0])

  // Articulated wooden arms & claw/sphere hands
  for (const sx of [-1, 1]) {
    addSphere(g, w * 0.085, sx * w * 0.34, h * 0.62, 0, p.paintYellow, undefined, 10)
    addCyl(g, w * 0.068, w * 0.068, h * 0.26, sx * w * 0.39, h * 0.49, d * 0.04, p.woodLight, 10, [
      -0.24,
      0,
      sx * 0.18,
    ])
    addSphere(g, w * 0.075, sx * w * 0.42, h * 0.36, d * 0.08, p.paintRed, undefined, 10)
  }

  // Neck peg + boxy smiling yellow head + eyes + brass antenna
  addCyl(g, w * 0.08, w * 0.09, h * 0.06, 0, h * 0.7, 0, p.woodWarm, 10)
  addRoundedRectExtrude(g, w * 0.42, d * 0.4, h * 0.2, w * 0.06, 0, h * 0.82, 0, p.paintYellow)
  for (const sx of [-1, 1]) {
    addSphere(g, w * 0.045, sx * w * 0.1, h * 0.84, d * 0.2, p.plasticDark, undefined, 10)
    addCyl(g, w * 0.055, w * 0.055, w * 0.06, sx * w * 0.24, h * 0.82, 0, p.paintRed, 10, [0, 0, Math.PI / 2])
  }
  addBox(g, w * 0.16, h * 0.025, d * 0.04, 0, h * 0.77, d * 0.2, p.plasticDark)
  addCyl(g, w * 0.018, w * 0.018, h * 0.08, 0, h * 0.94, 0, p.metalCopper, 8)
  addSphere(g, w * 0.045, 0, h * 0.98, 0, p.paintRed, undefined, 10)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildCarToy: SlugBuilderFn = (w, h, d, p) => {
  // Classic chunky retro wooden/painted kids' racer toy car oriented along Z [0.31, 0.38, 0.6]
  const g = new THREE.Group()
  const wheelR = Math.min(h * 0.26, d * 0.18)
  const tireW = w * 0.18

  // Lower warm wood chassis base
  addBox(g, w * 0.64, h * 0.14, d * 0.86, 0, wheelR + h * 0.04, 0, p.woodWarm)

  // Sculpted vintage red racer body with cream racing stripe & tapered nose
  addRoundedRectExtrude(g, w * 0.7, d * 0.78, h * 0.3, w * 0.12, 0, wheelR + h * 0.22, -d * 0.02, p.paintRed)
  addBox(g, w * 0.56, h * 0.22, d * 0.24, 0, wheelR + h * 0.2, d * 0.35, p.paintRed)
  addBox(g, w * 0.18, h * 0.03, d * 0.86, 0, wheelR + h * 0.38, 0.02, p.ceramicWhite)

  // Rounded retro tail headrest fairing + open cockpit seat + angled steering wheel
  addSphere(g, w * 0.24, 0, wheelR + h * 0.44, -d * 0.22, p.paintRed, [0.9, 0.85, 1.3], 12)
  addBox(g, w * 0.46, h * 0.14, d * 0.26, 0, wheelR + h * 0.36, -d * 0.04, p.leatherDark)
  addCyl(g, w * 0.022, w * 0.022, h * 0.24, 0, wheelR + h * 0.48, d * 0.14, p.metalChrome, 8, [-0.55, 0, 0])
  addTorus(g, w * 0.2, w * 0.032, 0, wheelR + h * 0.56, d * 0.08, p.plasticDark, [0.95, 0, 0])

  // Vintage metallic radiator grille + twin round headlights
  addBox(g, w * 0.44, h * 0.2, d * 0.04, 0, wheelR + h * 0.18, d * 0.47, p.metalBrushed)
  for (const sx of [-1, 1]) {
    addCyl(g, w * 0.09, w * 0.09, d * 0.08, sx * w * 0.26, wheelR + h * 0.26, d * 0.42, p.metalChrome, 12, [
      Math.PI / 2,
      0,
      0,
    ])
    addSphere(g, w * 0.075, sx * w * 0.26, wheelR + h * 0.26, d * 0.46, p.emissiveWarm, [1, 1, 0.4], 10)
  }

  // 4 chunky protruding wooden-hub toy wheels
  for (const sx of [-1, 1]) {
    for (const sz of [-0.3, 0.3]) {
      const wx = sx * w * 0.41
      const wz = sz * d
      addCyl(g, wheelR, wheelR, tireW, wx, wheelR, wz, p.rubberBlack, 18, [0, 0, Math.PI / 2])
      addCyl(g, wheelR * 0.65, wheelR * 0.65, tireW * 1.06, wx, wheelR, wz, p.woodLight, 14, [0, 0, Math.PI / 2])
      addCyl(g, wheelR * 0.26, wheelR * 0.26, tireW * 1.12, wx, wheelR, wz, p.metalChrome, 10, [0, 0, Math.PI / 2])
    }
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

export const PROPS_VEHICLES_BUILDERS: Record<string, SlugBuilderFn> = {
  // Vehicles & Mobility (4)
  tesla: buildTesla,
  '1967-chevrolet-camaro-moa24wsf': buildCamaro1967,
  scooter: buildScooter,
  skate: buildSkate,

  // Gym & Sports (6)
  barbell: buildBarbell,
  'barbell-stand': buildBarbellStand,
  threadmill: buildThreadmill,
  'exercise-bike': buildExerciseBike,
  'basket-hoop': buildBasketHoop,
  ball: buildBall,

  // Music, Games & Small Props (6)
  piano: buildPiano,
  guitar: buildGuitar,
  'pool-table': buildPoolTable,
  books: buildBooks,
  toy: buildToy,
  'car-toy': buildCarToy,
}
