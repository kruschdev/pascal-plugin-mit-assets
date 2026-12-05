/**
 * Clean-room MIT parametric 3D CAD builders for Furniture, Seating, Beds, Tables,
 * Desks, Storage, Soft Goods, Mirrors, Art, Fireplaces, Interior Lighting & Laundry.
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
// Internal geometry helpers (pure Three.js, zero global cached materials)
// ---------------------------------------------------------------------------

function addSplayedFourLegs(
  g: THREE.Group,
  w: number,
  d: number,
  legH: number,
  rTop: number,
  rBot: number,
  insetX: number,
  insetZ: number,
  mat: THREE.Material,
  splay = 0.08,
): void {
  const sx = Math.max(0.02, w / 2 - insetX)
  const sz = Math.max(0.02, d / 2 - insetZ)
  const corners: [number, number][] = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]
  for (const [cx, cz] of corners) {
    addCyl(
      g,
      rTop,
      rBot,
      legH,
      cx * sx,
      legH / 2,
      cz * sz,
      mat,
      10,
      [cz * splay, 0, -cx * splay],
    )
  }
}

function addThrowPillow(
  g: THREE.Group,
  x: number,
  y: number,
  z: number,
  pw: number,
  ph: number,
  pd: number,
  rotY: number,
  mat: THREE.Material,
): void {
  const pillow = addSphere(g, 0.5, x, y, z, mat, [pw, ph, pd], 12)
  pillow.rotation.set(-0.18, rotY, 0.06)
}

function buildSofaFamily(
  w: number,
  h: number,
  d: number,
  p: MaterialPalette,
  opts: {
    seats: number
    upholstery: THREE.Material
    pillowMat: THREE.Material
    legMat: THREE.Material
    armW: number
    lowModern?: boolean
    tufted?: boolean
  },
): THREE.Group {
  const g = new THREE.Group()
  const legH = h * (opts.lowModern ? 0.16 : 0.18)
  const baseH = h * 0.15
  const seatH = h * 0.18
  const seatY = legH + baseH + seatH / 2
  const armW = Math.min(opts.armW, w * 0.16)
  const armH = h * (opts.lowModern ? 0.54 : 0.58)
  const backT = d * 0.2
  const innerW = Math.max(0.2, w - armW * 2)

  // Tapered legs
  addSplayedFourLegs(g, w, d, legH, 0.026, 0.017, armW * 0.55, d * 0.14, opts.legMat, 0.07)

  // Under-frame wood/metal plinth rail
  addRoundedRectExtrude(g, w * 0.96, d * 0.92, baseH, 0.03, 0, legH + baseH / 2, 0, opts.upholstery)
  addBox(g, w * 0.92, baseH * 0.26, d * 0.86, 0, legH + baseH * 0.12, 0, opts.legMat)

  // Armrests (left & right) with padded top rail
  for (const side of [-1, 1]) {
    const ax = side * (w / 2 - armW / 2)
    addRoundedRectExtrude(g, armW, d * 0.94, armH, 0.04, ax, legH + armH / 2, 0, opts.upholstery)
    addCyl(
      g,
      armW * 0.44,
      armW * 0.44,
      d * 0.9,
      ax,
      legH + armH,
      0,
      opts.upholstery,
      12,
      [Math.PI / 2, 0, 0],
    )
  }

  // Structural back frame
  const backFrameH = h - legH
  addRoundedRectExtrude(
    g,
    w * 0.98,
    backT,
    backFrameH * 0.84,
    0.04,
    0,
    legH + backFrameH * 0.42,
    -d / 2 + backT / 2,
    opts.upholstery,
  )

  // Seat cushions & back cushions
  const gap = 0.016
  const cushionW = (innerW - gap * (opts.seats + 1)) / opts.seats
  const seatD = d - backT * 0.95
  const backCushionH = h - (legH + baseH + seatH * 0.7)
  const backCushionD = d * 0.19

  for (let i = 0; i < opts.seats; i++) {
    const cx = -innerW / 2 + gap + cushionW / 2 + i * (cushionW + gap)
    addRoundedRectExtrude(
      g,
      cushionW,
      seatD,
      seatH,
      0.045,
      cx,
      seatY,
      backT * 0.42,
      opts.upholstery,
    )
    // Back cushion slightly reclined
    const bc = addRoundedRectExtrude(
      g,
      cushionW * 0.96,
      backCushionD,
      backCushionH * 0.92,
      0.05,
      cx,
      legH + baseH + seatH * 0.68 + backCushionH * 0.44,
      -d / 2 + backT + backCushionD * 0.42,
      opts.upholstery,
    )
    bc.rotation.x = -0.14

    if (opts.tufted) {
      // Subtle leather button tufts on backrest
      for (const bx of [-cushionW * 0.22, cushionW * 0.22]) {
        addSphere(
          g,
          0.015,
          cx + bx,
          legH + baseH + seatH + backCushionH * 0.42,
          -d / 2 + backT + backCushionD * 0.88,
          p.metalDark,
          [1, 1, 0.5],
          8,
        )
      }
    }
  }

  // Accent throw pillows resting cleanly in front of the reclined backrest cushions (zero clipping)
  const pillowY = seatY + seatH * 0.55 + h * 0.12
  const pillowZ = -d / 2 + backT + backCushionD + 0.085
  addThrowPillow(g, -innerW / 2 + 0.17, pillowY, pillowZ, 0.25, 0.25, 0.095, 0.32, opts.pillowMat)
  if (opts.seats >= 2) {
    addThrowPillow(g, innerW / 2 - 0.17, pillowY, pillowZ, 0.25, 0.25, 0.095, -0.32, opts.pillowMat)
  }

  return g
}

function buildFiveStarCasterBase(
  g: THREE.Group,
  radius: number,
  hubY: number,
  mat: THREE.Material,
  wheelMat: THREE.Material,
): void {
  addCyl(g, 0.036, 0.042, 0.055, 0, hubY, 0, mat, 14)
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5
    const armLen = radius - 0.03
    const mx = Math.sin(angle) * (armLen / 2)
    const mz = Math.cos(angle) * (armLen / 2)
    const arm = addBox(g, 0.032, 0.024, armLen, mx, hubY - 0.015, mz, mat)
    arm.rotation.set(0.08, angle, 0)
    const wx = Math.sin(angle) * (radius - 0.02)
    const wz = Math.cos(angle) * (radius - 0.02)
    addCyl(g, 0.012, 0.012, 0.028, wx, 0.044, wz, mat, 8)
    addCyl(g, 0.026, 0.026, 0.032, wx, 0.026, wz, wheelMat, 12, [0, angle, Math.PI / 2])
  }
}

function buildBed(
  w: number,
  h: number,
  d: number,
  p: MaterialPalette,
  isDouble: boolean,
): THREE.Group {
  const g = new THREE.Group()
  const legH = h * 0.18
  const railH = h * 0.2
  const railT = 0.045
  const hbT = 0.07
  const mattressH = h * 0.28
  const mattressY = legH + railH * 0.6 + mattressH / 2

  // Corner legs
  addFourLegs(g, w * 0.94, d * 0.96, legH, 0.034, 0.06, p.woodDark, 0.78)

  // Perimeter bed frame rails
  addBox(g, w, railH, railT, 0, legH + railH / 2, d / 2 - railT / 2, p.woodWarm)
  addBox(g, railT, railH, d - hbT, -w / 2 + railT / 2, legH + railH / 2, hbT / 2, p.woodWarm)
  addBox(g, railT, railH, d - hbT, w / 2 - railT / 2, legH + railH / 2, hbT / 2, p.woodWarm)
  addBox(g, w - railT * 2, 0.03, d - hbT - railT, 0, legH + railH * 0.35, hbT / 2, p.woodLight)

  // Slatted / framed headboard at -Z
  const hbY = legH + (h - legH) / 2
  const hbH = h - legH
  addBox(g, 0.06, hbH, hbT, -w / 2 + 0.03, hbY, -d / 2 + hbT / 2, p.woodDark)
  addBox(g, 0.06, hbH, hbT, w / 2 - 0.03, hbY, -d / 2 + hbT / 2, p.woodDark)
  addBox(g, w, 0.055, hbT * 1.08, 0, h - 0.028, -d / 2 + hbT / 2, p.woodDark)
  addBox(g, w - 0.12, hbH * 0.34, hbT * 0.72, 0, legH + hbH * 0.17, -d / 2 + hbT / 2, p.woodWarm)
  const slatCount = isDouble ? 9 : 6
  const innerSpan = w - 0.16
  for (let i = 0; i < slatCount; i++) {
    const sx = -innerSpan / 2 + (innerSpan / (slatCount - 1)) * i
    addBox(g, 0.045, hbH * 0.62, hbT * 0.55, sx, legH + hbH * 0.66, -d / 2 + hbT / 2, p.woodWarm)
  }

  // Thick rounded mattress
  const matW = w - railT * 2.1
  const matD = d - hbT - railT * 1.6
  const matZ = hbT * 0.45
  addRoundedRectExtrude(g, matW, matD, mattressH, 0.07, 0, mattressY, matZ, p.ceramicWhite)

  // Folded duvet / comforter cleanly raised proud of mattress top (zero coplanar Z-fighting)
  const duvetD = matD * 0.66
  const duvetH = mattressH * 0.36
  const duvetZ = matZ + (matD - duvetD) / 2 + 0.014
  const duvetY = mattressY + mattressH * 0.5 + duvetH * 0.42
  addRoundedRectExtrude(g, matW + 0.05, duvetD, duvetH, 0.06, 0, duvetY, duvetZ, p.fabricAccent)
  // Folded cuff collar proudly layered above duvet
  const cuffH = mattressH * 0.24
  addRoundedRectExtrude(
    g,
    matW + 0.058,
    duvetD * 0.18,
    cuffH,
    0.05,
    0,
    duvetY + duvetH * 0.5 + cuffH * 0.36,
    duvetZ - duvetD * 0.4,
    p.fabricNeutral,
  )

  // Pillows at head end
  const pillowY = mattressY + mattressH * 0.62
  const pillowZ = -d / 2 + hbT + 0.26
  if (isDouble) {
    for (const side of [-1, 1]) {
      addSphere(g, 0.5, side * (matW * 0.24), pillowY, pillowZ, p.ceramicWhite, [matW * 0.42, 0.12, 0.34], 14)
      addSphere(
        g,
        0.5,
        side * (matW * 0.22),
        pillowY + 0.03,
        pillowZ + 0.16,
        p.fabricNeutral,
        [matW * 0.32, 0.11, 0.18],
        12,
      )
    }
  } else {
    addSphere(g, 0.5, 0, pillowY, pillowZ, p.ceramicWhite, [matW * 0.68, 0.12, 0.34], 14)
    addCyl(
      g,
      0.065,
      0.065,
      matW * 0.58,
      0,
      pillowY + 0.02,
      pillowZ + 0.19,
      p.fabricNeutral,
      12,
      [0, 0, Math.PI / 2],
    )
  }

  return g
}

// ---------------------------------------------------------------------------
// 49 Furniture, Seating, Beds, Tables, Storage, Soft Goods, Lighting & Home Builders
// ---------------------------------------------------------------------------

export const FURNITURE_BUILDERS: Record<string, SlugBuilderFn> = {
  // ========================= SEATING (11) =========================
  sofa: (w, h, d, p) =>
    buildSofaFamily(w, h, d, p, {
      seats: 3,
      upholstery: p.fabricNeutral,
      pillowMat: p.fabricAccent,
      legMat: p.woodDark,
      armW: Math.max(0.14, w * 0.095),
    }),

  'couch-medium': (w, h, d, p) =>
    buildSofaFamily(w, h, d, p, {
      seats: 2,
      upholstery: p.fabricAccent,
      pillowMat: p.fabricNeutral,
      legMat: p.woodWarm,
      armW: Math.max(0.13, w * 0.105),
    }),

  'couch-small': (w, h, d, p) =>
    buildSofaFamily(w, h, d, p, {
      seats: 2,
      upholstery: p.fabricNeutral,
      pillowMat: p.terracotta,
      legMat: p.woodWarm,
      armW: Math.max(0.11, w * 0.11),
    }),

  'my-leather-couch-modp80ha': (w, h, d, p) =>
    buildSofaFamily(w, h, d, p, {
      seats: 3,
      upholstery: p.leatherDark,
      pillowMat: p.custom(0x7c4a2d, 0.45, 0.04),
      legMat: p.metalDark,
      armW: Math.max(0.12, w * 0.09),
      lowModern: true,
      tufted: true,
    }),

  'livingroom-chair': (w, h, d, p) =>
    buildSofaFamily(w, h, d, p, {
      seats: 1,
      upholstery: p.fabricAccent,
      pillowMat: p.fabricNeutral,
      legMat: p.woodDark,
      armW: Math.max(0.12, w * 0.14),
    }),

  'lounge-chair': (w, h, d, p) => {
    const g = new THREE.Group()
    // Eames-inspired bentwood lounge chair + matching angled ottoman (fits 0.68 x 1.03 x 1.26)
    const chairZ = -d * 0.17
    const ottomanZ = d * 0.34
    const baseR = Math.min(w * 0.42, 0.3)

    // 5-star chrome swivel base for chair
    const chairHub = new THREE.Group()
    chairHub.position.set(0, 0, chairZ)
    buildFiveStarCasterBase(chairHub, baseR, 0.12, p.metalChrome, p.rubberBlack)
    addCyl(chairHub, 0.026, 0.032, 0.24, 0, 0.24, 0, p.metalDark, 12)
    g.add(chairHub)

    // Reclined plywood lower seat shell + leather cushion
    const seatShell = addRoundedRectExtrude(g, w * 0.92, d * 0.44, 0.045, 0.08, 0, h * 0.34, chairZ + 0.02, p.woodWarm)
    seatShell.rotation.x = -0.18
    const seatCush = addRoundedRectExtrude(g, w * 0.84, d * 0.4, 0.1, 0.07, 0, h * 0.41, chairZ + 0.03, p.leatherDark)
    seatCush.rotation.x = -0.18

    // Reclined lower & upper backrest shells + leather pads
    const midBack = addRoundedRectExtrude(g, w * 0.88, 0.045, h * 0.34, 0.06, 0, h * 0.58, chairZ - d * 0.2, p.woodWarm)
    midBack.rotation.x = -0.34
    const midPad = addRoundedRectExtrude(g, w * 0.8, 0.09, h * 0.3, 0.05, 0, h * 0.59, chairZ - d * 0.16, p.leatherDark)
    midPad.rotation.x = -0.34

    const headShell = addRoundedRectExtrude(g, w * 0.78, 0.045, h * 0.26, 0.06, 0, h * 0.86, chairZ - d * 0.28, p.woodWarm)
    headShell.rotation.x = -0.26
    const headPad = addRoundedRectExtrude(g, w * 0.72, 0.09, h * 0.23, 0.05, 0, h * 0.87, chairZ - d * 0.24, p.leatherDark)
    headPad.rotation.x = -0.26

    // Curved leather armrests + metal spine connectors
    for (const side of [-1, 1]) {
      const arm = addRoundedRectExtrude(g, 0.095, d * 0.34, 0.07, 0.04, side * (w * 0.44), h * 0.52, chairZ - 0.02, p.leatherDark)
      arm.rotation.x = -0.15
      addBox(g, 0.024, h * 0.32, 0.024, side * (w * 0.24), h * 0.72, chairZ - d * 0.27, p.metalDark, [-0.3, 0, 0])
    }

    // Matching ottoman footstool at +Z
    const ottR = Math.min(w * 0.32, 0.23)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4
      addBox(
        g,
        0.024,
        0.02,
        ottR * 1.6,
        Math.sin(a) * ottR * 0.45,
        0.05,
        ottomanZ + Math.cos(a) * ottR * 0.45,
        p.metalChrome,
        [0, a, 0],
      )
    }
    addCyl(g, 0.022, 0.028, 0.22, 0, 0.16, ottomanZ, p.metalDark, 12)
    addRoundedRectExtrude(g, w * 0.72, d * 0.32, 0.04, 0.06, 0, 0.29, ottomanZ, p.woodWarm)
    addRoundedRectExtrude(g, w * 0.68, d * 0.3, 0.1, 0.06, 0, 0.36, ottomanZ, p.leatherDark)
    return g
  },

  'bean-bag': (w, h, d, p) => {
    const g = new THREE.Group()
    // Soft slumped matte-fabric lounge bean-bag pouf (no metal ring, no onion point, ultra-matte upholstery)
    const matteFabric = p.custom(0x526b82, 0.95, 0.0)
    const rx = w * 0.49
    const rz = d * 0.49
    const geo = new THREE.SphereGeometry(1, 32, 24)
    const pos = geo.attributes.position!
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i)
      const vy = pos.getY(i)
      const vz = pos.getZ(i)
      const t = (vy + 1) * 0.5
      // Wide slumped cushion base tapering gently to a broad soft rounded backrest crown (not pointy!)
      const radialScale = t < 0.25 ? 0.84 + (t / 0.25) * 0.18 : 1.02 - Math.pow((t - 0.25) / 0.75, 1.8) * 0.38
      // Cozy reclined seat scoop indentation on front-upper (+Z) slope
      const seatDip = vz > 0.05 && t > 0.2 && t < 0.88 ? Math.sin(((t - 0.2) / 0.68) * Math.PI) * Math.pow(vz, 0.85) * 0.34 : 0
      // Gentle rear backrest lean (-Z)
      const backLeanZ = -Math.pow(t, 1.4) * 0.22
      const yOut = Math.pow(t, 1.08) * h * 0.96 - seatDip * h * 0.42
      pos.setXYZ(i, vx * rx * radialScale, Math.max(0.002, yOut), (vz * radialScale + backLeanZ) * rz)
    }
    geo.computeVertexNormals()
    const nrm = geo.attributes.normal!
    for (let i = 0; i < nrm.count; i++) {
      const nx = nrm.getX(i)
      const ny = nrm.getY(i)
      const nz = nrm.getZ(i)
      const len = Math.hypot(nx, ny, nz)
      if (!Number.isFinite(len) || len < 1e-6) {
        nrm.setXYZ(i, 0, -1, 0)
      } else if (Math.abs(len - 1) > 1e-4) {
        nrm.setXYZ(i, nx / len, ny / len, nz / len)
      }
    }
    g.add(new THREE.Mesh(geo, matteFabric))
    // Subtle soft fabric seat bolster cushion, stitched fabric label tab & top cloth grab loop
    addSphere(g, 1, 0, h * 0.24, d * 0.18, matteFabric, [rx * 0.76, h * 0.22, rz * 0.56], 18)
    addTorus(g, 0.032, 0.009, 0, h * 0.94, -d * 0.16, p.fabricNeutral, [0.3, Math.PI / 2, 0])
    addBox(g, 0.04, 0.015, 0.02, rx * 0.82, h * 0.22, d * 0.15, p.fabricNeutral)
    return g
  },

  'dining-chair': (w, h, d, p) => {
    const g = new THREE.Group()
    const seatY = h * 0.51
    const legR = 0.02
    const insetX = w * 0.14
    const insetZ = d * 0.14

    // Front tapered legs
    for (const side of [-1, 1]) {
      addCyl(g, legR, legR * 0.72, seatY, side * (w / 2 - insetX), seatY / 2, d / 2 - insetZ, p.woodWarm, 10, [0.06, 0, -side * 0.05])
      // Rear continuous stiles extending up into backrest
      addCyl(g, legR, legR * 0.75, seatY, side * (w / 2 - insetX), seatY / 2, -d / 2 + insetZ, p.woodWarm, 10, [-0.07, 0, -side * 0.04])
      addCyl(
        g,
        legR * 0.85,
        legR,
        h - seatY,
        side * (w / 2 - insetX),
        seatY + (h - seatY) / 2,
        -d / 2 + insetZ - 0.03,
        p.woodWarm,
        10,
        [-0.12, 0, 0],
      )
      // Side stretchers
      addCyl(g, 0.011, 0.011, d - insetZ * 2, side * (w / 2 - insetX), seatY * 0.36, 0, p.woodWarm, 8, [Math.PI / 2, 0, 0])
    }
    // Cross H-stretcher
    addCyl(g, 0.011, 0.011, w - insetX * 2, 0, seatY * 0.36, 0, p.woodWarm, 8, [0, 0, Math.PI / 2])

    // Wood apron & upholstered seat cushion
    addRoundedRectExtrude(g, w * 0.94, d * 0.88, 0.036, 0.04, 0, seatY, 0.02, p.woodWarm)
    addRoundedRectExtrude(g, w * 0.88, d * 0.82, 0.042, 0.05, 0, seatY + 0.036, 0.02, p.fabricNeutral)

    // Backrest crest rail + mid rail + vertical spindles
    addRoundedRectExtrude(g, w * 0.92, 0.036, h * 0.12, 0.02, 0, h - h * 0.06, -d / 2 + insetZ - 0.05, p.woodWarm)
    addBox(g, w - insetX * 2, 0.032, 0.026, 0, seatY + (h - seatY) * 0.42, -d / 2 + insetZ - 0.02, p.woodWarm)
    for (let i = -1; i <= 1; i++) {
      addCyl(
        g,
        0.009,
        0.009,
        (h - seatY) * 0.78,
        i * (w * 0.19),
        seatY + (h - seatY) * 0.46,
        -d / 2 + insetZ - 0.03,
        p.woodWarm,
        8,
        [-0.12, 0, 0],
      )
    }
    return g
  },

  'office-chair': (w, h, d, p) => {
    const g = new THREE.Group()
    const baseR = Math.min(w, d) * 0.47
    const seatY = h * 0.42

    // 5-star caster base + pneumatic lift
    buildFiveStarCasterBase(g, baseR, 0.11, p.metalDark, p.rubberBlack)
    addCyl(g, 0.026, 0.034, seatY - 0.12, 0, 0.11 + (seatY - 0.12) / 2, 0, p.metalChrome, 14)
    // Under-seat tilt control box + adjustment lever
    addBox(g, 0.18, 0.055, 0.2, 0, seatY - 0.04, 0, p.plasticDark)
    addCyl(g, 0.008, 0.008, 0.14, 0.14, seatY - 0.045, 0.02, p.metalChrome, 8, [0, 0, Math.PI / 2])

    // Cushioned contoured seat pan
    addRoundedRectExtrude(g, w * 0.78, d * 0.72, 0.032, 0.06, 0, seatY, 0.02, p.plasticDark)
    addRoundedRectExtrude(g, w * 0.76, d * 0.7, 0.072, 0.06, 0, seatY + 0.045, 0.02, p.leatherDark)

    // Spine bracket & high ergonomic backrest + headrest
    addBox(g, 0.08, 0.036, d * 0.36, 0, seatY - 0.02, -d * 0.18, p.metalDark)
    addBox(g, 0.075, h * 0.38, 0.035, 0, seatY + h * 0.18, -d * 0.34, p.metalDark, [-0.1, 0, 0])
    const back = addRoundedRectExtrude(g, w * 0.72, 0.075, h * 0.42, 0.06, 0, seatY + h * 0.29, -d * 0.28, p.leatherDark)
    back.rotation.x = -0.1
    // Lumbar pad
    addRoundedRectExtrude(g, w * 0.56, 0.045, 0.12, 0.04, 0, seatY + h * 0.16, -d * 0.24, p.fabricAccent)
    // Headrest
    const head = addRoundedRectExtrude(g, w * 0.42, 0.065, h * 0.12, 0.04, 0, h - h * 0.07, -d * 0.29, p.leatherDark)
    head.rotation.x = 0.08

    // T-shaped adjustable armrests
    for (const side of [-1, 1]) {
      const ax = side * (w * 0.43)
      addBox(g, 0.032, h * 0.18, 0.036, ax, seatY + h * 0.08, 0.02, p.metalDark)
      addBox(g, 0.08, 0.026, 0.032, side * (w * 0.38), seatY - 0.01, 0.02, p.metalDark)
      addRoundedRectExtrude(g, 0.075, d * 0.38, 0.028, 0.02, ax, seatY + h * 0.17, 0.04, p.rubberBlack)
    }
    return g
  },

  'herman-miller-aeron-mo8x36k9': (w, h, d, p) => {
    const g = new THREE.Group()
    const baseR = Math.min(w, d) * 0.47
    const seatY = h * 0.44
    const meshMat = p.custom(0x30343a, 0.72, 0.12)

    // Polished graphite/aluminum 5-star base & pneumatic cylinder
    buildFiveStarCasterBase(g, baseR, 0.11, p.metalBrushed, p.rubberBlack)
    addCyl(g, 0.024, 0.032, seatY - 0.14, 0, 0.11 + (seatY - 0.14) / 2, 0, p.metalDark, 14)
    // Iconic rounded Aeron tilt housing under seat
    addRoundedRectExtrude(g, 0.2, 0.24, 0.07, 0.04, 0, seatY - 0.045, -0.02, p.plasticDark)

    // Sculpted Pellicle outer seat frame + recessed taut mesh center
    addRoundedRectExtrude(g, w * 0.76, d * 0.72, 0.052, 0.09, 0, seatY, 0.03, p.metalDark)
    addRoundedRectExtrude(g, w * 0.64, d * 0.6, 0.056, 0.07, 0, seatY + 0.004, 0.03, meshMat)

    // Signature curved wishbone spine + PostureFit SL Y-lumbar support
    addBox(g, 0.06, 0.045, d * 0.34, 0, seatY - 0.03, -d * 0.18, p.metalBrushed)
    addCyl(g, 0.026, 0.032, h * 0.34, 0, seatY + h * 0.14, -d * 0.32, p.metalBrushed, 10, [-0.16, 0, 0])
    for (const side of [-1, 1]) {
      addBox(g, 0.035, 0.14, 0.024, side * 0.08, seatY + h * 0.2, -d * 0.31, p.plasticDark, [-0.14, 0, side * 0.28])
    }

    // Iconic wide arched outer backrest rim + translucent-look dark mesh membrane + horizontal ribs
    const backY = seatY + h * 0.3
    const backZ = -d * 0.27
    const backH = h * 0.52
    const backW = w * 0.74
    // Left, right, top & bottom arched frame rails
    addBox(g, 0.04, backH, 0.036, -backW / 2 + 0.02, backY, backZ, p.metalDark, [-0.12, 0, 0.05])
    addBox(g, 0.04, backH, 0.036, backW / 2 - 0.02, backY, backZ, p.metalDark, [-0.12, 0, -0.05])
    addRoundedRectExtrude(g, backW * 0.92, 0.036, 0.048, 0.02, 0, backY + backH * 0.48, backZ - 0.03, p.metalDark)
    addRoundedRectExtrude(g, backW * 0.84, 0.036, 0.045, 0.02, 0, backY - backH * 0.44, backZ + 0.03, p.metalDark)
    // Inner Pellicle mesh membrane
    const meshBack = addRoundedRectExtrude(g, backW * 0.84, 0.018, backH * 0.88, 0.06, 0, backY, backZ, meshMat)
    meshBack.rotation.x = -0.12

    // Adjustable Aeron armrests with wide soft vinyl pads
    for (const side of [-1, 1]) {
      const ax = side * (w * 0.43)
      addBox(g, 0.034, h * 0.17, 0.04, ax, seatY + h * 0.08, -0.03, p.metalBrushed)
      addBox(g, 0.09, 0.03, 0.034, side * (w * 0.38), seatY, -0.03, p.metalBrushed)
      addRoundedRectExtrude(g, 0.085, d * 0.38, 0.032, 0.03, ax, seatY + h * 0.17, 0.02, p.rubberBlack)
    }
    return g
  },

  stool: (w, h, d, p) => {
    const g = new THREE.Group()
    // Tall counter/bar stool with backrest (0.52 x 1.16 x 0.55)
    const seatY = h * 0.65
    const insetX = w * 0.15
    const insetZ = d * 0.15

    // 4 tall splayed tapered legs
    addSplayedFourLegs(g, w, d, seatY, 0.02, 0.015, insetX, insetZ, p.woodDark, 0.06)

    // 4-sided chrome footrest rail at ~24% height
    const footY = h * 0.24
    const fw = w - insetX * 1.9
    const fd = d - insetZ * 1.9
    addCyl(g, 0.01, 0.01, fw, 0, footY, fd / 2, p.metalChrome, 8, [0, 0, Math.PI / 2])
    addCyl(g, 0.01, 0.01, fw, 0, footY, -fd / 2, p.metalChrome, 8, [0, 0, Math.PI / 2])
    addCyl(g, 0.01, 0.01, fd, -fw / 2, footY, 0, p.metalChrome, 8, [Math.PI / 2, 0, 0])
    addCyl(g, 0.01, 0.01, fd, fw / 2, footY, 0, p.metalChrome, 8, [Math.PI / 2, 0, 0])

    // Molded seat base + upholstered cushion
    addRoundedRectExtrude(g, w * 0.88, d * 0.84, 0.038, 0.06, 0, seatY, 0.01, p.woodWarm)
    addRoundedRectExtrude(g, w * 0.84, d * 0.78, 0.062, 0.06, 0, seatY + 0.044, 0.01, p.leatherDark)

    // Backrest uprights & curved padded backrest
    const backH = h - seatY
    for (const side of [-1, 1]) {
      addCyl(g, 0.016, 0.018, backH * 0.9, side * (w * 0.32), seatY + backH * 0.45, -d * 0.36, p.woodDark, 10, [-0.1, 0, 0])
    }
    const backPad = addRoundedRectExtrude(
      g,
      w * 0.84,
      0.055,
      backH * 0.48,
      0.05,
      0,
      h - backH * 0.28,
      -d * 0.38,
      p.leatherDark,
    )
    backPad.rotation.x = -0.1
    return g
  },

  // ========================= BEDS (3) =========================
  'double-bed': (w, h, d, p) => buildBed(w, h, d, p, true),

  'single-bed': (w, h, d, p) => buildBed(w, h, d, p, false),

  bunkbed: (w, h, d, p) => {
    const g = new THREE.Group()
    // Length along X (w=1.65), depth along Z (d=0.99), height h=1.55
    const post = 0.065
    const lowerY = h * 0.22
    const upperY = h * 0.7
    const matH = h * 0.11

    // 4 full-height corner posts
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addBox(g, post, h, post, sx * (w / 2 - post / 2), h / 2, sz * (d / 2 - post / 2), p.woodWarm)
        addBox(g, post * 1.18, 0.03, post * 1.18, sx * (w / 2 - post / 2), h - 0.015, sz * (d / 2 - post / 2), p.woodDark)
      }
      // End head/foot rail slats for both bunks
      for (const railY of [lowerY + 0.16, upperY + 0.18, upperY + 0.3]) {
        addBox(g, 0.032, 0.06, d - post * 2, sx * (w / 2 - post / 2), railY, 0, p.woodWarm)
      }
    }

    // Lower & Upper bed decks + mattresses + blankets + pillows
    for (const [idx, bunkY] of [lowerY, upperY].entries()) {
      addBox(g, w - post * 1.2, 0.08, 0.032, 0, bunkY, d / 2 - post / 2, p.woodWarm)
      addBox(g, w - post * 1.2, 0.08, 0.032, 0, bunkY, -d / 2 + post / 2, p.woodWarm)
      addBox(g, w - post * 2, 0.028, d - post * 2, 0, bunkY - 0.01, 0, p.woodLight)
      // Mattress
      addRoundedRectExtrude(g, w - post * 2.2, d - post * 2.2, matH, 0.05, 0, bunkY + matH / 2 + 0.01, 0, p.ceramicWhite)
      // Duvet over right 65% (cleanly raised proud above mattress top, zero Z-fighting)
      const duvetH = matH * 0.36
      addRoundedRectExtrude(
        g,
        (w - post * 2.2) * 0.65,
        d - post * 2.02,
        duvetH,
        0.04,
        w * 0.14,
        bunkY + matH + duvetH * 0.45 + 0.014,
        0,
        idx === 0 ? p.fabricAccent : p.paintBlue,
      )
      // Pillow at -X end
      addSphere(
        g,
        0.5,
        -w / 2 + post + 0.22,
        bunkY + matH + 0.04,
        0,
        p.fabricNeutral,
        [0.3, 0.1, d * 0.56],
        12,
      )
    }

    // Upper safety guardrails (full back rail + partial front rail leaving ladder gap)
    addBox(g, w - post * 2, 0.055, 0.028, 0, upperY + 0.28, -d / 2 + post / 2, p.woodDark)
    addBox(g, w - post * 2, 0.045, 0.028, 0, upperY + 0.16, -d / 2 + post / 2, p.woodWarm)
    addBox(g, w * 0.62, 0.055, 0.028, -w * 0.13, upperY + 0.28, d / 2 - post / 2, p.woodDark)
    addBox(g, w * 0.62, 0.045, 0.028, -w * 0.13, upperY + 0.16, d / 2 - post / 2, p.woodWarm)

    // Front climbing ladder on right (+X, +Z face)
    const ladX = w * 0.32
    const ladW = 0.36
    const ladZ = d / 2 - 0.01
    for (const side of [-1, 1]) {
      addBox(g, 0.035, h * 0.88, 0.045, ladX + side * (ladW / 2), h * 0.44, ladZ, p.woodDark)
    }
    for (let r = 0; r < 5; r++) {
      const ry = h * 0.15 + r * (h * 0.165)
      addBox(g, ladW, 0.028, 0.04, ladX, ry, ladZ, p.woodWarm)
    }
    return g
  },

  // ========================= TABLES & DESKS (9) =========================
  'dining-table': (w, h, d, p) => {
    const g = new THREE.Group()
    const topH = 0.048
    const apronH = 0.068
    const legH = h - topH

    addRoundedRectExtrude(g, w, d, topH, 0.045, 0, h - topH / 2, 0, p.woodWarm)
    // Recessed perimeter apron frame
    addBox(g, w * 0.84, apronH, 0.028, 0, h - topH - apronH / 2, d * 0.38, p.woodDark)
    addBox(g, w * 0.84, apronH, 0.028, 0, h - topH - apronH / 2, -d * 0.38, p.woodDark)
    addBox(g, 0.028, apronH, d * 0.76, -w * 0.42, h - topH - apronH / 2, 0, p.woodDark)
    addBox(g, 0.028, apronH, d * 0.76, w * 0.42, h - topH - apronH / 2, 0, p.woodDark)
    addSplayedFourLegs(g, w, d, legH, 0.036, 0.024, w * 0.09, d * 0.12, p.woodWarm, 0.06)
    return g
  },

  'dining-table-mo9ms5yh': (w, h, d, p) => {
    const g = new THREE.Group()
    // Architectural trestle / steel A-frame dining table
    const topH = 0.056
    const legH = h - topH

    addRoundedRectExtrude(g, w, d, topH, 0.03, 0, h - topH / 2, 0, p.woodDark)
    // Twin dark-steel architectural A-frame trestle bases
    for (const side of [-1, 1]) {
      const tx = side * (w * 0.34)
      addBox(g, 0.055, 0.04, d * 0.8, tx, 0.02, 0, p.metalDark)
      addBox(g, 0.055, 0.04, d * 0.72, tx, legH - 0.02, 0, p.metalDark)
      for (const sz of [-1, 1]) {
        addBox(g, 0.05, legH * 1.02, 0.05, tx, legH / 2, sz * (d * 0.28), p.metalDark, [sz * 0.16, 0, 0])
      }
    }
    // Central structural steel stretcher beam
    addBox(g, w * 0.7, 0.045, 0.05, 0, legH * 0.28, 0, p.metalDark)
    return g
  },

  table: (w, h, d, p) => {
    const g = new THREE.Group()
    const topH = 0.042
    const apronH = 0.062
    const legH = h - topH

    addRoundedRectExtrude(g, w, d, topH, 0.03, 0, h - topH / 2, 0, p.woodLight)
    addBox(g, w * 0.86, apronH, d * 0.82, 0, h - topH - apronH / 2, 0, p.woodWarm)
    const inset = Math.min(w, d) * 0.1
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const lx = sx * (w / 2 - inset)
        const lz = sz * (d / 2 - inset)
        addBox(g, 0.05, legH, 0.05, lx, legH / 2, lz, p.woodWarm)
        addBox(g, 0.054, 0.045, 0.054, lx, 0.022, lz, p.metalDark)
      }
    }
    return g
  },

  'coffee-table': (w, h, d, p) => {
    const g = new THREE.Group()
    const topH = Math.max(0.03, h * 0.14)
    const shelfY = h * 0.36
    const legH = h - topH

    addRoundedRectExtrude(g, w, d, topH, 0.08, 0, h - topH / 2, 0, p.woodWarm)
    // Recessed lower display shelf
    addRoundedRectExtrude(g, w * 0.82, d * 0.74, topH * 0.7, 0.05, 0, shelfY, 0, p.woodDark)
    addSplayedFourLegs(g, w, d, legH, 0.028, 0.018, w * 0.1, d * 0.14, p.woodDark, 0.12)
    return g
  },

  'bedside-table': (w, h, d, p) => {
    const g = new THREE.Group()
    const legH = h * 0.24
    const bodyH = h - legH - 0.026
    const bodyY = legH + bodyH / 2

    addSplayedFourLegs(g, w, d, legH, 0.02, 0.013, 0.05, 0.05, p.woodDark, 0.08)
    // Carcase & beveled top
    addBox(g, w * 0.96, bodyH, d * 0.94, 0, bodyY, -0.006, p.woodWarm)
    addRoundedRectExtrude(g, w, d, 0.026, 0.02, 0, h - 0.013, 0, p.woodWarm)

    // 2 stacked drawers with metal bar pulls
    const drawerH = (bodyH - 0.042) / 2
    for (let i = 0; i < 2; i++) {
      const dy = legH + 0.014 + drawerH / 2 + i * (drawerH + 0.014)
      addBox(g, w * 0.88, drawerH, 0.022, 0, dy, d * 0.46, p.woodLight)
      addBox(g, w * 0.28, 0.014, 0.024, 0, dy, d * 0.485, p.metalBrushed)
    }
    return g
  },

  desk: (w, h, d, p) => {
    const g = new THREE.Group()
    const topH = 0.038
    const legH = h - topH
    const pedW = w * 0.27

    // Desktop + cable grommet
    addRoundedRectExtrude(g, w, d, topH, 0.025, 0, h - topH / 2, 0, p.woodWarm)
    addCyl(g, 0.028, 0.028, 0.008, -w * 0.22, h + 0.002, -d * 0.34, p.plasticDark, 12)

    // Left open metal frame legs + modesty cross-panel
    const lx = -w / 2 + 0.06
    addBox(g, 0.04, legH, 0.04, lx, legH / 2, d / 2 - 0.06, p.metalDark)
    addBox(g, 0.04, legH, 0.04, lx, legH / 2, -d / 2 + 0.06, p.metalDark)
    addBox(g, 0.035, 0.035, d - 0.12, lx, 0.08, 0, p.metalDark)
    addBox(g, w - pedW - 0.08, legH * 0.32, 0.022, -pedW / 2, legH * 0.78, -d / 2 + 0.08, p.woodDark)

    // Right-side 2-drawer storage pedestal
    const px = w / 2 - pedW / 2 - 0.03
    const pedH = legH - 0.08
    addBox(g, pedW, pedH, d * 0.88, px, 0.08 + pedH / 2, -0.01, p.woodDark)
    // Pedestal feet under right-side drawer unit
    for (const fx of [-pedW * 0.36, pedW * 0.36]) {
      for (const fz of [-d * 0.34, d * 0.34]) {
        addCyl(g, 0.016, 0.014, 0.08, px + fx, 0.04, fz, p.metalDark, 8)
      }
    }
    const dh = (pedH - 0.045) / 2
    for (let i = 0; i < 2; i++) {
      const dy = 0.095 + dh / 2 + i * (dh + 0.015)
      addBox(g, pedW * 0.88, dh, 0.022, px, dy, d * 0.44, p.woodWarm)
      addBox(g, pedW * 0.36, 0.014, 0.024, px, dy, d * 0.465, p.metalBrushed)
    }
    return g
  },

  'office-table': (w, h, d, p) => {
    const g = new THREE.Group()
    const topH = 0.034
    const legH = h - topH

    // Clean modern workstation top + rear cable tray
    addRoundedRectExtrude(g, w, d, topH, 0.02, 0, h - topH / 2, 0, p.woodLight)
    addBox(g, w * 0.65, 0.06, 0.09, 0, h - topH - 0.06, -d * 0.32, p.metalDark)
    addBox(g, w * 0.86, 0.04, 0.04, 0, h - topH - 0.025, 0, p.metalDark)

    // Twin steel sled/loop legs
    for (const side of [-1, 1]) {
      const lx = side * (w / 2 - 0.07)
      addBox(g, 0.042, 0.032, d * 0.88, lx, 0.016, 0, p.metalDark)
      addBox(g, 0.042, 0.032, d * 0.88, lx, legH - 0.016, 0, p.metalDark)
      addBox(g, 0.042, legH, 0.042, lx, legH / 2, -d * 0.42, p.metalDark)
      addBox(g, 0.042, legH, 0.042, lx, legH / 2, d * 0.42, p.metalDark)
    }
    return g
  },

  'standing-desk-mo8wgz95': (w, h, d, p) => {
    const g = new THREE.Group()
    const topH = 0.034
    const legH = h - topH

    // Wide beveled wooden sit-stand desktop
    addRoundedRectExtrude(g, w, d, topH, 0.028, 0, h - topH / 2, 0, p.woodWarm)
    // Under-desk motorized steel crossbar frame
    addBox(g, w * 0.82, 0.048, 0.07, 0, h - topH - 0.024, 0, p.metalDark)

    // Dual-stage telescoping T-columns + heavy T-feet with leveling glides
    for (const side of [-1, 1]) {
      const lx = side * (w * 0.37)
      // Wide T-foot bar
      addRoundedRectExtrude(g, 0.085, d * 0.88, 0.026, 0.02, lx, 0.022, 0, p.metalDark)
      for (const fz of [-d * 0.38, d * 0.38]) {
        addCyl(g, 0.024, 0.026, 0.012, lx, 0.006, fz, p.rubberBlack, 10)
      }
      // Upper thick outer column + lower inner telescoping column
      addBox(g, 0.072, legH * 0.56, 0.085, lx, legH * 0.72, 0, p.metalDark)
      addBox(g, 0.056, legH * 0.52, 0.068, lx, legH * 0.28, 0, p.metalBrushed)
      // Top mounting wing bracket
      addBox(g, 0.06, 0.024, d * 0.72, lx, legH - 0.012, 0, p.metalDark)
    }

    // Front-right digital height keypad controller
    addBox(g, 0.12, 0.026, 0.065, w * 0.34, h - topH - 0.014, d / 2 - 0.02, p.plasticDark)
    addBox(g, 0.048, 0.014, 0.008, w * 0.32, h - topH - 0.014, d / 2 + 0.014, p.emissiveGreen)
    return g
  },

  'tv-stand': (w, h, d, p) => {
    const g = new THREE.Group()
    const legH = h * 0.26
    const bodyH = h - legH
    const bodyY = legH + bodyH / 2
    const bayW = w * 0.3

    // 4 short mid-century splayed legs + center support foot
    addSplayedFourLegs(g, w, d, legH, 0.018, 0.012, 0.08, 0.05, p.woodDark, 0.1)
    addCyl(g, 0.014, 0.012, legH, 0, legH / 2, 0, p.metalDark, 8)

    // Outer top, bottom, back, side carcase boards
    addRoundedRectExtrude(g, w, d, 0.026, 0.015, 0, h - 0.013, 0, p.woodWarm)
    addBox(g, w * 0.98, 0.024, d * 0.96, 0, legH + 0.012, 0, p.woodWarm)
    addBox(g, w * 0.96, bodyH - 0.04, 0.016, 0, bodyY, -d / 2 + 0.012, p.woodDark)
    for (const side of [-1, 1]) {
      addBox(g, 0.024, bodyH - 0.02, d * 0.96, side * (w / 2 - 0.012), bodyY, 0, p.woodWarm)
      // Inner bay dividers
      addBox(g, 0.022, bodyH - 0.04, d * 0.92, side * (w / 2 - bayW), bodyY, 0, p.woodWarm)
      // Left & right closed cabinet doors with pulls
      const doorX = side * (w / 2 - bayW / 2)
      addBox(g, bayW - 0.032, bodyH - 0.044, 0.02, doorX, bodyY, d / 2 - 0.012, p.woodDark)
      addBox(g, 0.07, 0.014, 0.022, doorX - side * (bayW * 0.28), bodyY + bodyH * 0.15, d / 2 + 0.008, p.metalCopper)
    }

    // Center open media bay shelf (glass)
    addBox(g, w - bayW * 2 - 0.02, 0.014, d * 0.84, 0, bodyY, 0, p.glass)
    return g
  },

  // ========================= STORAGE & SHELVING (7) =========================
  bookshelf: (w, h, d, p) => {
    const g = new THREE.Group()
    const sideT = 0.032
    const shelfT = 0.028
    const levels = 6

    // Tall vertical side panels + back panel + plinth
    addBox(g, sideT, h, d, -w / 2 + sideT / 2, h / 2, 0, p.woodWarm)
    addBox(g, sideT, h, d, w / 2 - sideT / 2, h / 2, 0, p.woodWarm)
    addBox(g, w - sideT, h - 0.06, 0.014, 0, h / 2 + 0.02, -d / 2 + 0.008, p.woodDark)
    addBox(g, w - sideT * 2, 0.075, d * 0.88, 0, 0.0375, -0.01, p.woodDark)

    // 6 horizontal shelves including top crown
    const shelfW = w - sideT * 2
    for (let i = 0; i < levels; i++) {
      const sy = 0.08 + ((h - 0.094) / (levels - 1)) * i
      addBox(g, shelfW, shelfT, d * 0.96, 0, sy, 0.004, p.woodWarm)
    }

    // Architectural book clusters on shelves 2 & 3 so silhouette reads as bookcase
    const bookColors = [p.paintRed, p.paintBlue, p.fabricAccent, p.terracotta, p.paintYellow, p.woodDark]
    const bayH = (h - 0.094) / (levels - 1)
    for (const shelfIdx of [2, 3]) {
      const baseY = 0.08 + bayH * shelfIdx + shelfT / 2
      const startX = shelfIdx === 2 ? -shelfW * 0.42 : -shelfW * 0.1
      for (let b = 0; b < 5; b++) {
        const bh = bayH * (0.62 + ((b * 7 + shelfIdx) % 3) * 0.08)
        const mat = bookColors[(b + shelfIdx * 2) % bookColors.length] ?? p.paintBlue
        addBox(g, 0.038, bh, d * 0.66, startX + b * 0.044, baseY + bh / 2, 0.02, mat)
      }
    }
    return g
  },

  'ikea-kallax-1x4-moa2y49n': (w, h, d, p) => {
    const g = new THREE.Group()
    // Iconic thick-outer-wall Kallax 1x4 vertical shelving unit (1.09 x 2.06 x 0.55)
    const outerT = 0.055
    const innerT = 0.024
    const innerW = w - outerT * 2
    const innerH = h - outerT * 2
    const cubbyH = (innerH - innerT * 3) / 4

    // Chunky outer perimeter box (matte white)
    addBox(g, w, outerT, d, 0, outerT / 2, 0, p.paintWhite)
    addBox(g, w, outerT, d, 0, h - outerT / 2, 0, p.paintWhite)
    addBox(g, outerT, innerH, d, -w / 2 + outerT / 2, h / 2, 0, p.paintWhite)
    addBox(g, outerT, innerH, d, w / 2 - outerT / 2, h / 2, 0, p.paintWhite)

    // 3 internal horizontal dividers creating 4 large open cubbies
    for (let i = 1; i <= 3; i++) {
      const sy = outerT + cubbyH * i + innerT * (i - 0.5)
      addBox(g, innerW, innerT, d * 0.98, 0, sy, 0, p.paintWhite)
    }

    // Bottom 2 cubbies outfitted with flat DRÖNA fabric storage boxes (bottom drawer slid cleanly forward)
    for (let i = 0; i < 2; i++) {
      const cy = outerT + cubbyH / 2 + i * (cubbyH + innerT)
      const boxMat = i === 0 ? p.fabricAccent : p.fabricNeutral
      const boxD = d * 0.86
      const boxZ = i === 0 ? 0.04 : 0.01
      addBox(g, innerW * 0.9, cubbyH * 0.86, boxD, 0, cy, boxZ, boxMat)
      // Finger pull cutout bar proudly offset from drawer front face
      addBox(g, 0.11, 0.026, 0.016, 0, cy + cubbyH * 0.16, boxZ + boxD / 2 + 0.008, p.metalDark)
    }
    return g
  },

  closet: (w, h, d, p) => {
    const g = new THREE.Group()
    const plinthH = 0.08
    const crownH = 0.045
    const bodyH = h - plinthH - crownH
    const bodyY = plinthH + bodyH / 2

    // Recessed toe-kick plinth & crown cornice
    addBox(g, w * 0.94, plinthH, d * 0.88, 0, plinthH / 2, -0.02, p.woodDark)
    addBox(g, w, crownH, d, 0, h - crownH / 2, 0, p.woodDark)
    // Main wardrobe carcase
    addBox(g, w * 0.98, bodyH, d * 0.94, 0, bodyY, -0.015, p.woodWarm)

    // 3 full-height doors with subtle reveal seams & long brushed handles
    const doors = 3
    const gap = 0.012
    const doorW = (w * 0.96 - gap * (doors + 1)) / doors
    for (let i = 0; i < doors; i++) {
      const dx = -(w * 0.96) / 2 + gap + doorW / 2 + i * (doorW + gap)
      addBox(g, doorW, bodyH - 0.024, 0.024, dx, bodyY, d / 2 - 0.012, p.woodLight)
      // Center door features a tall vertical dressing mirror inset
      if (i === 1) {
        addBox(g, doorW * 0.72, bodyH * 0.78, 0.01, dx, bodyY + 0.04, d / 2 + 0.004, p.mirror)
      }
      // Long sleek vertical handle
      const hx = dx + (i === 0 ? doorW * 0.38 : -doorW * 0.38)
      addCyl(g, 0.009, 0.009, 0.42, hx, bodyY - 0.05, d / 2 + 0.022, p.metalBrushed, 10)
    }
    return g
  },

  dresser: (w, h, d, p) => {
    const g = new THREE.Group()
    const plinthH = 0.075
    const topH = 0.032
    const bodyH = h - plinthH - topH
    const bodyY = plinthH + bodyH / 2

    // Base plinth / feet & beveled top
    addBox(g, w * 0.92, plinthH, d * 0.88, 0, plinthH / 2, -0.01, p.woodDark)
    addRoundedRectExtrude(g, w, d, topH, 0.022, 0, h - topH / 2, 0, p.woodWarm)
    addBox(g, w * 0.96, bodyH, d * 0.92, 0, bodyY, -0.014, p.woodWarm)

    // 2 columns x 3 rows = 6 drawers with twin knobs/bar pulls
    const cols = 2
    const rows = 3
    const gap = 0.014
    const dw = (w * 0.92 - gap * (cols + 1)) / cols
    const dh = (bodyH - gap * (rows + 1)) / rows
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const dx = -(w * 0.92) / 2 + gap + dw / 2 + c * (dw + gap)
        const dy = plinthH + gap + dh / 2 + r * (dh + gap)
        addBox(g, dw, dh, 0.022, dx, dy, d * 0.455, p.woodLight)
        addBox(g, dw * 0.34, 0.014, 0.024, dx, dy, d * 0.48, p.metalCopper)
      }
    }
    return g
  },

  shelf: (w, h, d, p) => {
    const g = new THREE.Group()
    // Wall-mounted floating shelf (0.74 x 0.04 x 0.32, back at -Z)
    const plankH = Math.max(0.024, h * 0.68)
    addRoundedRectExtrude(g, w, d * 0.94, plankH, 0.012, 0, h - plankH / 2, d * 0.03, p.woodWarm)
    // Rear concealed mounting cleat plate at -Z
    addBox(g, w * 0.88, h * 0.88, 0.014, 0, h / 2, -d / 2 + 0.007, p.metalDark)
    // Twin slim minimal underside support brackets
    for (const side of [-1, 1]) {
      const bx = side * (w * 0.34)
      addBox(g, 0.018, h * 0.42, d * 0.65, bx, h * 0.21, -d * 0.14, p.metalDark)
      addBox(g, 0.024, h * 0.95, 0.014, bx, h / 2, -d / 2 + 0.012, p.metalDark)
    }
    return g
  },

  'coat-rack': (w, h, d, p) => {
    const g = new THREE.Group()
    const baseR = Math.min(w, d) * 0.48
    // Weighted marble/dark base disc + 3 splayed feet
    addCyl(g, baseR * 0.92, baseR, 0.036, 0, 0.018, 0, p.stoneDark, 20)
    // Central turned vertical pole
    addCyl(g, 0.02, 0.028, h * 0.96, 0, h * 0.5, 0, p.woodDark, 14)
    addSphere(g, 0.028, 0, h - 0.02, 0, p.metalCopper, undefined, 10)
    // Lower umbrella retainer ring
    addTorus(g, baseR * 0.58, 0.009, 0, h * 0.34, 0, p.metalDark, [Math.PI / 2, 0, 0])
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3
      addBox(g, 0.012, 0.012, baseR * 0.58, Math.sin(a) * baseR * 0.29, h * 0.34, Math.cos(a) * baseR * 0.29, p.metalDark, [0, a, 0])
    }
    // 6 upper angled coat hooks with ball finials (2 tiers of 3)
    for (let tier = 0; tier < 2; tier++) {
      const ty = h * (tier === 0 ? 0.88 : 0.77)
      const offset = tier * (Math.PI / 3)
      for (let i = 0; i < 3; i++) {
        const a = offset + (i * Math.PI * 2) / 3
        const hookLen = baseR * 0.82
        const hx = Math.sin(a) * (hookLen * 0.5)
        const hz = Math.cos(a) * (hookLen * 0.5)
        const hook = addCyl(g, 0.008, 0.011, hookLen, hx, ty, hz, p.woodWarm, 8)
        hook.rotation.order = 'YXZ'
        hook.rotation.y = a
        hook.rotation.x = 0.88
        addSphere(g, 0.018, Math.sin(a) * hookLen * 0.85, ty + hookLen * 0.36, Math.cos(a) * hookLen * 0.85, p.metalCopper, undefined, 10)
      }
    }
    return g
  },

  'trash-bin': (w, h, d, p) => {
    const g = new THREE.Group()
    const bodyW = w * 0.94
    const bodyD = d * 0.86
    const bodyH = h * 0.88

    // Black rubber non-slip base skirt
    addRoundedRectExtrude(g, bodyW * 1.02, bodyD * 1.02, 0.04, 0.06, 0, 0.02, -d * 0.04, p.rubberBlack)
    // Brushed stainless steel bin body
    addRoundedRectExtrude(g, bodyW, bodyD, bodyH, 0.06, 0, 0.03 + bodyH / 2, -d * 0.04, p.metalBrushed)
    // Dark inner collar rim + domed hinged lid
    addRoundedRectExtrude(g, bodyW * 0.96, bodyD * 0.96, 0.025, 0.055, 0, 0.03 + bodyH + 0.01, -d * 0.04, p.plasticDark)
    addRoundedRectExtrude(g, bodyW * 0.94, bodyD * 0.94, h * 0.07, 0.055, 0, h - h * 0.035, -d * 0.04, p.metalChrome)
    // Rear lid hinge block
    addBox(g, bodyW * 0.3, 0.05, 0.035, 0, 0.03 + bodyH, -d * 0.47, p.plasticDark)
    // Protruding front foot pedal at +Z
    addBox(g, bodyW * 0.34, 0.024, d * 0.14, 0, 0.032, d * 0.43, p.metalDark)
    addBox(g, bodyW * 0.28, 0.016, d * 0.09, 0, 0.046, d * 0.44, p.rubberBlack)
    return g
  },

  // ========================= SOFT GOODS, MIRRORS, ART & FIREPLACES (8) =========================
  'rectangular-carpet': (w, h, d, p) => {
    const g = new THREE.Group()
    // Flat non-slip backing + woven main pile + inlaid border frame + short fringe ends
    addBox(g, w * 0.94, h * 0.35, d * 0.98, 0, h * 0.18, 0, p.rubberBlack)
    addRoundedRectExtrude(g, w * 0.94, d, h * 0.65, 0.04, 0, h * 0.58, 0, p.fabricNeutral)
    // Subtle contrasting geometric border bands
    const bw = 0.09
    addBox(g, w * 0.82, h * 0.15, bw, 0, h * 0.93, d * 0.39, p.fabricAccent)
    addBox(g, w * 0.82, h * 0.15, bw, 0, h * 0.93, -d * 0.39, p.fabricAccent)
    addBox(g, bw, h * 0.15, d * 0.84, -w * 0.38, h * 0.93, 0, p.fabricAccent)
    addBox(g, bw, h * 0.15, d * 0.84, w * 0.38, h * 0.93, 0, p.fabricAccent)
    // End fringes along ±X
    for (const side of [-1, 1]) {
      for (let i = -3; i <= 3; i++) {
        addBox(g, w * 0.03, h * 0.22, 0.04, side * (w * 0.485), h * 0.22, i * (d * 0.13), p.ceramicMatte)
      }
    }
    return g
  },

  'round-carpet': (w, h, d, p) => {
    const g = new THREE.Group()
    const r = Math.min(w, d) / 2
    // Concentric woven circular rug rings
    addCyl(g, r, r, h * 0.45, 0, h * 0.22, 0, p.fabricNeutral, 32)
    addCyl(g, r * 0.88, r * 0.88, h * 0.32, 0, h * 0.58, 0, p.fabricAccent, 32)
    addCyl(g, r * 0.68, r * 0.68, h * 0.24, 0, h * 0.78, 0, p.fabricNeutral, 28)
    addCyl(g, r * 0.34, r * 0.34, h * 0.14, 0, h * 0.93, 0, p.terracotta, 24)
    return g
  },

  'rectangular-mirror': (w, h, d, p) => {
    const g = new THREE.Group()
    // Wall-mounted framed mirror (back at -Z, glass facing +Z)
    const frameT = Math.max(0.032, Math.min(w, h) * 0.06)
    addBox(g, w * 0.96, h * 0.96, d * 0.36, 0, h / 2, -d * 0.32, p.woodDark)
    // 4 mitered outer frame bars
    addBox(g, w, frameT, d, 0, h - frameT / 2, 0, p.woodWarm)
    addBox(g, w, frameT, d, 0, frameT / 2, 0, p.woodWarm)
    addBox(g, frameT, h - frameT * 2, d, -w / 2 + frameT / 2, h / 2, 0, p.woodWarm)
    addBox(g, frameT, h - frameT * 2, d, w / 2 - frameT / 2, h / 2, 0, p.woodWarm)
    // Reflective mirror glass pane
    addBox(g, w - frameT * 2, h - frameT * 2, d * 0.28, 0, h / 2, d * 0.14, p.mirror)
    return g
  },

  'round-mirror': (w, h, d, p) => {
    const g = new THREE.Group()
    const r = Math.min(w, h) / 2
    const cy = h / 2
    // Backing disc
    addCyl(g, r * 0.94, r * 0.94, d * 0.35, 0, cy, -d * 0.28, p.woodDark, 28, [Math.PI / 2, 0, 0])
    // Reflective circular mirror pane
    addCyl(g, r * 0.9, r * 0.9, d * 0.22, 0, cy, d * 0.12, p.mirror, 28, [Math.PI / 2, 0, 0])
    // Deep metallic/brass circular rim torus
    addTorus(g, r * 0.93, Math.max(0.018, r * 0.07), 0, cy, 0.002, p.metalCopper)
    // Top decorative hanging knob & subtle leather accent tab
    addCyl(g, 0.022, 0.022, d * 0.6, 0, h - 0.018, 0, p.metalDark, 10, [Math.PI / 2, 0, 0])
    return g
  },

  picture: (w, h, d, p) => {
    const g = new THREE.Group()
    // Framed landscape gallery artwork (1.47 x 0.82 x 0.06, facing +Z)
    const frameT = 0.042
    addBox(g, w * 0.98, h * 0.98, d * 0.32, 0, h / 2, -d * 0.32, p.woodDark)
    // 4 frame rails
    addBox(g, w, frameT, d, 0, h - frameT / 2, 0, p.metalDark)
    addBox(g, w, frameT, d, 0, frameT / 2, 0, p.metalDark)
    addBox(g, frameT, h - frameT * 2, d, -w / 2 + frameT / 2, h / 2, 0, p.metalDark)
    addBox(g, frameT, h - frameT * 2, d, w / 2 - frameT / 2, h / 2, 0, p.metalDark)
    // Matte white gallery mount board
    const innerW = w - frameT * 2
    const innerH = h - frameT * 2
    addBox(g, innerW, innerH, d * 0.2, 0, h / 2, -d * 0.04, p.ceramicWhite)
    // Abstract landscape composition inside mat
    const artW = innerW * 0.82
    const artH = innerH * 0.76
    addBox(g, artW, artH * 0.56, 0.006, 0, h / 2 + artH * 0.22, d * 0.08, p.paintBlue)
    addBox(g, artW, artH * 0.44, 0.006, 0, h / 2 - artH * 0.28, d * 0.08, p.terracotta)
    addCyl(g, artH * 0.16, artH * 0.16, 0.008, artW * 0.22, h / 2 + artH * 0.16, d * 0.1, p.paintYellow, 18, [Math.PI / 2, 0, 0])
    // Protective front glass
    addBox(g, innerW, innerH, 0.004, 0, h / 2, d * 0.26, p.glass)
    return g
  },

  'wall-art-06': (w, h, d, p) => {
    const g = new THREE.Group()
    // Tall portrait minimalist Bauhaus/mid-century relief art (0.9 x 1.15 x 0.04)
    const frameT = 0.032
    addBox(g, w, frameT, d, 0, h - frameT / 2, 0, p.woodWarm)
    addBox(g, w, frameT, d, 0, frameT / 2, 0, p.woodWarm)
    addBox(g, frameT, h - frameT * 2, d, -w / 2 + frameT / 2, h / 2, 0, p.woodWarm)
    addBox(g, frameT, h - frameT * 2, d, w / 2 - frameT / 2, h / 2, 0, p.woodWarm)
    const innerW = w - frameT * 2
    const innerH = h - frameT * 2
    addBox(g, innerW, innerH, d * 0.45, 0, h / 2, -d * 0.18, p.ceramicMatte)
    // Geometric relief elements
    addBox(g, innerW * 0.46, innerH * 0.52, d * 0.25, -innerW * 0.14, h * 0.42, d * 0.1, p.fabricAccent)
    addCyl(g, innerW * 0.22, innerW * 0.22, d * 0.28, innerW * 0.15, h * 0.64, d * 0.14, p.terracotta, 22, [Math.PI / 2, 0, 0])
    addBox(g, innerW * 0.58, 0.025, d * 0.3, 0, h * 0.28, d * 0.18, p.metalDark)
    return g
  },

  'fireplace-movn1fnn': (w, h, d, p) => {
    const g = new THREE.Group()
    // Architectural fireplace hearth + mantel surround + firebox + glowing logs
    const hearthH = h * 0.09
    const mantelH = h * 0.11
    const pierW = w * 0.2
    const fireW = w - pierW * 2
    const fireH = h - hearthH - mantelH

    // Raised stone hearth slab & top mantel shelf
    addBox(g, w, hearthH, d, 0, hearthH / 2, 0, p.stoneDark)
    addBox(g, w, mantelH, d, 0, h - mantelH / 2, 0, p.stoneLight)
    // Left & right surround piers + upper lintel
    addBox(g, pierW, fireH, d * 0.88, -w / 2 + pierW / 2, hearthH + fireH / 2, -d * 0.04, p.stoneLight)
    addBox(g, pierW, fireH, d * 0.88, w / 2 - pierW / 2, hearthH + fireH / 2, -d * 0.04, p.stoneLight)
    addBox(g, fireW, fireH * 0.2, d * 0.88, 0, hearthH + fireH * 0.9, -d * 0.04, p.stoneLight)
    // Dark steel recessed firebox back & inner walls
    addBox(g, fireW, fireH * 0.82, 0.024, 0, hearthH + fireH * 0.41, -d * 0.44, p.metalDark)
    // Iron grate + glowing ember bed + horizontal charred firewood logs + vibrant tapered flames
    const flameOrange = p.custom(0xff7a1a, 0.3, 0.0)
    flameOrange.emissive.setHex(0xff6b1a)
    flameOrange.emissiveIntensity = 0.95
    const flameAmber = p.custom(0xffb830, 0.25, 0.0)
    flameAmber.emissive.setHex(0xffaa22)
    flameAmber.emissiveIntensity = 1.0
    addBox(g, fireW * 0.72, 0.025, d * 0.48, 0, hearthH + 0.03, 0, p.metalDark)
    addRoundedRectExtrude(g, fireW * 0.64, d * 0.4, 0.036, 0.02, 0, hearthH + 0.055, 0, flameOrange)
    addCyl(g, 0.036, 0.038, fireW * 0.58, 0, hearthH + 0.095, -0.02, p.woodDark, 10, [0, 0.12, Math.PI / 2])
    addCyl(g, 0.032, 0.034, fireW * 0.5, 0.03, hearthH + 0.13, 0.03, p.barkBrown, 10, [0, -0.22, Math.PI / 2 - 0.14])
    // Tapered fiery orange/amber conical flame tongues
    addCyl(g, 0.005, 0.048, 0.18, -0.06, hearthH + 0.21, 0, flameOrange, 8, [0, 0, 0.08])
    addCyl(g, 0.004, 0.042, 0.22, 0.01, hearthH + 0.23, 0.01, flameAmber, 8, [0, 0, -0.05])
    addCyl(g, 0.004, 0.038, 0.16, 0.08, hearthH + 0.2, -0.01, flameOrange, 8, [0, 0, -0.1])
    // Front tempered glass spark screen
    addBox(g, fireW * 0.92, fireH * 0.76, 0.01, 0, hearthH + fireH * 0.39, d * 0.36, p.glass)
    return g
  },

  'suspended-fireplace': (w, h, d, p) => {
    const g = new THREE.Group()
    // Iconic wide flattened oblate Gyrofocus ceiling-suspended hearth with open glowing front mouth
    const r = Math.min(w, d) * 0.495
    const bowlY = h * 0.16
    const flueR = r * 0.16
    const flameOrange = p.custom(0xff7a1a, 0.3, 0.0)
    flameOrange.emissive.setHex(0xff6b1a)
    flameOrange.emissiveIntensity = 0.95
    const flameAmber = p.custom(0xffb830, 0.25, 0.0)
    flameAmber.emissive.setHex(0xffaa22)
    flameAmber.emissiveIntensity = 1.0

    // Ceiling mounting flange plate at y = h + sleek slender vertical matte-black flue pipe
    addCyl(g, flueR * 2.1, flueR * 2.1, 0.04, 0, h - 0.02, 0, p.metalDark, 22)
    const flueBottom = bowlY + r * 0.62
    const flueH = Math.max(0.2, h - 0.04 - flueBottom)
    addCyl(g, flueR, flueR, flueH, 0, flueBottom + flueH / 2, 0, p.metalDark, 20)

    // Wide sculpted Gyrofocus oblate disc hood + smooth shallow curved fire bowl
    addCyl(g, flueR * 1.15, r * 0.99, r * 0.5, 0, bowlY + r * 0.42, 0, p.metalDark, 30)
    addSphere(g, 1, 0, bowlY + r * 0.1, 0, p.metalDark, [r, r * 0.32, r], 26)
    addTorus(g, r * 0.96, 0.02, 0, bowlY + r * 0.18, 0, p.metalDark, [Math.PI / 2, 0, 0])

    // Wide open front firebox hearth mouth facing +Z (strictly within bowl radius r, clearly visible from 3/4 view!)
    addBox(g, r * 1.1, r * 0.34, r * 0.24, 0, bowlY + r * 0.28, r * 0.64, p.plasticDark)
    addRoundedRectExtrude(g, r * 0.94, r * 0.28, 0.032, 0.03, 0, bowlY + r * 0.16, r * 0.62, flameOrange)
    addCyl(g, 0.024, 0.028, r * 0.72, 0, bowlY + r * 0.21, r * 0.64, p.barkBrown, 8, [0, 0.15, Math.PI / 2])
    addCyl(g, 0.004, 0.042, r * 0.28, -r * 0.14, bowlY + r * 0.32, r * 0.66, flameOrange, 8)
    addCyl(g, 0.004, 0.048, r * 0.32, 0.02, bowlY + r * 0.34, r * 0.68, flameAmber, 8)
    addCyl(g, 0.004, 0.036, r * 0.24, r * 0.18, bowlY + r * 0.31, r * 0.65, flameOrange, 8)
    return g
  },

  // ========================= INTERIOR LIGHTING (7) =========================
  'floor-lamp': (w, h, d, p) => {
    const g = new THREE.Group()
    const baseR = Math.min(w, d) * 0.34
    const shadeR = Math.min(w, d) * 0.36
    const shadeH = h * 0.17

    // Weighted circular marble base + brass collar
    addCyl(g, baseR * 0.92, baseR, 0.045, 0, 0.0225, 0, p.stoneDark, 22)
    addCyl(g, 0.032, 0.042, 0.06, 0, 0.07, -d * 0.18, p.metalCopper, 14)

    // Tall slender angled/arched stem rising from rear of base
    addCyl(g, 0.015, 0.018, h * 0.74, 0, h * 0.42, -d * 0.18, p.metalDark, 12)
    // Cantilevered arch arm curving forward to shade center
    const armLen = d * 0.38
    addCyl(g, 0.013, 0.015, armLen, 0, h * 0.86, 0, p.metalCopper, 10, [Math.PI / 2 - 0.42, 0, 0])
    addSphere(g, 0.024, 0, h * 0.79, -d * 0.18, p.metalCopper, undefined, 10)
    // Vertical drop socket rod
    addCyl(g, 0.012, 0.012, 0.1, 0, h - shadeH * 0.4, d * 0.16, p.metalCopper, 10)

    // Fabric drum shade + glowing warm inner bulb/diffuser
    addCyl(g, shadeR * 0.76, shadeR, shadeH, 0, h - shadeH * 0.65, d * 0.16, p.fabricNeutral, 22)
    addCyl(g, shadeR * 0.68, shadeR * 0.88, shadeH * 0.85, 0, h - shadeH * 0.68, d * 0.16, p.emissiveWarm, 18)
    addSphere(g, 0.048, 0, h - shadeH * 0.65, d * 0.16, p.emissiveWarm, undefined, 12)
    return g
  },

  'table-lamp': (w, h, d, p) => {
    const g = new THREE.Group()
    // Articulated architect desk/table lamp with exact kinematic joint connections (0.29 x 0.74 x 0.67)
    const baseR = Math.min(w * 0.48, 0.14)
    const baseZ = -d * 0.26
    const pivotY = 0.065

    // Heavy circular base + brass pivot collar + toggle switch
    addCyl(g, baseR * 0.9, baseR, 0.036, 0, 0.018, baseZ, p.metalDark, 20)
    addCyl(g, 0.024, 0.03, 0.05, 0, 0.055, baseZ, p.metalCopper, 12)
    addCyl(g, 0.012, 0.012, 0.016, 0, 0.04, baseZ + baseR * 0.55, p.metalChrome, 8)

    // Exact elbow joint & shade knuckle coordinates so arms connect with zero floating gap
    const elbowY = h * 0.56
    const elbowZ = baseZ - d * 0.14
    const lowerDy = elbowY - pivotY
    const lowerDz = elbowZ - baseZ
    const lowerLen = Math.hypot(lowerDy, lowerDz)
    const lowerTilt = Math.atan2(lowerDz, lowerDy)

    for (const side of [-1, 1]) {
      addCyl(
        g,
        0.008,
        0.008,
        lowerLen,
        side * 0.022,
        (pivotY + elbowY) * 0.5,
        (baseZ + elbowZ) * 0.5,
        p.metalDark,
        8,
        [lowerTilt, 0, 0],
      )
    }
    // Elbow hinge drum at exact (elbowY, elbowZ)
    addCyl(g, 0.024, 0.024, 0.064, 0, elbowY, elbowZ, p.metalCopper, 12, [0, 0, Math.PI / 2])

    // Shade knuckle pivot at top of conical lamp head
    const headZ = d * 0.3
    const headY = h * 0.78
    const knuckleY = headY + 0.09
    const knuckleZ = headZ - 0.02

    // Upper cantilevered boom arm spanning directly from elbow joint to shade knuckle
    const upperDy = knuckleY - elbowY
    const upperDz = knuckleZ - elbowZ
    const upperLen = Math.hypot(upperDy, upperDz)
    const upperTilt = Math.atan2(upperDz, upperDy)
    addCyl(
      g,
      0.011,
      0.011,
      upperLen,
      0,
      (elbowY + knuckleY) * 0.5,
      (elbowZ + knuckleZ) * 0.5,
      p.metalDark,
      10,
      [upperTilt, 0, 0],
    )
    // Brass ball knuckle joint + socket cap directly attaching arm to conical shade
    addSphere(g, 0.022, 0, knuckleY, knuckleZ, p.metalCopper, undefined, 12)
    addCyl(g, 0.028, 0.036, 0.05, 0, headY + 0.075, headZ - 0.01, p.metalCopper, 14, [0.2, 0, 0])

    // Conical metal shade head + glowing warm diffuser bulb at +Z
    addCyl(g, 0.038, baseR * 0.9, 0.16, 0, headY, headZ, p.metalDark, 20, [0.2, 0, 0])
    addSphere(g, baseR * 0.46, 0, headY - 0.05, headZ + 0.01, p.emissiveWarm, undefined, 12)
    return g
  },

  'ceiling-lamp': (w, h, d, p) => {
    const g = new THREE.Group()
    // Sculptural hanging pendant fixture (0.55 x 0.86 x 0.55, ceiling at y = h)
    const r = Math.min(w, d) / 2
    const canopyH = 0.045
    const shadeH = h * 0.32

    // Ceiling canopy disc & suspension stem
    addCyl(g, r * 0.32, r * 0.28, canopyH, 0, h - canopyH / 2, 0, p.metalDark, 18)
    const rodH = h - canopyH - shadeH
    addCyl(g, 0.01, 0.01, rodH, 0, shadeH + rodH / 2, 0, p.metalCopper, 10)
    // Brass socket collar above shade
    addCyl(g, 0.036, 0.048, 0.075, 0, shadeH + 0.03, 0, p.metalCopper, 14)

    // Flared dome/conical pendant shade
    addCyl(g, r * 0.22, r, shadeH * 0.78, 0, shadeH * 0.6, 0, p.metalDark, 24)
    addTorus(g, r * 0.98, 0.012, 0, shadeH * 0.22, 0, p.metalCopper, [Math.PI / 2, 0, 0])
    // Glowing frosted globe diffuser suspended inside/below shade
    addSphere(g, r * 0.36, 0, shadeH * 0.24, 0, p.emissiveWarm, [1, 0.85, 1], 16)
    return g
  },

  'ceiling-light': (w, h, d, p) => {
    const g = new THREE.Group()
    // Square flush-mount architectural ceiling luminaire (0.42 x 0.14 x 0.42)
    addBox(g, w * 0.92, h * 0.28, d * 0.92, 0, h - h * 0.14, 0, p.metalBrushed)
    addRoundedRectExtrude(g, w, d, h * 0.36, 0.04, 0, h * 0.54, 0, p.metalDark)
    addRoundedRectExtrude(g, w * 0.88, d * 0.88, h * 0.44, 0.035, 0, h * 0.24, 0, p.emissiveWarm)
    // Corner accent clips
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addBox(g, 0.032, h * 0.42, 0.032, sx * (w * 0.46), h * 0.28, sz * (d * 0.46), p.metalChrome)
      }
    }
    return g
  },

  'circular-ceiling-light': (w, h, d, p) => {
    const g = new THREE.Group()
    const r = Math.min(w, d) / 2
    addCyl(g, r * 0.92, r * 0.92, h * 0.28, 0, h - h * 0.14, 0, p.metalBrushed, 24)
    addCyl(g, r, r * 0.98, h * 0.46, 0, h * 0.52, 0, p.paintWhite, 28)
    addCyl(g, r * 0.9, r * 0.86, h * 0.36, 0, h * 0.22, 0, p.emissiveWarm, 28)
    addTorus(g, r * 0.94, Math.max(0.008, h * 0.1), 0, h * 0.32, 0, p.metalCopper, [Math.PI / 2, 0, 0])
    return g
  },

  'rectangular-ceiling-light': (w, h, d, p) => {
    const g = new THREE.Group()
    // Linear LED architectural troffer / ceiling bar (1.2 x 0.09 x 0.32)
    addBox(g, w * 0.92, h * 0.26, d * 0.78, 0, h - h * 0.13, 0, p.metalBrushed)
    addRoundedRectExtrude(g, w, d, h * 0.52, 0.025, 0, h * 0.48, 0, p.metalDark)
    addRoundedRectExtrude(g, w * 0.94, d * 0.82, h * 0.34, 0.018, 0, h * 0.18, 0, p.emissiveWarm)
    // Subtle architectural cross-louvers
    for (let i = -2; i <= 2; i++) {
      addBox(g, 0.012, h * 0.18, d * 0.84, i * (w * 0.18), h * 0.09, 0, p.metalBrushed)
    }
    return g
  },

  'recessed-light': (w, h, d, p) => {
    const g = new THREE.Group()
    const r = Math.min(w, d) / 2
    // Recessed ceiling housing can + white trim flange + dark inner baffle + glowing LED lens
    addCyl(g, r * 0.72, r * 0.72, h * 0.65, 0, h * 0.66, 0, p.metalBrushed, 20)
    addCyl(g, r, r, h * 0.24, 0, h * 0.22, 0, p.paintWhite, 24)
    addTorus(g, r * 0.84, Math.max(0.006, h * 0.12), 0, h * 0.14, 0, p.metalDark, [Math.PI / 2, 0, 0])
    addCyl(g, r * 0.64, r * 0.64, h * 0.18, 0, h * 0.1, 0, p.emissiveWarm, 20)
    return g
  },

  // ========================= HOME & LAUNDRY FURNITURE (4) =========================
  'ironing-board': (w, h, d, p) => {
    const g = new THREE.Group()
    const boardH = 0.04
    const boardY = h - boardH / 2
    const mainLen = w * 0.68

    // Main padded board body + tapered pointed ironing nose at +X
    addRoundedRectExtrude(g, mainLen, d, boardH, 0.06, -w * 0.08, boardY, 0, p.fabricNeutral)
    const nose = addCyl(g, d * 0.18, d * 0.48, w * 0.24, w * 0.36, boardY, 0, p.fabricNeutral, 12, [0, 0, -Math.PI / 2])
    nose.scale.set(boardH / (d * 0.96), 1, 1)

    // Rear metal iron rest wire/tray at -X
    addRoundedRectExtrude(g, w * 0.18, d * 0.72, 0.02, 0.03, -w * 0.42, boardY - 0.01, 0, p.metalBrushed)
    addBox(g, 0.016, 0.045, d * 0.68, -w * 0.5, boardY + 0.015, 0, p.metalDark)

    // Collapsible X-frame tubular legs
    const legLen = Math.hypot(w * 0.55, h * 0.92)
    const angle = Math.atan2(w * 0.55, h * 0.92)
    for (const side of [-1, 1]) {
      const lz = side * (d * 0.28)
      addCyl(g, 0.013, 0.013, legLen, -w * 0.04, h * 0.46, lz, p.metalDark, 10, [0, 0, angle])
      addCyl(g, 0.013, 0.013, legLen, -w * 0.04, h * 0.46, lz, p.metalDark, 10, [0, 0, -angle])
    }
    // Cross floor foot bars with rubber end caps
    for (const fx of [-w * 0.32, w * 0.24]) {
      addCyl(g, 0.015, 0.015, d * 0.88, fx, 0.016, 0, p.metalDark, 10, [Math.PI / 2, 0, 0])
      for (const sz of [-1, 1]) {
        addCyl(g, 0.019, 0.019, 0.04, fx, 0.016, sz * (d * 0.44), p.rubberBlack, 8, [Math.PI / 2, 0, 0])
      }
    }
    return g
  },

  'drying-rack': (w, h, d, p) => {
    const g = new THREE.Group()
    // Gullwing folding clothes drying rack (1.79 x 1.05 x 0.58)
    const deckY = h * 0.78
    const centerW = w * 0.52
    const wingLen = w * 0.26

    // Central horizontal perimeter frame
    for (const sz of [-1, 1]) {
      addCyl(g, 0.011, 0.011, centerW, 0, deckY, sz * (d * 0.46), p.metalChrome, 8, [0, 0, Math.PI / 2])
    }
    for (const sx of [-1, 1]) {
      addCyl(g, 0.011, 0.011, d * 0.92, sx * (centerW / 2), deckY, 0, p.metalChrome, 8, [Math.PI / 2, 0, 0])
    }
    // 6 inner center drying wires
    for (let i = 0; i < 6; i++) {
      const rz = -d * 0.36 + (d * 0.72 * i) / 5
      addCyl(g, 0.004, 0.004, centerW, 0, deckY, rz, p.metalBrushed, 6, [0, 0, Math.PI / 2])
    }

    // Left & right angled gullwings with parallel drying rods + diagonal support struts
    for (const side of [-1, 1]) {
      const pivotX = side * (centerW / 2)
      const wingTilt = 0.46
      const wx = pivotX + side * (Math.cos(wingTilt) * wingLen * 0.5)
      const wy = deckY + Math.sin(wingTilt) * wingLen * 0.5
      for (const sz of [-1, 1]) {
        addCyl(g, 0.01, 0.01, wingLen, wx, wy, sz * (d * 0.46), p.metalChrome, 8, [0, 0, Math.PI / 2 - side * wingTilt])
      }
      for (let i = 1; i <= 4; i++) {
        const frac = i / 4
        const rx = pivotX + side * Math.cos(wingTilt) * wingLen * frac
        const ry = deckY + Math.sin(wingTilt) * wingLen * frac
        addCyl(g, 0.004, 0.004, d * 0.92, rx, ry, 0, p.metalBrushed, 6, [Math.PI / 2, 0, 0])
      }
      // X-frame folding legs beneath center deck
      const legLen = Math.hypot(centerW * 0.42, deckY)
      const legAng = Math.atan2(centerW * 0.42, deckY)
      for (const sz of [-1, 1]) {
        addCyl(g, 0.011, 0.011, legLen, 0, deckY / 2, sz * (d * 0.44), p.paintWhite, 8, [0, 0, side * legAng])
      }
      // Floor cross-bar with plastic caps
      addCyl(g, 0.012, 0.012, d * 0.94, side * (centerW * 0.42), 0.014, 0, p.paintWhite, 8, [Math.PI / 2, 0, 0])
      for (const sz of [-1, 1]) {
        addBox(g, 0.036, 0.028, 0.036, side * (centerW * 0.42), 0.014, sz * (d * 0.47), p.plasticDark)
      }
    }
    return g
  },

  'laundry-bag': (w, h, d, p) => {
    const g = new THREE.Group()
    const r = Math.min(w, d) * 0.46
    // Bamboo/wood 4-post collapsible hamper frame + canvas laundry bag
    addTorus(g, r * 0.95, 0.014, 0, h * 0.94, 0, p.woodLight, [Math.PI / 2, 0, 0])
    addTorus(g, r * 0.88, 0.014, 0, 0.02, 0, p.woodLight, [Math.PI / 2, 0, 0])
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4
      addCyl(g, 0.012, 0.012, h * 0.94, Math.sin(a) * r * 0.92, h * 0.47, Math.cos(a) * r * 0.92, p.woodLight, 8)
    }
    // Tapered woven canvas bag body + folded top cuff
    addCyl(g, r * 0.92, r * 0.8, h * 0.88, 0, h * 0.47, 0, p.fabricNeutral, 20)
    addCyl(g, r * 0.95, r * 0.92, h * 0.14, 0, h * 0.86, 0, p.fabricAccent, 20)
    // Stitched side carry handle loops
    for (const side of [-1, 1]) {
      addTorus(g, 0.06, 0.011, side * (r * 0.96), h * 0.84, 0, p.leatherDark, [0, Math.PI / 2, 0])
    }
    return g
  },

  easel: (w, h, d, p) => {
    const g = new THREE.Group()
    // Studio A-frame wooden easel with canvas resting on adjustable ledge (0.99 x 2.32 x 0.55)
    const legH = h * 0.96
    // Twin angled front legs converging near top
    for (const side of [-1, 1]) {
      addBox(g, 0.044, legH, 0.036, side * (w * 0.24), legH / 2, d * 0.24, p.woodWarm, [-0.08, 0, side * 0.18])
    }
    // Central vertical slotted mast + top hinge block
    addBox(g, 0.055, h * 0.98, 0.038, 0, h * 0.49, d * 0.16, p.woodWarm, [-0.08, 0, 0])
    addBox(g, 0.14, 0.08, 0.07, 0, h * 0.92, d * 0.08, p.woodDark)
    // Rear hinged tripod support leg extending to -Z + horizontal brace
    addBox(g, 0.044, h * 0.95, 0.036, 0, h * 0.46, -d * 0.18, p.woodWarm, [0.24, 0, 0])
    addBox(g, 0.03, 0.03, d * 0.56, 0, h * 0.34, 0, p.metalDark)
    // Lower horizontal stretcher & paint-brush ledge tray
    addBox(g, w * 0.78, 0.045, 0.035, 0, h * 0.38, d * 0.26, p.woodWarm)
    addBox(g, w * 0.86, 0.032, 0.095, 0, h * 0.41, d * 0.32, p.woodDark)
    addBox(g, w * 0.86, 0.04, 0.018, 0, h * 0.43, d * 0.36, p.woodWarm)
    // Upper adjustable canvas clamp
    addBox(g, 0.14, 0.05, 0.075, 0, h * 0.81, d * 0.18, p.woodDark)
    // Stretched white artist canvas resting on the ledge
    const canvas = addBox(g, w * 0.72, h * 0.38, 0.028, 0, h * 0.61, d * 0.25, p.ceramicWhite)
    canvas.rotation.x = -0.08
    return g
  },
}
