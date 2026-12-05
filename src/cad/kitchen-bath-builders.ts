/**
 * Clean-room MIT parametric 3D CAD builders for Kitchen & Bathroom fixtures,
 * cabinetry, appliances, tableware, and plumbing hardware.
 *
 * Strictly React-free, editor-free, and node:*-free.
 * Every builder uses only materials from the per-call MaterialPalette `p`.
 */

import * as THREE from 'three'
import {
  addBox,
  addCyl,
  addFourLegs,
  addRoundedRectExtrude,
  addSphere,
  addTorus,
  type MaterialPalette,
  type SlugBuilderFn,
} from './primitives'

// ---------------------------------------------------------------------------
// Internal architectural fixture helpers (zero global cached materials)
// ---------------------------------------------------------------------------

function addGooseneckFaucet(
  g: THREE.Group,
  x: number,
  deckY: number,
  z: number,
  height: number,
  reach: number,
  mat: THREE.Material,
): void {
  // Deck rosette base + vertical riser
  addCyl(g, 0.024, 0.028, 0.018, x, deckY + 0.009, z, mat, 12)
  const riserH = height * 0.72
  addCyl(g, 0.011, 0.013, riserH, x, deckY + riserH / 2 + 0.01, z, mat, 10)
  // Top arch elbow + forward spout + aerator nozzle
  addTorus(g, reach * 0.5, 0.01, x, deckY + riserH + 0.008, z + reach * 0.5, mat, [0, Math.PI / 2, 0])
  addCyl(g, 0.011, 0.012, height * 0.22, x, deckY + riserH - height * 0.06, z + reach, mat, 10)
  // Single-lever side mixer handle
  addCyl(g, 0.008, 0.008, 0.065, x + 0.032, deckY + 0.055, z + 0.01, mat, 8, [0.3, 0, -Math.PI / 2.2])
}

function addRecessedBasin(
  g: THREE.Group,
  x: number,
  counterTopY: number,
  z: number,
  bw: number,
  bd: number,
  rimMat: THREE.Material,
  drainMat: THREE.Material,
  darkInterior: THREE.Material,
): void {
  const rimT = 0.024
  const rimH = 0.022
  // Perimeter lip framing the basin recess (cleanly proud above countertop)
  addBox(g, bw, rimH, rimT, x, counterTopY + rimH / 2 + 0.002, z - bd / 2 + rimT / 2, rimMat)
  addBox(g, bw, rimH, rimT, x, counterTopY + rimH / 2 + 0.002, z + bd / 2 - rimT / 2, rimMat)
  addBox(g, rimT, rimH, bd - rimT * 2, x - bw / 2 + rimT / 2, counterTopY + rimH / 2 + 0.002, z, rimMat)
  addBox(g, rimT, rimH, bd - rimT * 2, x + bw / 2 - rimT / 2, counterTopY + rimH / 2 + 0.002, z, rimMat)
  // Recessed dark bowl floor + metallic drain strainer (proud of counter deck, zero Z-fighting)
  addBox(g, bw - rimT * 2.1, 0.01, bd - rimT * 2.1, x, counterTopY + 0.008, z, darkInterior)
  addCyl(g, 0.026, 0.026, 0.008, x, counterTopY + 0.016, z - bd * 0.06, drainMat, 12)
}

/** Build a true hollow rounded-rectangle shell using Shape + Shape.holes (zero sealed-top triangulation). */
function addHollowRoundedWall(
  g: THREE.Group,
  outerW: number,
  outerD: number,
  wallH: number,
  wallT: number,
  outerR: number,
  x: number,
  bottomY: number,
  z: number,
  mat: THREE.Material,
): THREE.Mesh {
  const mkRoundedPts = (rw: number, rd: number, r: number): THREE.Shape => {
    const cr = Math.min(r, rw * 0.46, rd * 0.46)
    const hw = rw / 2
    const hd = rd / 2
    const s = new THREE.Shape()
    s.moveTo(-hw + cr, -hd)
    s.lineTo(hw - cr, -hd)
    s.quadraticCurveTo(hw, -hd, hw, -hd + cr)
    s.lineTo(hw, hd - cr)
    s.quadraticCurveTo(hw, hd, hw - cr, hd)
    s.lineTo(-hw + cr, hd)
    s.quadraticCurveTo(-hw, hd, -hw, hd - cr)
    s.lineTo(-hw, -hd + cr)
    s.quadraticCurveTo(-hw, -hd, -hw + cr, -hd)
    return s
  }

  const shape = mkRoundedPts(outerW, outerD, outerR)
  const effWallT = Math.min(wallT, outerW * 0.28, outerD * 0.28)
  const bevelSz = Math.min(0.012, effWallT * 0.15)
  const bevelTh = Math.min(0.016, wallH * 0.04)
  const iw = Math.max(1e-3, outerW - effWallT * 2)
  const id = Math.max(1e-3, outerD - effWallT * 2)
  const ir = Math.max(1e-4, Math.min(outerR - effWallT * 0.8, iw * 0.45, id * 0.45))
  const hole = new THREE.Path(mkRoundedPts(iw, id, ir).getPoints(24).reverse())
  shape.holes.push(hole)

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: wallH,
    bevelEnabled: bevelSz > 1e-4 && bevelTh > 1e-4,
    bevelThickness: bevelTh,
    bevelSize: bevelSz,
    bevelSegments: 2,
    curveSegments: 16,
  })
  // ExtrudeGeometry extrudes along +Z; rotate -PI/2 around X so extrusion rises along +Y
  geom.rotateX(-Math.PI / 2)
  const mesh = new THREE.Mesh(geom, mat)
  mesh.position.set(x, bottomY, z)
  g.add(mesh)
  return mesh
}

function addCooktopBurners(
  g: THREE.Group,
  cx: number,
  topY: number,
  cz: number,
  cw: number,
  cd: number,
  p: MaterialPalette,
): void {
  // Dark ceramic-glass cooktop plate
  addRoundedRectExtrude(g, cw, cd, 0.014, 0.02, cx, topY + 0.007, cz, p.plasticDark)
  const offsets: [number, number, number][] = [
    [-cw * 0.25, -cd * 0.24, 0.072],
    [cw * 0.25, -cd * 0.24, 0.088],
    [-cw * 0.25, cd * 0.24, 0.084],
    [cw * 0.25, cd * 0.24, 0.064],
  ]
  for (const [ox, oz, br] of offsets) {
    addCyl(g, br * 0.55, br * 0.62, 0.016, cx + ox, topY + 0.018, cz + oz, p.metalDark, 14)
    addTorus(g, br, 0.007, cx + ox, topY + 0.022, cz + oz, p.metalDark, [Math.PI / 2, 0, 0])
  }
}

function addShowerColumn(
  g: THREE.Group,
  x: number,
  baseY: number,
  z: number,
  colH: number,
  p: MaterialPalette,
  angleY = 0,
): void {
  const col = new THREE.Group()
  col.position.set(x, baseY, z)
  col.rotation.y = angleY
  // Wall thermostatic mixer bar + twin knobs
  addCyl(col, 0.018, 0.018, 0.22, 0, colH * 0.5, 0.04, p.metalChrome, 12, [0, 0, Math.PI / 2])
  addCyl(col, 0.022, 0.022, 0.036, -0.1, colH * 0.5, 0.04, p.metalBrushed, 10, [0, 0, Math.PI / 2])
  addCyl(col, 0.022, 0.022, 0.036, 0.1, colH * 0.5, 0.04, p.metalBrushed, 10, [0, 0, Math.PI / 2])
  // Vertical chrome riser pipe
  addCyl(col, 0.012, 0.012, colH * 0.56, 0, colH * 0.72, 0.04, p.metalChrome, 10)
  // Horizontal overhead shower arm + wide rainfall shower head disc
  addCyl(col, 0.011, 0.011, 0.26, 0, colH * 0.99, 0.16, p.metalChrome, 10, [Math.PI / 2, 0, 0])
  addCyl(col, 0.11, 0.115, 0.018, 0, colH * 0.96, 0.28, p.metalChrome, 20)
  // Handheld wand docked on riser
  addCyl(col, 0.014, 0.01, 0.18, 0.075, colH * 0.64, 0.06, p.metalBrushed, 10, [0.15, 0, 0])
  g.add(col)
}

// ---------------------------------------------------------------------------
// 31 Kitchen (18) & Bathroom (13) Builders
// ---------------------------------------------------------------------------

export const KITCHEN_BATH_BUILDERS: Record<string, SlugBuilderFn> = {
  // ========================= KITCHEN (18) =========================
  kitchen: (w, h, d, p) => {
    const g = new THREE.Group()
    // Full kitchen unit: counter at ~0.77*h (matching surfaceHeight 0.797 / 1.03), faucet rising to h
    const counterY = h * 0.77
    const toeH = 0.09
    const topH = 0.042
    const cabH = counterY - toeH - topH
    const cabY = toeH + cabH / 2

    // Recessed dark toe-kick + main cabinetry carcase
    addBox(g, w * 0.96, toeH, d * 0.86, 0, toeH / 2, -d * 0.04, p.metalDark)
    addBox(g, w * 0.98, cabH, d * 0.92, 0, cabY, -d * 0.02, p.paintWhite)
    // Stone countertop + rear backsplash strip
    addRoundedRectExtrude(g, w, d, topH, 0.018, 0, counterY - topH / 2, 0, p.stoneLight)
    addBox(g, w, h * 0.14, 0.028, 0, counterY + h * 0.07, -d / 2 + 0.014, p.stoneLight)

    // 4 front cabinetry bays: drawers, under-sink double doors, built-in oven bay
    const bays = 4
    const gap = 0.012
    const bayW = (w * 0.96 - gap * (bays + 1)) / bays
    for (let i = 0; i < bays; i++) {
      const bx = -(w * 0.96) / 2 + gap + bayW / 2 + i * (bayW + gap)
      if (i === 0) {
        // 3 stacked utensil drawers
        const dh = (cabH - 0.04) / 3
        for (let r = 0; r < 3; r++) {
          const dy = toeH + 0.01 + dh / 2 + r * (dh + 0.01)
          addBox(g, bayW, dh, 0.022, bx, dy, d * 0.455, p.woodLight)
          addBox(g, bayW * 0.44, 0.014, 0.024, bx, dy, d * 0.48, p.metalBrushed)
        }
      } else if (i === 3) {
        // Built-in stainless oven with glass window & handle
        addBox(g, bayW, cabH * 0.88, 0.025, bx, cabY, d * 0.455, p.metalBrushed)
        addBox(g, bayW * 0.74, cabH * 0.5, 0.016, bx, cabY - 0.03, d * 0.47, p.plasticDark)
        addCyl(g, 0.01, 0.01, bayW * 0.76, bx, cabY + cabH * 0.3, d * 0.495, p.metalChrome, 8, [0, 0, Math.PI / 2])
      } else {
        // Under-sink cabinet door with vertical brushed handle
        addBox(g, bayW, cabH - 0.02, 0.022, bx, cabY, d * 0.455, p.woodLight)
        const hx = bx + (i === 1 ? bayW * 0.36 : -bayW * 0.36)
        addBox(g, 0.014, cabH * 0.28, 0.024, hx, cabY + cabH * 0.2, d * 0.48, p.metalBrushed)
      }
    }

    // Left recessed stainless sink + tall gooseneck chrome faucet reaching h
    const sinkX = -w * 0.14
    addRecessedBasin(g, sinkX, counterY, 0.02, w * 0.28, d * 0.56, p.metalBrushed, p.metalChrome, p.metalDark)
    addGooseneckFaucet(g, sinkX, counterY, -d * 0.32, h - counterY - 0.01, 0.16, p.metalChrome)

    // Right 4-burner induction cooktop
    addCooktopBurners(g, w * 0.32, counterY, 0.02, w * 0.28, d * 0.62, p)
    return g
  },

  'kitchen-cabinet': (w, h, d, p) => {
    const g = new THREE.Group()
    const toeH = 0.09
    const topH = 0.044
    const bodyH = h - toeH - topH
    const bodyY = toeH + bodyH / 2
    const drawerRowH = bodyH * 0.24
    const doorRowH = bodyH - drawerRowH - 0.024

    // Toe-kick, carcase, beveled overhanging stone counter
    addBox(g, w * 0.94, toeH, d * 0.86, 0, toeH / 2, -d * 0.04, p.woodDark)
    addBox(g, w * 0.96, bodyH, d * 0.92, 0, bodyY, -d * 0.02, p.woodWarm)
    addRoundedRectExtrude(g, w, d, topH, 0.02, 0, h - topH / 2, 0, p.stoneLight)

    // 3 bays: upper utensil drawers + lower shaker doors with recessed center panels
    const cols = 3
    const gap = 0.014
    const colW = (w * 0.94 - gap * (cols + 1)) / cols
    for (let c = 0; c < cols; c++) {
      const cx = -(w * 0.94) / 2 + gap + colW / 2 + c * (colW + gap)
      // Upper drawer front + horizontal pull
      const uy = h - topH - drawerRowH / 2 - 0.008
      addBox(g, colW, drawerRowH, 0.024, cx, uy, d * 0.455, p.woodLight)
      addBox(g, colW * 0.36, 0.014, 0.026, cx, uy, d * 0.48, p.metalDark)
      // Lower shaker door + recessed inner panel + vertical pull
      const ly = toeH + doorRowH / 2 + 0.008
      addBox(g, colW, doorRowH, 0.024, cx, ly, d * 0.455, p.woodLight)
      addBox(g, colW * 0.74, doorRowH * 0.78, 0.01, cx, ly, d * 0.468, p.woodWarm)
      const hx = cx + (c === 2 ? -colW * 0.36 : colW * 0.36)
      addBox(g, 0.014, 0.14, 0.026, hx, ly + doorRowH * 0.24, d * 0.48, p.metalDark)
    }
    return g
  },

  'kitchen-counter': (w, h, d, p) => {
    const g = new THREE.Group()
    const toeH = 0.08
    const topH = 0.048
    const bodyH = h - toeH - topH
    const bodyY = toeH + bodyH / 2

    // Recessed plinth + main counter cabinet + thick beveled marble/stone top
    addBox(g, w * 0.94, toeH, d * 0.84, 0, toeH / 2, -d * 0.04, p.metalDark)
    addRoundedRectExtrude(g, w, d, topH, 0.022, 0, h - topH / 2, 0, p.stoneLight)
    // Left 72% enclosed cabinets with 3 doors, right 28% open wine/cookbook display niche
    const encW = w * 0.7
    const encX = -w * 0.13
    addBox(g, encW, bodyH, d * 0.88, encX, bodyY, -d * 0.02, p.paintWhite)
    const doorW = (encW - 0.05) / 3
    for (let i = 0; i < 3; i++) {
      const dx = encX - encW / 2 + 0.016 + doorW / 2 + i * (doorW + 0.012)
      addBox(g, doorW, bodyH - 0.024, 0.022, dx, bodyY, d * 0.435, p.ceramicMatte)
      addBox(g, 0.014, 0.12, 0.024, dx + doorW * 0.34, bodyY + bodyH * 0.22, d * 0.46, p.metalBrushed)
    }
    // Right open end-shelf bay
    const shelfX = w * 0.35
    const shelfW = w * 0.24
    addBox(g, 0.028, bodyH, d * 0.88, w * 0.47, bodyY, -d * 0.02, p.woodWarm)
    addBox(g, shelfW, 0.024, d * 0.84, shelfX, toeH + bodyH * 0.5, -d * 0.02, p.woodWarm)
    addBox(g, shelfW, 0.024, d * 0.84, shelfX, toeH + 0.012, -d * 0.02, p.woodWarm)
    return g
  },

  'kitchen-fridge': (w, h, d, p) => {
    const g = new THREE.Group()
    // Compact under-counter / mini cube fridge (0.8 x 0.8 x 0.8)
    const footH = 0.036
    const bodyH = h - footH
    const bodyY = footH + bodyH / 2

    addFourLegs(g, w * 0.86, d * 0.86, footH, 0.024, 0.06, p.rubberBlack, 1)
    // Insulated outer brushed-steel cabinet
    addRoundedRectExtrude(g, w * 0.98, d * 0.88, bodyH, 0.03, 0, bodyY, -d * 0.05, p.metalBrushed)
    // Black magnetic door gasket seal
    addBox(g, w * 0.92, bodyH * 0.94, 0.022, 0, bodyY, d * 0.39, p.rubberBlack)
    // Thick beveled front refrigerator door + proud handle, standoffs, lower intake grille & LED badge
    addRoundedRectExtrude(g, w * 0.96, 0.075, bodyH * 0.96, 0.025, 0, bodyY, d * 0.445, p.metalChrome)
    addCyl(g, 0.016, 0.016, bodyH * 0.62, -w * 0.37, bodyY + 0.02, d * 0.518, p.metalDark, 12)
    addBox(g, 0.024, 0.024, 0.055, -w * 0.37, bodyY + bodyH * 0.28, d * 0.49, p.metalDark)
    addBox(g, 0.024, 0.024, 0.055, -w * 0.37, bodyY - bodyH * 0.22, d * 0.49, p.metalDark)
    // Top temperature readout badge proudly clear of door face
    addBox(g, 0.2, 0.055, 0.014, 0.04, h - 0.08, d * 0.495, p.plasticDark)
    addBox(g, 0.09, 0.022, 0.012, 0.04, h - 0.08, d * 0.505, p.emissiveGreen)
    // Lower ventilation kick grille
    addBox(g, w * 0.86, 0.036, 0.016, 0, footH + 0.03, d * 0.492, p.metalDark)
    return g
  },

  'kitchen-shelf': (w, h, d, p) => {
    const g = new THREE.Group()
    // Wall-mounted 2-tier kitchen rack with steel brackets, utensil rail & stacked dishes (2.21 x 0.89 x 0.52)
    const shelfT = 0.036
    const lowerY = h * 0.24
    const upperY = h * 0.72

    // 3 heavy dark-steel wall frame uprights + cantilever support arms at -Z
    for (const sx of [-w * 0.42, 0, w * 0.42]) {
      addBox(g, 0.032, h * 0.94, 0.024, sx, h * 0.5, -d / 2 + 0.014, p.metalDark)
      addBox(g, 0.028, 0.028, d * 0.92, sx, lowerY - shelfT / 2 - 0.014, 0, p.metalDark)
      addBox(g, 0.028, 0.028, d * 0.92, sx, upperY - shelfT / 2 - 0.014, 0, p.metalDark)
    }
    // 2 full-width butcher-block wooden shelves
    addRoundedRectExtrude(g, w, d * 0.94, shelfT, 0.018, 0, lowerY, d * 0.02, p.woodWarm)
    addRoundedRectExtrude(g, w, d * 0.94, shelfT, 0.018, 0, upperY, d * 0.02, p.woodWarm)

    // Under-shelf chrome hanging utensil rail + S-hooks
    addCyl(g, 0.01, 0.01, w * 0.88, 0, lowerY - 0.1, d * 0.12, p.metalChrome, 10, [0, 0, Math.PI / 2])
    for (let i = -3; i <= 3; i++) {
      addCyl(g, 0.005, 0.005, 0.07, i * (w * 0.11), lowerY - 0.135, d * 0.12, p.metalBrushed, 6)
    }

    // Stacked ceramic dinner plates on lower shelf & spice jars on upper shelf
    for (let i = 0; i < 4; i++) {
      addCyl(g, 0.13, 0.1, 0.022, -w * 0.28, lowerY + shelfT / 2 + 0.012 + i * 0.024, 0.02, p.ceramicWhite, 16)
    }
    const jarMats = [p.terracotta, p.glass, p.ceramicMatte, p.paintBlue]
    for (let i = 0; i < 4; i++) {
      const jx = w * 0.12 + i * 0.16
      addCyl(g, 0.048, 0.048, 0.14, jx, upperY + shelfT / 2 + 0.07, 0.02, jarMats[i] ?? p.glass, 14)
      addCyl(g, 0.042, 0.042, 0.024, jx, upperY + shelfT / 2 + 0.15, 0.02, p.woodDark, 12)
    }
    return g
  },

  'kitchen-utensils': (w, h, d, p) => {
    const g = new THREE.Group()
    // Ceramic countertop utensil crock filled with fanned wooden/steel cooking tools (0.23 x 0.49 x 0.21)
    const r = Math.min(w, d) * 0.46
    const crockH = h * 0.44

    // Glazed ceramic crock with dark base ring & top lip
    addCyl(g, r * 0.92, r * 0.86, crockH, 0, crockH / 2, 0, p.ceramicWhite, 20)
    addTorus(g, r * 0.92, 0.01, 0, crockH - 0.008, 0, p.ceramicMatte, [Math.PI / 2, 0, 0])
    addCyl(g, r * 0.82, r * 0.82, 0.02, 0, crockH - 0.02, 0, p.woodDark, 16)

    // 1. Wooden mixing spoon
    addCyl(g, 0.008, 0.009, h * 0.72, -r * 0.28, h * 0.52, -r * 0.12, p.woodWarm, 8, [0.1, 0, 0.14])
    addSphere(g, 0.036, -r * 0.42, h * 0.9, -r * 0.2, p.woodWarm, [0.75, 1.35, 0.35], 10)

    // 2. Stainless slotted spatula / turner
    addCyl(g, 0.007, 0.008, h * 0.74, r * 0.22, h * 0.54, 0.01, p.metalBrushed, 8, [-0.08, 0, -0.14])
    addBox(g, 0.058, 0.095, 0.008, r * 0.38, h * 0.91, -0.02, p.metalChrome, [-0.08, 0.2, -0.14])

    // 3. Soup ladle
    addCyl(g, 0.007, 0.008, h * 0.68, 0.02, h * 0.5, r * 0.24, p.metalDark, 8, [-0.16, 0, 0.04])
    addSphere(g, 0.038, 0.01, h * 0.86, r * 0.36, p.metalChrome, [1, 0.6, 1], 12)

    // 4. Balloon whisk
    addCyl(g, 0.01, 0.009, h * 0.54, -r * 0.04, h * 0.46, -r * 0.22, p.metalChrome, 8, [0.14, 0, -0.05])
    addTorus(g, 0.034, 0.004, -r * 0.02, h * 0.82, -r * 0.3, p.metalBrushed, [0.14, 0, 0])
    addTorus(g, 0.034, 0.004, -r * 0.02, h * 0.82, -r * 0.3, p.metalBrushed, [0.14, Math.PI / 2, 0])
    return g
  },

  'wooden-kitchen-bar-moa2hhh4': (w, h, d, p) => {
    const g = new THREE.Group()
    // Architectural wooden breakfast bar / kitchen island (2.5 x 1.06 x 0.96)
    const topH = 0.068
    const toeH = 0.09
    const bodyH = h - topH - toeH
    const bodyY = toeH + bodyH / 2
    const bodyD = d * 0.64
    const bodyZ = -d * 0.16

    // Thick butcher-block cantilevered wood bar top (full depth overhang at +Z for barstools)
    addRoundedRectExtrude(g, w, d, topH, 0.028, 0, h - topH / 2, 0, p.woodWarm)
    // Recessed dark-metal toe-kick & solid dark-wood core
    addBox(g, w * 0.92, toeH, bodyD * 0.88, 0, toeH / 2, bodyZ, p.metalDark)
    addBox(g, w * 0.94, bodyH, bodyD, 0, bodyY, bodyZ, p.woodDark)

    // Vertical decorative architectural wood slats proudly offset from base core (+Z face)
    const slatCount = 18
    const spanW = w * 0.92
    for (let i = 0; i < slatCount; i++) {
      const sx = -spanW / 2 + (spanW / (slatCount - 1)) * i
      addBox(g, 0.034, bodyH - 0.02, 0.026, sx, bodyY, bodyZ + bodyD / 2 + 0.018, p.woodWarm)
    }

    // Horizontal chrome bar footrest rail along guest overhang side (+Z)
    const railZ = bodyZ + bodyD / 2 + d * 0.14
    addCyl(g, 0.018, 0.018, w * 0.88, 0, 0.18, railZ, p.metalChrome, 12, [0, 0, Math.PI / 2])
    for (const bx of [-w * 0.38, 0, w * 0.38]) {
      addCyl(g, 0.012, 0.012, d * 0.15, bx, 0.18, railZ - d * 0.075, p.metalDark, 8, [Math.PI / 2, 0, 0])
      addCyl(g, 0.014, 0.018, 0.18, bx, 0.09, railZ, p.metalDark, 8)
    }

    // Rear chef-side storage doors & drawers (-Z face)
    const bays = 3
    const bayW = (w * 0.88) / bays - 0.016
    for (let i = 0; i < bays; i++) {
      const bx = -(w * 0.88) / 2 + bayW / 2 + 0.008 + i * (bayW + 0.016)
      addBox(g, bayW, bodyH * 0.9, 0.022, bx, bodyY, bodyZ - bodyD / 2 - 0.01, p.woodLight)
      addBox(g, bayW * 0.35, 0.016, 0.024, bx, bodyY + bodyH * 0.3, bodyZ - bodyD / 2 - 0.03, p.metalDark)
    }
    return g
  },

  'sink-cabinet': (w, h, d, p) => {
    const g = new THREE.Group()
    const counterY = h * 0.78
    const toeH = 0.09
    const topH = 0.04
    const bodyH = counterY - toeH - topH
    const bodyY = toeH + bodyH / 2

    // Toe-kick, cabinet carcase, stone counter
    addBox(g, w * 0.94, toeH, d * 0.86, 0, toeH / 2, -d * 0.04, p.metalDark)
    addBox(g, w * 0.96, bodyH, d * 0.92, 0, bodyY, -d * 0.02, p.paintWhite)
    addRoundedRectExtrude(g, w, d, topH, 0.018, 0, counterY - topH / 2, 0, p.stoneLight)

    // False top apron panel + twin lower cabinet doors with chrome handles
    const apronH = bodyH * 0.2
    const doorH = bodyH - apronH - 0.024
    addBox(g, w * 0.92, apronH, 0.022, 0, counterY - topH - apronH / 2 - 0.006, d * 0.455, p.ceramicMatte)
    const doorW = (w * 0.92 - 0.016) / 2
    for (const side of [-1, 1]) {
      const dx = side * (doorW / 2 + 0.008)
      addBox(g, doorW, doorH, 0.022, dx, toeH + doorH / 2 + 0.008, d * 0.455, p.ceramicMatte)
      addBox(g, 0.014, 0.14, 0.024, side * 0.045, toeH + doorH * 0.72, d * 0.48, p.metalChrome)
    }

    // Recessed stainless kitchen sink + gooseneck chrome faucet
    addRecessedBasin(g, 0, counterY, 0.03, w * 0.68, d * 0.64, p.metalBrushed, p.metalChrome, p.metalDark)
    addGooseneckFaucet(g, 0, counterY, -d * 0.34, h - counterY - 0.01, 0.15, p.metalChrome)
    return g
  },

  fridge: (w, h, d, p) => {
    const g = new THREE.Group()
    // Tall stainless bottom-freezer refrigerator (0.7 x 1.92 x 0.72)
    const footH = 0.035
    const bodyH = h - footH
    const freezerH = bodyH * 0.3
    const upperH = bodyH - freezerH - 0.016

    addFourLegs(g, w * 0.88, d * 0.86, footH, 0.022, 0.05, p.rubberBlack, 1)
    // Main cabinet chassis
    addBox(g, w * 0.98, bodyH, d * 0.86, 0, footH + bodyH / 2, -d * 0.06, p.metalBrushed)
    // Door seal gasket
    addBox(g, w * 0.94, bodyH * 0.96, 0.024, 0, footH + bodyH / 2, d * 0.38, p.rubberBlack)

    // Lower freezer drawer door + horizontal tubular chrome handle
    const fzY = footH + freezerH / 2
    addRoundedRectExtrude(g, w * 0.98, 0.08, freezerH, 0.02, 0, fzY, d * 0.44, p.metalChrome)
    addCyl(g, 0.013, 0.013, w * 0.76, 0, fzY + freezerH * 0.32, d * 0.505, p.metalBrushed, 10, [0, 0, Math.PI / 2])

    // Upper refrigerator door + crisp horizontal freezer/fridge dark split reveal + vertical chrome handle
    const upY = footH + freezerH + 0.02 + upperH / 2
    addBox(g, w * 0.985, 0.016, 0.018, 0, footH + freezerH + 0.009, d * 0.486, p.metalDark)
    addRoundedRectExtrude(g, w * 0.98, 0.08, upperH, 0.02, 0, upY, d * 0.44, p.metalChrome)
    addCyl(g, 0.015, 0.015, upperH * 0.55, -w * 0.4, upY - upperH * 0.08, d * 0.51, p.metalDark, 10)
    // Standoff brackets for handle
    for (const oy of [-upperH * 0.3, upperH * 0.16]) {
      addBox(g, 0.022, 0.022, 0.045, -w * 0.4, upY + oy, d * 0.48, p.metalDark)
    }

    // Recessed ice & water dispenser alcove proudly offset from door face (zero Z-fighting)
    addBox(g, w * 0.34, 0.28, 0.022, w * 0.05, upY - 0.02, d * 0.494, p.plasticDark)
    addBox(g, w * 0.24, 0.05, 0.012, w * 0.05, upY + 0.08, d * 0.508, p.screenGlow)
    addBox(g, w * 0.14, 0.12, 0.012, w * 0.05, upY - 0.05, d * 0.506, p.metalDark)
    return g
  },

  freezer: (w, h, d, p) => {
    const g = new THREE.Group()
    // Upright standing freezer (0.76 x 1.75 x 0.72)
    const footH = 0.04
    const bodyH = h - footH
    const bodyY = footH + bodyH / 2

    addFourLegs(g, w * 0.88, d * 0.86, footH, 0.022, 0.05, p.rubberBlack, 1)
    addBox(g, w * 0.98, bodyH, d * 0.86, 0, bodyY, -d * 0.06, p.paintWhite)
    addBox(g, w * 0.94, bodyH * 0.95, 0.024, 0, bodyY, d * 0.38, p.rubberBlack)
    // Full-height insulated door
    addRoundedRectExtrude(g, w * 0.98, 0.08, bodyH * 0.96, 0.024, 0, bodyY, d * 0.44, p.ceramicWhite)
    // Heavy-duty vertical handle + standoffs
    addCyl(g, 0.015, 0.015, bodyH * 0.42, -w * 0.39, bodyY + 0.08, d * 0.505, p.metalBrushed, 10)
    for (const oy of [-bodyH * 0.1, bodyH * 0.26]) {
      addBox(g, 0.024, 0.024, 0.048, -w * 0.39, bodyY + oy, d * 0.48, p.metalDark)
    }
    // Top digital temperature display bar + green indicator LED
    addBox(g, w * 0.42, 0.055, 0.014, 0, h - 0.1, d * 0.482, p.plasticDark)
    addBox(g, 0.06, 0.016, 0.016, 0.05, h - 0.1, d * 0.486, p.emissiveGreen)
    // Lower intake vent grille bars
    for (let i = 0; i < 3; i++) {
      addBox(g, w * 0.82, 0.012, 0.014, 0, footH + 0.024 + i * 0.022, d * 0.48, p.metalDark)
    }
    return g
  },

  stove: (w, h, d, p) => {
    const g = new THREE.Group()
    // Freestanding range/cooker (0.92 x 0.85 x 0.76)
    const deckY = h * 0.9
    const footH = 0.04
    const bodyH = deckY - footH

    addFourLegs(g, w * 0.88, d * 0.88, footH, 0.022, 0.05, p.rubberBlack, 1)
    // Stainless steel range chassis
    addBox(g, w, bodyH, d * 0.94, 0, footH + bodyH / 2, -d * 0.02, p.metalBrushed)
    // Low rear control backsplash guard rising to h
    addBox(g, w, h - deckY, 0.06, 0, deckY + (h - deckY) / 2, -d / 2 + 0.03, p.metalDark)

    // Front control console with 5 rotary burner knobs
    const ctrlY = deckY - 0.065
    addBox(g, w * 0.96, 0.11, 0.035, 0, ctrlY, d * 0.465, p.metalDark)
    for (let i = -2; i <= 2; i++) {
      addCyl(g, 0.024, 0.026, 0.032, i * (w * 0.16), ctrlY, d * 0.495, p.metalChrome, 12, [Math.PI / 2, 0, 0])
    }

    // Main oven door with wide tubular chrome handle & tinted glass window (cleanly proud)
    const ovenH = bodyH * 0.62
    const ovenY = footH + bodyH * 0.16 + ovenH / 2
    addRoundedRectExtrude(g, w * 0.94, 0.045, ovenH, 0.016, 0, ovenY, d * 0.474, p.metalChrome)
    addBox(g, w * 0.72, ovenH * 0.56, 0.016, 0, ovenY - 0.02, d * 0.504, p.plasticDark)
    addBox(g, w * 0.66, ovenH * 0.48, 0.012, 0, ovenY - 0.02, d * 0.514, p.glass)
    addCyl(g, 0.013, 0.013, w * 0.78, 0, ovenY + ovenH * 0.36, d * 0.532, p.metalBrushed, 10, [0, 0, Math.PI / 2])
    // Lower warming drawer
    addBox(g, w * 0.92, bodyH * 0.13, 0.032, 0, footH + bodyH * 0.075, d * 0.468, p.metalChrome)

    // 4-burner gas/electric cooktop on top deck
    addCooktopBurners(g, 0, deckY, 0.02, w * 0.92, d * 0.78, p)
    return g
  },

  hood: (w, h, d, p) => {
    const g = new THREE.Group()
    // Wall-mounted stainless extractor range hood (1.21 x 0.52 x 0.51, back at -Z)
    const canopyH = h * 0.34
    const taperH = h * 0.28
    const flueH = h - canopyH - taperH

    // Bottom horizontal stainless fascia canopy
    addBox(g, w, canopyH, d, 0, canopyH / 2, 0, p.metalBrushed)
    // Tapered pyramidal mid-hood section
    addBox(g, w * 0.78, taperH, d * 0.76, 0, canopyH + taperH / 2, -d * 0.1, p.metalBrushed)
    // Vertical rectangular exhaust chimney duct against wall (-Z)
    addBox(g, w * 0.3, flueH, d * 0.54, 0, canopyH + taperH + flueH / 2, -d * 0.23, p.metalChrome)

    // Underside recessed baffle grease filter panels (x3)
    const filterW = (w * 0.88) / 3 - 0.02
    for (let i = -1; i <= 1; i++) {
      addBox(g, filterW, 0.018, d * 0.68, i * (filterW + 0.02), 0.009, 0.02, p.metalDark)
    }
    // Twin warm LED cooktop spotlights underneath
    for (const side of [-1, 1]) {
      addCyl(g, 0.032, 0.032, 0.014, side * (w * 0.32), 0.007, -d * 0.28, p.emissiveWarm, 12)
    }
    // Front push-button control strip
    addBox(g, 0.24, 0.036, 0.016, 0, canopyH * 0.5, d / 2 + 0.008, p.plasticDark)
    addBox(g, 0.04, 0.014, 0.018, -0.07, canopyH * 0.5, d / 2 + 0.01, p.emissiveGreen)
    return g
  },

  microwave: (w, h, d, p) => {
    const g = new THREE.Group()
    // Countertop stainless/black microwave oven (0.52 x 0.27 x 0.41)
    const footH = 0.014
    const bodyH = h - footH
    const bodyY = footH + bodyH / 2

    addFourLegs(g, w * 0.86, d * 0.84, footH, 0.014, 0.04, p.rubberBlack, 1)
    // Outer metal casing
    addRoundedRectExtrude(g, w, d * 0.94, bodyH, 0.018, 0, bodyY, -d * 0.02, p.metalDark)
    // Left framed viewing door (74% of width) + vertical handle
    const doorW = w * 0.72
    const doorX = -w * 0.12
    addBox(g, doorW, bodyH * 0.9, 0.022, doorX, bodyY, d * 0.46, p.metalBrushed)
    addBox(g, doorW * 0.8, bodyH * 0.66, 0.014, doorX, bodyY, d * 0.474, p.plasticDark)
    addBox(g, doorW * 0.74, bodyH * 0.58, 0.008, doorX, bodyY, d * 0.482, p.glass)
    addCyl(g, 0.009, 0.009, bodyH * 0.68, doorX + doorW * 0.42, bodyY, d * 0.5, p.metalChrome, 10)

    // Right control panel + glowing LED timer + keypad grid
    const ctrlW = w * 0.22
    const ctrlX = w * 0.37
    addBox(g, ctrlW, bodyH * 0.9, 0.022, ctrlX, bodyY, d * 0.46, p.plasticDark)
    addBox(g, ctrlW * 0.74, bodyH * 0.16, 0.01, ctrlX, bodyY + bodyH * 0.28, d * 0.474, p.emissiveGreen)
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        addBox(
          g,
          ctrlW * 0.18,
          bodyH * 0.08,
          0.008,
          ctrlX + (c - 1) * (ctrlW * 0.24),
          bodyY + (1 - r) * (bodyH * 0.12) - 0.01,
          d * 0.474,
          p.metalBrushed,
        )
      }
    }
    // Lower door release button
    addBox(g, ctrlW * 0.72, bodyH * 0.12, 0.014, ctrlX, bodyY - bodyH * 0.34, d * 0.476, p.metalChrome)
    return g
  },

  'dishwasher-movn72ls': (w, h, d, p) => {
    const g = new THREE.Group()
    // Modern stainless dishwasher (0.79 x 1.01 x 0.76)
    const toeH = 0.095
    const bodyH = h - toeH
    const bodyY = toeH + bodyH / 2

    // Recessed black kickplate grille
    addBox(g, w * 0.96, toeH, d * 0.86, 0, toeH / 2, -d * 0.04, p.plasticDark)
    // Main chassis box
    addBox(g, w * 0.98, bodyH, d * 0.9, 0, bodyY, -d * 0.04, p.metalBrushed)
    // Tall stainless drop-down door
    addRoundedRectExtrude(g, w * 0.98, 0.06, bodyH * 0.85, 0.016, 0, toeH + bodyH * 0.43, d * 0.44, p.metalChrome)
    // Top dark-glass control fascia panel with glowing cycle indicators
    const ctrlH = bodyH * 0.14
    const ctrlY = h - ctrlH / 2 - 0.006
    addBox(g, w * 0.98, ctrlH, 0.065, 0, ctrlY, d * 0.44, p.plasticDark)
    addBox(g, w * 0.22, ctrlH * 0.38, 0.012, 0, ctrlY, d * 0.476, p.screenGlow)
    addBox(g, 0.028, 0.018, 0.014, -w * 0.34, ctrlY, d * 0.476, p.emissiveGreen)
    // Wide horizontal stainless towel-bar handle below control panel
    addCyl(g, 0.014, 0.014, w * 0.78, 0, h - ctrlH - 0.06, d * 0.505, p.metalBrushed, 10, [0, 0, Math.PI / 2])
    for (const side of [-1, 1]) {
      addBox(g, 0.024, 0.024, 0.05, side * (w * 0.34), h - ctrlH - 0.06, d * 0.48, p.metalDark)
    }
    return g
  },

  'cutting-board': (w, h, d, p) => {
    const g = new THREE.Group()
    // Thick end-grain butcher block cutting board + chef knife resting on it (0.27 x 0.07 x 0.41)
    const boardH = h * 0.55
    addRoundedRectExtrude(g, w, d * 0.84, boardH, 0.032, 0, boardH / 2, d * 0.08, p.woodWarm)
    // Contrasting dark-wood inlay strip (cleanly raised proud on top surface only)
    addBox(g, w * 0.14, 0.005, d * 0.8, -w * 0.22, boardH + 0.0025, d * 0.08, p.woodDark)
    // Integrated paddle handle at -Z with metal hanging grommet
    addRoundedRectExtrude(g, w * 0.34, d * 0.22, boardH * 0.82, 0.022, 0, boardH / 2, -d * 0.39, p.woodWarm)
    addTorus(g, 0.016, 0.005, 0, boardH * 0.94, -d * 0.42, p.metalDark, [Math.PI / 2, 0, 0])
    // Chef's knife resting cleanly on top surface (+0.006m clearance)
    const knife = new THREE.Group()
    knife.position.set(w * 0.08, boardH + 0.012, d * 0.06)
    knife.rotation.y = 0.26
    addBox(knife, 0.034, 0.006, d * 0.44, 0, 0, -d * 0.1, p.metalChrome)
    addRoundedRectExtrude(knife, 0.024, d * 0.26, 0.022, 0.008, 0, 0.006, d * 0.22, p.woodDark)
    g.add(knife)
    return g
  },

  fruits: (w, h, d, p) => {
    const g = new THREE.Group()
    // Footed ceramic fruit bowl heaped with colorful fruit (0.39 x 0.27 x 0.39)
    const r = Math.min(w, d) / 2
    const bowlH = h * 0.56

    // Turned stepped pedestal bowl
    addCyl(g, r * 0.45, r * 0.52, bowlH * 0.25, 0, bowlH * 0.125, 0, p.ceramicMatte, 20)
    addCyl(g, r * 0.98, r * 0.5, bowlH * 0.78, 0, bowlH * 0.62, 0, p.ceramicWhite, 24)
    addTorus(g, r * 0.96, 0.012, 0, bowlH, 0, p.ceramicMatte, [Math.PI / 2, 0, 0])
    addCyl(g, r * 0.84, r * 0.84, 0.016, 0, bowlH * 0.65, 0, p.stoneLight, 20)

    // Heaped assorted fruits (apples, oranges, lemons, green pears)
    const baseY = bowlH * 0.82
    const items: [number, number, number, number, [number, number, number], THREE.Material][] = [
      [-r * 0.38, baseY + 0.02, -r * 0.18, r * 0.26, [1, 0.92, 1], p.paintRed],
      [r * 0.32, baseY + 0.02, -r * 0.24, r * 0.25, [1, 1, 1], p.terracotta],
      [-r * 0.12, baseY + 0.02, r * 0.34, r * 0.24, [1.25, 0.82, 0.85], p.paintYellow],
      [r * 0.34, baseY + 0.03, r * 0.22, r * 0.25, [0.95, 1.15, 0.95], p.foliageLight],
      [-r * 0.4, baseY + 0.01, r * 0.22, r * 0.22, [1, 0.95, 1], p.terracotta],
      [0, baseY + 0.08, 0, r * 0.28, [1, 0.92, 1], p.paintRed],
      [r * 0.06, baseY + 0.11, -r * 0.12, r * 0.2, [1.2, 0.82, 0.82], p.paintYellow],
    ]
    for (const [fx, fy, fz, fr, sc, mat] of items) {
      addSphere(g, fr, fx, fy, fz, mat, sc, 12)
    }
    // Tiny brown stem on top apple
    addCyl(g, 0.004, 0.005, 0.03, 0, baseY + 0.08 + r * 0.27, 0, p.barkBrown, 6, [0.2, 0, 0.1])
    return g
  },

  'frying-pan': (w, h, d, p) => {
    const g = new THREE.Group()
    // Cast-iron / anodized skillet with long ergonomic handle extending along +Z (0.36 x 0.09 x 0.64)
    const r = Math.min(w * 0.5, d * 0.3)
    const panZ = -d * 0.18
    const wallH = h * 0.72

    // Flat heavy induction base disc
    addCyl(g, r * 0.84, r * 0.82, 0.016, 0, 0.008, panZ, p.metalBrushed, 24)
    // Flared skillet outer wall + dark non-stick inner cooking floor
    addCyl(g, r, r * 0.84, wallH, 0, wallH / 2 + 0.006, panZ, p.metalDark, 24)
    addCyl(g, r * 0.9, r * 0.9, 0.014, 0, wallH * 0.42, panZ, p.rubberBlack, 22)
    addTorus(g, r * 0.98, 0.008, 0, wallH + 0.006, panZ, p.metalChrome, [Math.PI / 2, 0, 0])
    // Helper tab handle opposite the main handle (-Z)
    addRoundedRectExtrude(g, r * 0.5, 0.045, 0.016, 0.01, 0, wallH * 0.88, panZ - r - 0.012, p.metalDark)
    // Riveted stainless neck + ergonomic tapered handle extending to +Z
    const handleLen = d * 0.44
    addBox(g, 0.034, 0.018, 0.055, 0, wallH * 0.88, panZ + r + 0.018, p.metalBrushed)
    addCyl(
      g,
      0.015,
      0.019,
      handleLen,
      0,
      wallH + 0.012,
      panZ + r + handleLen * 0.52,
      p.plasticDark,
      10,
      [Math.PI / 2 - 0.1, 0, 0],
    )
    addTorus(g, 0.014, 0.004, 0, h - 0.014, d * 0.47, p.metalChrome, [Math.PI / 2, 0, 0])
    return g
  },

  'wine-bottle': (w, h, d, p) => {
    const g = new THREE.Group()
    // Tabletop wine duo + stemmed wine glass on a slim wood caddy fitting [0.38, 0.35, 0.17]
    const bottleGlass = p.custom(0x1f3a26, 0.12, 0.08)
    const trayH = 0.018
    addRoundedRectExtrude(g, w, d, trayH, 0.025, 0, trayH / 2, 0, p.woodDark)

    // 2 classic Bordeaux wine bottles on left & center
    for (const [idx, bx] of [-w * 0.31, -w * 0.02].entries()) {
      const br = Math.min(d * 0.29, 0.046)
      const bodyH = h * (idx === 0 ? 0.56 : 0.52)
      const neckH = h * 0.25
      // Cylindrical bottle body
      addCyl(g, br, br, bodyH, bx, trayH + bodyH / 2, 0, bottleGlass, 18)
      // Rounded bottle shoulder
      addSphere(g, br, bx, trayH + bodyH, 0, bottleGlass, [1, 0.72, 1], 14)
      // Slender bottle neck + foil capsule + lip collar
      addCyl(g, br * 0.34, br * 0.36, neckH, bx, trayH + bodyH + br * 0.55 + neckH / 2, 0, bottleGlass, 12)
      addCyl(
        g,
        br * 0.37,
        br * 0.37,
        neckH * 0.42,
        bx,
        trayH + bodyH + br * 0.55 + neckH * 0.8,
        0,
        idx === 0 ? p.paintRed : p.metalCopper,
        12,
      )
      // Cream paper wine label wrapped around midsection
      addCyl(g, br + 0.0015, br + 0.0015, bodyH * 0.42, bx, trayH + bodyH * 0.48, 0, p.ceramicMatte, 18)
    }

    // Stemmed crystal wine glass on right (+X)
    const gx = w * 0.3
    const glassH = h * 0.64
    addCyl(g, 0.036, 0.038, 0.008, gx, trayH + 0.004, 0, p.glass, 16)
    addCyl(g, 0.005, 0.006, glassH * 0.46, gx, trayH + glassH * 0.24, 0, p.glass, 10)
    addSphere(g, 0.04, gx, trayH + glassH * 0.68, 0, p.glass, [1, 1.35, 1], 14)
    addCyl(g, 0.034, 0.028, 0.035, gx, trayH + glassH * 0.62, 0, p.paintRed, 14)
    return g
  },

  // ========================= BATHROOM (13) =========================
  'bathroom-sink': (w, h, d, p) => {
    const g = new THREE.Group()
    // Luxury double-basin bathroom vanity (1.83 x 0.97 x 0.63)
    const legH = h * 0.16
    const counterY = h * 0.82
    const topH = 0.044
    const bodyH = counterY - legH - topH
    const bodyY = legH + bodyH / 2

    // 4 sturdy tapered legs + center support leg
    addFourLegs(g, w * 0.94, d * 0.86, legH, 0.024, 0.07, p.woodDark, 0.78)
    addCyl(g, 0.02, 0.016, legH, 0, legH / 2, 0, p.woodDark, 10)

    // Warm wood vanity carcase + white marble countertop + rear backsplash
    addBox(g, w * 0.96, bodyH, d * 0.9, 0, bodyY, -d * 0.02, p.woodWarm)
    addRoundedRectExtrude(g, w, d, topH, 0.02, 0, counterY - topH / 2, 0, p.ceramicWhite)
    addBox(g, w, h * 0.09, 0.024, 0, counterY + h * 0.045, -d / 2 + 0.014, p.ceramicWhite)

    // Left & right under-basin cabinet doors + center 3-drawer stack
    const sideW = w * 0.34
    const midW = w * 0.24
    for (const side of [-1, 1]) {
      const sx = side * (w * 0.3)
      addBox(g, sideW, bodyH - 0.026, 0.022, sx, bodyY, d * 0.445, p.woodLight)
      addBox(g, sideW * 0.36, 0.014, 0.024, sx, bodyY + bodyH * 0.3, d * 0.47, p.metalChrome)
      // Twin ceramic vessel/undermount basins + chrome faucets
      addRecessedBasin(g, sx, counterY, 0.03, sideW * 0.82, d * 0.62, p.ceramicWhite, p.metalChrome, p.stoneLight)
      addGooseneckFaucet(g, sx, counterY, -d * 0.33, h - counterY - 0.01, 0.13, p.metalChrome)
    }
    const dh = (bodyH - 0.04) / 3
    for (let r = 0; r < 3; r++) {
      const dy = legH + 0.012 + dh / 2 + r * (dh + 0.01)
      addBox(g, midW, dh, 0.022, 0, dy, d * 0.445, p.woodLight)
      addBox(g, midW * 0.44, 0.014, 0.024, 0, dy, d * 0.47, p.metalChrome)
    }
    return g
  },

  'wall-sink': (w, h, d, p) => {
    const g = new THREE.Group()
    // Wall-mounted ceramic hand basin + exposed chrome P-trap siphon (0.62 x 0.34 x 0.46, back at -Z)
    const basinH = h * 0.38
    const deckY = h * 0.62

    // Exposed chrome P-trap drain pipe & wall tailpiece underneath
    addCyl(g, 0.02, 0.02, h * 0.44, 0, h * 0.28, -0.02, p.metalChrome, 12)
    addCyl(g, 0.032, 0.028, 0.06, 0, 0.04, -0.02, p.metalChrome, 14)
    addCyl(g, 0.018, 0.018, d * 0.46, 0, h * 0.14, -d * 0.25, p.metalChrome, 10, [Math.PI / 2, 0, 0])
    addCyl(g, 0.035, 0.035, 0.014, 0, h * 0.14, -d / 2 + 0.008, p.metalChrome, 14, [Math.PI / 2, 0, 0])

    // Sculpted ceramic basin body + recessed wash bowl
    addRoundedRectExtrude(g, w, d, basinH, 0.07, 0, deckY - basinH / 2, 0, p.ceramicWhite)
    addBox(g, w * 0.94, basinH * 0.82, 0.04, 0, deckY - basinH * 0.45, -d / 2 + 0.02, p.ceramicWhite)
    addRecessedBasin(g, 0, deckY, 0.04, w * 0.8, d * 0.64, p.ceramicWhite, p.metalChrome, p.stoneLight)

    // Deck-mounted chrome mixer faucet rising to y = h
    addGooseneckFaucet(g, 0, deckY, -d * 0.34, h - deckY - 0.006, 0.12, p.metalChrome)
    return g
  },

  bathtub: (w, h, d, p) => {
    const g = new THREE.Group()
    // Luxury freestanding hollow soaking bathtub with connected floor-mounted chrome tub filler
    const tubW = w * 0.88
    const tubX = -w * 0.04
    const tubH = h * 0.78
    const wallT = 0.095
    const baseH = tubH * 0.18

    // Sculpted stepped base plinth + true recessed inner floor
    addRoundedRectExtrude(g, tubW * 0.92, d * 0.88, baseH, 0.28, tubX, baseH / 2, 0, p.ceramicMatte)
    addRoundedRectExtrude(g, tubW - wallT * 1.6, d - wallT * 1.6, 0.04, 0.24, tubX, baseH + 0.02, 0, p.stoneLight)
    // True hollow soaking tub outer shell via Shape.holes (never sealed over!)
    addHollowRoundedWall(g, tubW, d, tubH - baseH, wallT, 0.36, tubX, baseH, 0, p.ceramicWhite)
    // Contoured interior backrest slope strictly inside hollow cavity
    addBox(g, 0.14, tubH * 0.52, d * 0.52, tubX - tubW * 0.35, baseH + tubH * 0.36, 0, p.ceramicWhite, [0, 0, -0.32])
    // Center chrome drain on recessed inner floor + inner overflow slot
    addCyl(g, 0.036, 0.036, 0.012, tubX + tubW * 0.12, baseH + 0.046, 0, p.metalChrome, 14)

    // Freestanding floor-mounted chrome tub filler column & connected gooseneck spout at +X end
    const fx = w * 0.45
    const fz = -d * 0.14
    const colTopY = h * 0.93
    addCyl(g, 0.055, 0.062, 0.026, fx, 0.013, fz, p.metalChrome, 16)
    addCyl(g, 0.02, 0.024, colTopY, fx, colTopY / 2, fz, p.metalChrome, 14)
    // Seamless elbow joint + horizontal spout reaching over tub rim + downward aerator tip
    addSphere(g, 0.024, fx, colTopY, fz, p.metalChrome, undefined, 12)
    addCyl(g, 0.016, 0.016, 0.26, fx - 0.13, colTopY, fz, p.metalChrome, 12, [0, 0, Math.PI / 2])
    addSphere(g, 0.018, fx - 0.26, colTopY, fz, p.metalChrome, undefined, 10)
    addCyl(g, 0.014, 0.012, 0.06, fx - 0.26, colTopY - 0.03, fz, p.metalChrome, 10)
    // Docked hand-shower wand connected by bracket to riser
    addBox(g, 0.06, 0.02, 0.02, fx + 0.03, h * 0.78, fz, p.metalChrome)
    addCyl(g, 0.014, 0.011, 0.18, fx + 0.055, h * 0.78, fz, p.metalBrushed, 10)
    return g
  },

  tub: (w, h, d, p) => {
    const g = new THREE.Group()
    // Standard alcove hollow rectangular porcelain bathtub (1.75 x 0.62 x 0.85)
    const rimT = 0.085
    const tubH = h * 0.86
    const floorH = tubH * 0.18

    // Solid bottom floor pan + true hollow rectangular perimeter walls via Shape.holes
    addBox(g, w * 0.98, floorH, d * 0.98, 0, floorH / 2, 0, p.ceramicMatte)
    addHollowRoundedWall(g, w, d, tubH - floorH, rimT, 0.06, 0, floorH, 0, p.ceramicWhite)
    // Interior sloped backrest strictly inside hollow cavity
    addBox(g, 0.16, tubH * 0.56, d - rimT * 2.3, -w / 2 + rimT * 1.9, floorH + tubH * 0.34, 0, p.ceramicWhite, [
      0,
      0,
      -0.32,
    ])

    // Chrome drain, overflow plate & rim-mounted bath filler spout + twin handles at +X rim
    const deckX = w / 2 - rimT * 0.5
    addCyl(g, 0.032, 0.032, 0.012, w * 0.28, floorH + 0.008, 0, p.metalChrome, 14)
    addCyl(g, 0.022, 0.022, 0.014, w / 2 - rimT - 0.006, tubH * 0.72, 0, p.metalChrome, 12, [0, 0, Math.PI / 2])
    // Connected deck-mounted riser + curved filler spout extending inward over basin
    addCyl(g, 0.022, 0.024, h - tubH + 0.01, deckX, tubH + (h - tubH) * 0.5, 0, p.metalChrome, 12)
    addSphere(g, 0.022, deckX, h - 0.02, 0, p.metalChrome, undefined, 10)
    addCyl(g, 0.015, 0.016, 0.16, deckX - 0.08, h - 0.02, 0, p.metalChrome, 10, [0, 0, Math.PI / 2])
    for (const sz of [-0.12, 0.12]) {
      addCyl(g, 0.024, 0.024, 0.055, deckX, tubH + 0.028, sz, p.metalChrome, 10)
    }
    return g
  },

  shower: (w, h, d, p) => {
    const g = new THREE.Group()
    // Walk-in square glass shower enclosure (0.92 x 2.05 x 0.92)
    const trayH = 0.085
    const glassH = h - trayH - 0.02
    const glassY = trayH + glassH / 2

    // Low-profile white ceramic shower tray + corner chrome drain
    addRoundedRectExtrude(g, w, d, trayH, 0.03, 0, trayH / 2, 0, p.ceramicWhite)
    addBox(g, w * 0.88, 0.012, d * 0.88, 0, trayH + 0.002, 0, p.stoneLight)
    addCyl(g, 0.045, 0.045, 0.014, -w * 0.24, trayH + 0.006, -d * 0.24, p.metalChrome, 16)

    // Corner chrome framing posts & top stabilizer header bar
    const post = 0.03
    for (const [px, pz] of [
      [-w / 2 + post / 2, -d / 2 + post / 2],
      [w / 2 - post / 2, -d / 2 + post / 2],
      [-w / 2 + post / 2, d / 2 - post / 2],
      [w / 2 - post / 2, d / 2 - post / 2],
    ] as const) {
      addBox(g, post, glassH, post, px, glassY, pz, p.metalChrome)
    }
    addBox(g, w, 0.028, 0.028, 0, h - 0.014, d / 2 - 0.015, p.metalChrome)
    addBox(g, 0.028, 0.028, d, w / 2 - 0.015, h - 0.014, 0, p.metalChrome)

    // Rear tiled stone wall panels (-Z and -X)
    addBox(g, w - post, glassH, 0.024, 0, glassY, -d / 2 + 0.014, p.stoneLight)
    addBox(g, 0.024, glassH, d - post, -w / 2 + 0.014, glassY, 0, p.stoneLight)

    // Front (+Z) hinged glass door + right (+X) fixed tempered glass panel + chrome handle
    addBox(g, w - post * 2, glassH - 0.03, 0.012, 0, glassY, d / 2 - 0.015, p.glass)
    addBox(g, 0.012, glassH - 0.03, d - post * 2, w / 2 - 0.015, glassY, 0, p.glass)
    addCyl(g, 0.01, 0.01, 0.34, -w * 0.28, h * 0.48, d / 2 + 0.02, p.metalChrome, 10)

    // Interior chrome shower riser column with overhead rainfall head
    addShowerColumn(g, 0, trayH, -d / 2 + 0.04, glassH * 0.92, p, 0)
    return g
  },

  'shower-angle': (w, h, d, p) => {
    const g = new THREE.Group()
    // True 5-sided neo-angle corner glass shower enclosure with 45-degree chamfered front entry (0.83 x 1.81 x 0.83)
    const trayH = 0.095
    const glassH = h - trayH - 0.02
    const glassY = trayH + glassH / 2
    const cut = 0.44 // bold 45-degree front corner chamfer so neo-angle pentagon silhouette reads unmistakably

    // True 5-sided pentagon ceramic shower pan via ExtrudeGeometry
    const panShape = new THREE.Shape()
    panShape.moveTo(-w / 2, -d / 2)
    panShape.lineTo(w / 2, -d / 2)
    panShape.lineTo(w / 2, d / 2 - d * cut)
    panShape.lineTo(w / 2 - w * cut, d / 2)
    panShape.lineTo(-w / 2, d / 2)
    panShape.closePath()
    const panGeo = new THREE.ExtrudeGeometry(panShape, {
      depth: trayH,
      bevelEnabled: false,
    })
    panGeo.rotateX(Math.PI / 2)
    const panMesh = new THREE.Mesh(panGeo, p.ceramicWhite)
    panMesh.position.set(0, trayH, 0)
    g.add(panMesh)
    addCyl(g, 0.042, 0.042, 0.014, -w * 0.14, trayH + 0.006, -d * 0.14, p.metalChrome, 14)

    // Rear tiled stone wall panels (-Z, -X)
    addBox(g, w, glassH, 0.026, 0, glassY, -d / 2 + 0.013, p.stoneLight)
    addBox(g, 0.026, glassH, d, -w / 2 + 0.013, glassY, 0, p.stoneLight)

    // Side fixed glass panels + bold 45-degree chamfered front glass door + matte-dark structural frame
    const sideLen = d * (1 - cut)
    const frontLen = w * (1 - cut)
    addBox(g, 0.014, glassH, sideLen, w / 2 - 0.016, glassY, -d / 2 + sideLen / 2, p.glass)
    addBox(g, frontLen, glassH, 0.014, -w / 2 + frontLen / 2, glassY, d / 2 - 0.016, p.glass)
    // Side/front top header rails
    addBox(g, 0.032, 0.032, sideLen, w / 2 - 0.016, h - 0.016, -d / 2 + sideLen / 2, p.metalDark)
    addBox(g, frontLen, 0.032, 0.032, -w / 2 + frontLen / 2, h - 0.016, d / 2 - 0.016, p.metalDark)

    // Angled 45-degree diagonal neo-angle door spanning the cut corner
    const diagLen = Math.hypot(w * cut, d * cut)
    const diagX = w / 2 - (w * cut) / 2
    const diagZ = d / 2 - (d * cut) / 2
    addBox(g, diagLen, glassH, 0.014, diagX, glassY, diagZ, p.glass, [0, Math.PI / 4, 0])
    addBox(g, diagLen, 0.036, 0.034, diagX, h - 0.018, diagZ, p.metalDark, [0, Math.PI / 4, 0])
    addBox(g, diagLen, 0.036, 0.034, diagX, trayH + 0.018, diagZ, p.metalDark, [0, Math.PI / 4, 0])
    // Vertical structural corner framing posts along pentagon vertices
    addBox(g, 0.034, glassH, 0.034, w / 2 - 0.016, glassY, d / 2 - d * cut, p.metalDark)
    addBox(g, 0.034, glassH, 0.034, w / 2 - w * cut, glassY, d / 2 - 0.016, p.metalDark)
    addBox(g, 0.034, glassH, 0.034, w / 2 - 0.016, glassY, -d / 2 + 0.016, p.metalDark)
    addBox(g, 0.034, glassH, 0.034, -w / 2 + 0.016, glassY, d / 2 - 0.016, p.metalDark)
    addCyl(g, 0.011, 0.011, 0.34, diagX + 0.04, h * 0.48, diagZ + 0.04, p.metalChrome, 10)

    // Corner-mounted shower column facing diagonally into stall
    addShowerColumn(g, -w * 0.34, trayH, -d * 0.34, glassH * 0.9, p, Math.PI / 4)
    return g
  },

  'shower-square': (w, h, d, p) => {
    const g = new THREE.Group()
    // Framed compact square glass shower stall with dark matte framing & soap caddy (0.81 x 1.8 x 0.81)
    const trayH = 0.1
    const glassH = h - trayH - 0.02
    const glassY = trayH + glassH / 2
    const frame = 0.028

    // Raised square acrylic shower pan + center chrome drain
    addRoundedRectExtrude(g, w, d, trayH, 0.025, 0, trayH / 2, 0, p.ceramicWhite)
    addCyl(g, 0.04, 0.04, 0.012, 0, trayH + 0.004, 0, p.metalChrome, 14)

    // 4-sided matte black architectural shower frame posts + top/bottom perimeter tracks
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addBox(g, frame, glassH, frame, sx * (w / 2 - frame / 2), glassY, sz * (d / 2 - frame / 2), p.metalDark)
      }
      addBox(g, frame, frame, d, sx * (w / 2 - frame / 2), h - frame / 2, 0, p.metalDark)
      addBox(g, w, frame, frame, 0, h - frame / 2, sx * (d / 2 - frame / 2), p.metalDark)
    }

    // Back solid wall (-Z) & 3 clear glass enclosure sides (with horizontal muntin accent bar)
    addBox(g, w - frame * 2, glassH, 0.02, 0, glassY, -d / 2 + 0.014, p.ceramicMatte)
    addBox(g, w - frame * 2, glassH, 0.012, 0, glassY, d / 2 - 0.014, p.glass)
    addBox(g, 0.012, glassH, d - frame * 2, -w / 2 + 0.014, glassY, 0, p.glass)
    addBox(g, 0.012, glassH, d - frame * 2, w / 2 - 0.014, glassY, 0, p.glass)
    // Door pull handle on front +Z panel
    addBox(g, 0.016, 0.28, 0.036, -w * 0.28, h * 0.48, d / 2 + 0.012, p.metalDark)
    // Interior chrome corner soap shelf & shower column
    addBox(g, 0.22, 0.016, 0.12, w * 0.25, h * 0.52, -d / 2 + 0.08, p.metalChrome)
    addShowerColumn(g, -w * 0.08, trayH, -d / 2 + 0.04, glassH * 0.9, p, 0)
    return g
  },

  'shower-rug': (w, h, d, p) => {
    const g = new THREE.Group()
    // Plush ribbed cotton bath mat (0.77 x 0.03 x 0.48)
    addRoundedRectExtrude(g, w, d, h * 0.52, 0.06, 0, h * 0.26, 0, p.fabricNeutral)
    // Raised stitched border band
    addRoundedRectExtrude(g, w * 0.92, d * 0.86, h * 0.35, 0.045, 0, h * 0.62, 0, p.ceramicMatte)
    // 5 parallel plush tufted ribs across center
    const ribs = 5
    for (let i = 0; i < ribs; i++) {
      const rz = -d * 0.3 + (d * 0.6 * i) / (ribs - 1)
      addRoundedRectExtrude(g, w * 0.82, d * 0.08, h * 0.32, 0.015, 0, h * 0.82, rz, p.fabricAccent)
    }
    return g
  },

  toilet: (w, h, d, p) => {
    const g = new THREE.Group()
    // Classic two-piece porcelain toilet (0.42 x 0.82 x 0.72, cistern at -Z, bowl at +Z)
    const bowlY = h * 0.48
    const bowlZ = d * 0.14
    const tankD = d * 0.28
    const tankZ = -d / 2 + tankD / 2

    // Pedestal foot & sculpted tapered trapway base
    addRoundedRectExtrude(g, w * 0.66, d * 0.68, 0.045, 0.08, 0, 0.0225, 0.02, p.ceramicWhite)
    addCyl(g, w * 0.34, w * 0.26, bowlY * 0.78, 0, bowlY * 0.42, bowlZ - 0.03, p.ceramicWhite, 18)

    // Rounded oval toilet bowl + rim + closed lid & hinge bar
    addSphere(g, 0.5, 0, bowlY * 0.76, bowlZ, p.ceramicWhite, [w * 0.9, bowlY * 0.58, d * 0.62], 18)
    addCyl(g, w * 0.45, w * 0.38, 0.055, 0, bowlY * 0.94, bowlZ, p.ceramicWhite, 20)
    // Seat ring & beveled lid
    addRoundedRectExtrude(g, w * 0.88, d * 0.56, 0.024, 0.14, 0, bowlY + 0.02, bowlZ + 0.01, p.ceramicMatte)
    addRoundedRectExtrude(g, w * 0.86, d * 0.54, 0.026, 0.14, 0, bowlY + 0.044, bowlZ + 0.01, p.ceramicWhite)
    addCyl(g, 0.012, 0.012, w * 0.52, 0, bowlY + 0.04, tankZ + tankD / 2 + 0.02, p.metalChrome, 10, [0, 0, Math.PI / 2])

    // Rear porcelain cistern tank + beveled lid + chrome dual-flush top button
    const tankH = h - bowlY * 0.75
    addRoundedRectExtrude(g, w * 0.96, tankD, tankH - 0.03, 0.04, 0, bowlY * 0.75 + (tankH - 0.03) / 2, tankZ, p.ceramicWhite)
    addRoundedRectExtrude(g, w, tankD * 1.08, 0.036, 0.04, 0, h - 0.018, tankZ, p.ceramicWhite)
    addCyl(g, 0.026, 0.028, 0.016, 0, h + 0.004, tankZ, p.metalChrome, 14)
    return g
  },

  urinal: (w, h, d, p) => {
    const g = new THREE.Group()
    // Wall-mounted porcelain urinal with top chrome flushometer valve (0.4 x 0.65 x 0.35, back at -Z)
    const bodyH = h * 0.78

    // Rear wall mounting flange & sculpted ceramic back-shield
    addRoundedRectExtrude(g, w * 0.9, 0.06, bodyH, 0.08, 0, bodyH / 2, -d / 2 + 0.03, p.ceramicWhite)
    // Contoured side privacy cheek walls
    for (const side of [-1, 1]) {
      addBox(g, 0.045, bodyH * 0.74, d * 0.62, side * (w * 0.42), bodyH * 0.45, -d * 0.12, p.ceramicWhite)
    }
    // Protruding lower catch basin + recessed dark drain + chrome strainer
    addRoundedRectExtrude(g, w * 0.94, d * 0.88, bodyH * 0.28, 0.12, 0, bodyH * 0.18, 0, p.ceramicWhite)
    addCyl(g, 0.036, 0.036, 0.012, 0, bodyH * 0.33, 0.02, p.metalChrome, 14)

    // Top chrome flushometer pipe, valve body & side flush handle
    addCyl(g, 0.018, 0.018, h - bodyH, 0, bodyH + (h - bodyH) / 2, -d * 0.2, p.metalChrome, 12)
    addCyl(g, 0.032, 0.032, 0.065, 0, h - 0.04, -d * 0.2, p.metalChrome, 14)
    addCyl(g, 0.009, 0.009, 0.08, 0.055, h - 0.04, -d * 0.2, p.metalBrushed, 8, [0, 0, Math.PI / 2])
    addCyl(g, 0.026, 0.026, 0.05, 0, h - 0.04, -d / 2 + 0.03, p.metalChrome, 12, [Math.PI / 2, 0, 0])
    return g
  },

  'toilet-brush': (w, h, d, p) => {
    const g = new THREE.Group()
    // Freestanding toilet brush & cylindrical canister caddy (0.13 x 0.4 x 0.13)
    const r = Math.min(w, d) * 0.48
    const caddyH = h * 0.42

    // Non-slip rubber base ring + weighted ceramic/steel canister holder
    addCyl(g, r * 0.96, r, 0.016, 0, 0.008, 0, p.rubberBlack, 18)
    addCyl(g, r * 0.94, r * 0.96, caddyH, 0, 0.016 + caddyH / 2, 0, p.ceramicWhite, 20)
    // Tapered stainless splash-guard lid collar
    addCyl(g, r * 0.34, r * 0.95, 0.032, 0, 0.016 + caddyH + 0.016, 0, p.metalChrome, 18)
    // Vertical brushed stainless brush handle rod + rounded grip cap
    const rodH = h - caddyH - 0.045
    addCyl(g, 0.01, 0.01, rodH, 0, caddyH + 0.032 + rodH / 2, 0, p.metalBrushed, 12)
    addCyl(g, 0.015, 0.012, 0.065, 0, h - 0.034, 0, p.metalDark, 12)
    addSphere(g, 0.015, 0, h - 0.006, 0, p.metalChrome, undefined, 10)
    return g
  },

  'toilet-paper': (w, h, d, p) => {
    const g = new THREE.Group()
    // Wall-mounted chrome toilet paper holder with plump white roll & draped sheet (0.26 x 0.27 x 0.24)
    const rollR = Math.min(d * 0.36, h * 0.32)
    const rollW = w * 0.68
    const spindleY = h * 0.66
    const spindleZ = d * 0.08

    // Wall rosette mounting plate at -Z + cantilevered L-arm + horizontal spindle
    addCyl(g, 0.036, 0.038, 0.016, -w * 0.38, spindleY, -d / 2 + 0.008, p.metalChrome, 14, [Math.PI / 2, 0, 0])
    addCyl(g, 0.01, 0.01, d * 0.58, -w * 0.38, spindleY, -d / 2 + d * 0.29, p.metalChrome, 10, [Math.PI / 2, 0, 0])
    addCyl(g, 0.01, 0.01, w * 0.84, 0.02, spindleY, spindleZ, p.metalChrome, 10, [0, 0, Math.PI / 2])
    addSphere(g, 0.016, w * 0.44, spindleY, spindleZ, p.metalChrome, undefined, 10)

    // Plump white toilet paper roll + cardboard inner core
    addCyl(g, rollR, rollR, rollW, 0.04, spindleY, spindleZ, p.ceramicWhite, 22, [0, 0, Math.PI / 2])
    addCyl(g, rollR * 0.32, rollR * 0.32, rollW + 0.004, 0.04, spindleY, spindleZ, p.barkBrown, 14, [0, 0, Math.PI / 2])

    // Short draped paper tail sheet hanging smoothly down the front (+Z)
    addBox(g, rollW * 0.98, h * 0.48, 0.008, 0.04, spindleY - h * 0.24, spindleZ + rollR - 0.004, p.ceramicWhite)
    return g
  },

  'washing-machine': (w, h, d, p) => {
    const g = new THREE.Group()
    // Front-loading washing machine (0.6 x 0.86 x 0.53)
    const footH = 0.024
    const topH = 0.032
    const bodyH = h - footH - topH
    const bodyY = footH + bodyH / 2

    addFourLegs(g, w * 0.88, d * 0.84, footH, 0.018, 0.04, p.rubberBlack, 1)
    // Enameled white cabinet & overhanging top worktop lid
    addBox(g, w, bodyH, d * 0.94, 0, bodyY, -d * 0.02, p.paintWhite)
    addRoundedRectExtrude(g, w, d, topH, 0.016, 0, h - topH / 2, 0, p.ceramicWhite)

    // Upper control fascia bar: left detergent drawer, center rotary dial, right LED screen (cleanly proud)
    const ctrlH = bodyH * 0.18
    const ctrlY = h - topH - ctrlH / 2
    addBox(g, w * 0.98, ctrlH, 0.022, 0, ctrlY, d * 0.464, p.ceramicMatte)
    // Detergent pull-out drawer outline + slot handle
    addBox(g, w * 0.28, ctrlH * 0.78, 0.016, -w * 0.32, ctrlY, d * 0.482, p.ceramicWhite)
    addBox(g, w * 0.16, 0.014, 0.018, -w * 0.32, ctrlY + ctrlH * 0.18, d * 0.494, p.metalBrushed)
    // Center chrome rotary program selector dial
    addCyl(g, ctrlH * 0.3, ctrlH * 0.34, 0.036, 0, ctrlY, d * 0.492, p.metalChrome, 16, [Math.PI / 2, 0, 0])
    // Right dark LED display panel + glowing green indicator
    addBox(g, w * 0.28, ctrlH * 0.62, 0.016, w * 0.31, ctrlY, d * 0.482, p.plasticDark)
    addBox(g, w * 0.12, ctrlH * 0.24, 0.012, w * 0.31, ctrlY, d * 0.494, p.emissiveGreen)

    // Iconic front circular porthole door (cleanly stepped proud layers: bezel -> dark boot -> drum -> glass)
    const drumY = footH + bodyH * 0.44
    const doorR = Math.min(w * 0.34, bodyH * 0.32)
    addCyl(g, doorR, doorR * 1.04, 0.045, 0, drumY, d * 0.478, p.metalChrome, 26, [Math.PI / 2, 0, 0])
    addCyl(g, doorR * 0.78, doorR * 0.78, 0.024, 0, drumY, d * 0.494, p.metalDark, 22, [Math.PI / 2, 0, 0])
    addTorus(g, doorR * 0.9, 0.022, 0, drumY, d * 0.506, p.metalDark)
    addSphere(g, doorR * 0.75, 0, drumY, d * 0.505, p.glass, [1, 1, 0.26], 18)
    // Side door latch handle
    addBox(g, 0.028, 0.09, 0.028, doorR * 0.88, drumY, d * 0.514, p.plasticDark)
    // Lower right filter service flap
    addBox(g, 0.1, 0.075, 0.014, w * 0.34, footH + 0.06, d * 0.464, p.ceramicMatte)
    return g
  },
}
