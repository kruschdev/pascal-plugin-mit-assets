/**
 * Clean-room MIT Parametric 3D CAD Builders: Appliances, HVAC, MEP & Safety.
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
 * Helper to add a concentric circular fan grille + swept blades.
 * `axis` is 'y' for top-discharge condensers or 'z' for front-discharge units.
 */
function addFanAssembly(
  parent: THREE.Object3D,
  radius: number,
  x: number,
  y: number,
  z: number,
  axis: 'y' | 'z',
  bladeCount: number,
  p: MaterialPalette,
): void {
  const fanGroup = new THREE.Group()
  fanGroup.position.set(x, y, z)
  if (axis === 'z') {
    fanGroup.rotation.x = Math.PI / 2
  }

  // Dark recessed shroud cavity & rim proudly seated above cabinet top/front plate (zero Z-fighting)
  const depth = Math.max(0.024, radius * 0.22)
  addCyl(fanGroup, radius, radius, depth, 0, -depth * 0.32, 0, p.plasticDark, 24)
  addTorus(fanGroup, radius, Math.max(0.01, radius * 0.045), 0, depth * 0.16, 0, p.metalDark, [
    Math.PI / 2,
    0,
    0,
  ])

  // Motor hub + angled fan blades cleanly above shroud floor
  addCyl(fanGroup, radius * 0.2, radius * 0.22, depth * 0.55, 0, 0.002, 0, p.metalBrushed, 14)
  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2
    const bladeHolder = new THREE.Group()
    bladeHolder.rotation.y = angle
    addBox(
      bladeHolder,
      radius * 0.72,
      Math.max(0.006, radius * 0.03),
      radius * 0.28,
      radius * 0.48,
      depth * 0.04,
      0,
      p.metalDark,
      [0.34, 0, 0],
    )
    fanGroup.add(bladeHolder)
  }

  // Concentric safety wire grille rings + 4 cross spokes proudly clear of blades
  const wireR = Math.max(0.0035, radius * 0.016)
  for (const frac of [0.35, 0.62, 0.88]) {
    addTorus(fanGroup, radius * frac, wireR, 0, depth * 0.24, 0, p.metalDark, [Math.PI / 2, 0, 0])
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4
    addBox(
      fanGroup,
      radius * 1.96,
      wireR * 2,
      wireR * 2,
      0,
      depth * 0.25,
      0,
      p.metalDark,
      [0, a, 0],
    )
  }

  parent.add(fanGroup)
}

// ---------------------------------------------------------------------------
// HVAC & MEP (9)
// ---------------------------------------------------------------------------

const buildAcBlock: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const footH = h * 0.06
  const bodyH = h - footH
  const bodyW = w * 0.94
  const bodyD = d * 0.94

  // 4 rubber anti-vibration feet
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(
        g,
        w * 0.14,
        footH,
        d * 0.14,
        sx * (bodyW * 0.38),
        footH / 2,
        sz * (bodyD * 0.38),
        p.rubberBlack,
      )
    }
  }

  // Base pan & top stamped cap
  addBox(g, bodyW, bodyH * 0.08, bodyD, 0, footH + bodyH * 0.04, 0, p.metalDark)
  addBox(g, bodyW * 1.02, bodyH * 0.07, bodyD * 1.02, 0, footH + bodyH * 0.965, 0, p.metalBrushed)

  // Recessed dark condenser coil core
  const coreH = bodyH * 0.86
  const coreY = footH + bodyH * 0.51
  addBox(g, bodyW * 0.86, coreH, bodyD * 0.86, 0, coreY, 0, p.plasticDark)

  // Corner structural sheet-metal posts
  const postW = bodyW * 0.11
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(
        g,
        postW,
        coreH,
        postW,
        sx * (bodyW * 0.5 - postW * 0.5),
        coreY,
        sz * (bodyD * 0.5 - postW * 0.5),
        p.paintWhite,
      )
    }
  }

  // Horizontal louvered grilles on all 4 vertical faces
  const slats = 11
  for (let i = 0; i < slats; i++) {
    const sy = footH + bodyH * (0.14 + (i / (slats - 1)) * 0.74)
    const slatH = bodyH * 0.028
    const slatD = bodyD * 0.032
    // Front & back slats
    addBox(g, bodyW * 0.82, slatH, slatD, 0, sy, bodyD * 0.47, p.metalBrushed, [0.4, 0, 0])
    addBox(g, bodyW * 0.82, slatH, slatD, 0, sy, -bodyD * 0.47, p.metalBrushed, [-0.4, 0, 0])
    // Left & right slats
    addBox(g, slatD, slatH, bodyD * 0.82, bodyW * 0.47, sy, 0, p.metalBrushed, [0, 0, -0.4])
    addBox(g, slatD, slatH, bodyD * 0.82, -bodyW * 0.47, sy, 0, p.metalBrushed, [0, 0, 0.4])
  }

  // Top discharge fan shroud, blades & concentric safety grille
  const fanR = Math.min(bodyW, bodyD) * 0.36
  addFanAssembly(g, fanR, 0, footH + bodyH * 1.0, 0, 'y', 4, p)

  // Side electrical service panel & insulated copper refrigerant service valves
  addBox(
    g,
    w * 0.06,
    bodyH * 0.36,
    bodyD * 0.24,
    bodyW * 0.5 + w * 0.025,
    footH + bodyH * 0.34,
    bodyD * 0.2,
    p.metalDark,
  )
  addCyl(
    g,
    0.016,
    0.016,
    w * 0.08,
    bodyW * 0.5 + w * 0.03,
    footH + bodyH * 0.16,
    -bodyD * 0.18,
    p.metalCopper,
    10,
    [0, 0, Math.PI / 2],
  )
  addCyl(
    g,
    0.012,
    0.012,
    w * 0.08,
    bodyW * 0.5 + w * 0.03,
    footH + bodyH * 0.23,
    -bodyD * 0.25,
    p.metalCopper,
    10,
    [0, 0, Math.PI / 2],
  )

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildAirConditioner: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Rear mounting plate
  addBox(g, w * 0.94, h * 0.84, d * 0.1, 0, h * 0.5, -d * 0.45, p.metalBrushed)

  // Sculpted main indoor mini-split chassis
  addBox(g, w, h * 0.78, d * 0.82, 0, h * 0.55, -d * 0.02, p.plasticWhite)
  addRoundedRectExtrude(g, w * 0.98, d * 0.45, h * 0.62, d * 0.14, 0, h * 0.56, d * 0.22, p.plasticWhite)

  // Upper intake grille louvers
  for (let i = 0; i < 4; i++) {
    addBox(
      g,
      w * 0.86,
      h * 0.02,
      d * 0.07,
      0,
      h * 0.96,
      -d * 0.26 + i * d * 0.12,
      p.plasticDark,
    )
  }

  // Horizontal chrome accent strip across front panel
  addBox(g, w * 0.96, h * 0.035, d * 0.04, 0, h * 0.46, d * 0.45, p.metalChrome)

  // Bottom discharge plenum + motorized tilt deflector vane + vertical vanes
  addBox(g, w * 0.86, h * 0.2, d * 0.24, 0, h * 0.16, d * 0.28, p.plasticDark)
  addBox(g, w * 0.84, h * 0.04, d * 0.22, 0, h * 0.11, d * 0.36, p.plasticWhite, [0.42, 0, 0])
  for (let i = -4; i <= 4; i++) {
    addBox(g, w * 0.012, h * 0.16, d * 0.14, i * (w * 0.088), h * 0.18, d * 0.3, p.metalDark)
  }

  // Digital temperature display + green LED indicator on right fascia
  addBox(g, w * 0.12, h * 0.16, d * 0.03, w * 0.32, h * 0.62, d * 0.46, p.screenGlow)
  addBox(g, w * 0.02, h * 0.04, d * 0.035, w * 0.41, h * 0.62, d * 0.46, p.emissiveGreen)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildAirConditionerBlock: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const footH = h * 0.08
  const bodyH = h - footH

  // Dual heavy L-bracket mounting rails
  for (const sx of [-1, 1]) {
    addBox(g, w * 0.1, footH, d * 0.96, sx * w * 0.34, footH / 2, 0, p.metalDark)
  }

  // Main outdoor mini-split condenser cabinet
  addBox(g, w * 0.96, bodyH * 0.96, d * 0.86, 0, footH + bodyH * 0.48, 0, p.paintWhite)
  addBox(g, w, bodyH * 0.06, d * 0.9, 0, footH + bodyH * 0.97, 0, p.metalBrushed)

  // Rear dark finned condenser coil pack
  addBox(g, w * 0.88, bodyH * 0.82, d * 0.08, 0, footH + bodyH * 0.48, -d * 0.43, p.plasticDark)
  for (let i = 0; i < 8; i++) {
    addBox(
      g,
      w * 0.86,
      bodyH * 0.02,
      d * 0.03,
      0,
      footH + bodyH * (0.14 + (i / 7) * 0.68),
      -d * 0.46,
      p.metalBrushed,
    )
  }

  // Front side-discharge circular fan on left 65%
  const fanR = Math.min(w * 0.29, bodyH * 0.38)
  addFanAssembly(g, fanR, -w * 0.14, footH + bodyH * 0.5, d * 0.44, 'z', 3, p)

  // Right service panel louvers, brand badge, & valve cover
  addBox(g, w * 0.22, bodyH * 0.78, d * 0.04, w * 0.33, footH + bodyH * 0.48, d * 0.43, p.metalBrushed)
  for (let i = 0; i < 6; i++) {
    addBox(
      g,
      w * 0.16,
      bodyH * 0.025,
      d * 0.03,
      w * 0.33,
      footH + bodyH * (0.2 + i * 0.07),
      d * 0.455,
      p.plasticDark,
    )
  }
  addBox(g, w * 0.05, bodyH * 0.28, d * 0.32, w * 0.49, footH + bodyH * 0.26, -d * 0.08, p.plasticDark)
  addCyl(
    g,
    0.014,
    0.014,
    w * 0.06,
    w * 0.5,
    footH + bodyH * 0.18,
    -d * 0.14,
    p.metalCopper,
    10,
    [0, 0, Math.PI / 2],
  )
  addCyl(
    g,
    0.01,
    0.01,
    w * 0.06,
    w * 0.5,
    footH + bodyH * 0.24,
    -d * 0.04,
    p.metalCopper,
    10,
    [0, 0, Math.PI / 2],
  )

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildAirConditioning: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Wall bracket & full commercial air handler chassis (front face sits at +d*0.44 so grilles/OLED sit proudly visible!)
  addBox(g, w * 0.96, h * 0.88, d * 0.1, 0, h * 0.5, -d * 0.45, p.metalDark)
  addBox(g, w, h * 0.94, d * 0.78, 0, h * 0.5, -d * 0.04, p.plasticWhite)
  addRoundedRectExtrude(g, w * 0.98, d * 0.22, h * 0.86, d * 0.07, 0, h * 0.51, d * 0.32, p.plasticWhite)

  // Upper twin intake grille bays proudly offset on front (+Z)
  for (const sx of [-0.25, 0.16]) {
    addBox(g, w * 0.36, h * 0.24, d * 0.04, sx * w, h * 0.72, d * 0.445, p.plasticDark)
    for (let i = 0; i < 5; i++) {
      addBox(
        g,
        w * 0.34,
        h * 0.022,
        d * 0.035,
        sx * w,
        h * (0.63 + i * 0.045),
        d * 0.47,
        p.metalBrushed,
      )
    }
  }

  // Lower wide dual-vane discharge plenum cleanly visible on front face
  addBox(g, w * 0.74, h * 0.28, d * 0.08, -w * 0.07, h * 0.25, d * 0.435, p.plasticDark)
  addBox(g, w * 0.72, h * 0.036, d * 0.12, -w * 0.07, h * 0.3, d * 0.485, p.plasticWhite, [0.35, 0, 0])
  addBox(g, w * 0.72, h * 0.036, d * 0.12, -w * 0.07, h * 0.19, d * 0.485, p.plasticWhite, [0.35, 0, 0])

  // Right control fascia panel with OLED readout & status LEDs proudly clear of fascia
  addBox(g, w * 0.14, h * 0.72, d * 0.04, w * 0.41, h * 0.48, d * 0.45, p.metalBrushed)
  addBox(g, w * 0.1, h * 0.2, d * 0.03, w * 0.41, h * 0.64, d * 0.48, p.screenGlow)
  addBox(g, w * 0.025, h * 0.045, d * 0.03, w * 0.38, h * 0.44, d * 0.48, p.emissiveGreen)
  addBox(g, w * 0.025, h * 0.045, d * 0.03, w * 0.44, h * 0.44, d * 0.48, p.emissiveWarm)
  for (let i = 0; i < 3; i++) {
    addBox(g, w * 0.07, h * 0.05, d * 0.03, w * 0.41, h * (0.32 - i * 0.08), d * 0.48, p.plasticDark)
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildCeilingFan: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const spanR = Math.min(w, d) * 0.5

  // Top ceiling canopy bell & downrod
  addCyl(g, spanR * 0.16, spanR * 0.12, h * 0.16, 0, h * 0.92, 0, p.metalBrushed, 18)
  addCyl(g, spanR * 0.032, spanR * 0.032, h * 0.38, 0, h * 0.67, 0, p.metalDark, 12)

  // Motor housing drum + upper/lower brushed accent rings
  const motorY = h * 0.38
  const motorR = spanR * 0.24
  addCyl(g, motorR, motorR * 0.96, h * 0.24, 0, motorY, 0, p.metalDark, 24)
  addTorus(g, motorR * 1.01, h * 0.022, 0, motorY + h * 0.1, 0, p.metalBrushed, [Math.PI / 2, 0, 0])
  addTorus(g, motorR * 0.98, h * 0.022, 0, motorY - h * 0.1, 0, p.metalBrushed, [Math.PI / 2, 0, 0])

  // 5 pitched wood blades with metal blade-iron brackets
  const bladeCount = 5
  const bladeLen = spanR - motorR * 0.75
  for (let i = 0; i < bladeCount; i++) {
    const a = (i / bladeCount) * Math.PI * 2
    const holder = new THREE.Group()
    holder.position.set(0, motorY, 0)
    holder.rotation.y = a

    // Blade iron bracket
    addBox(holder, bladeLen * 0.28, h * 0.035, spanR * 0.11, motorR + bladeLen * 0.06, 0, 0, p.metalBrushed)
    // Pitched airfoil blade
    addBox(
      holder,
      bladeLen * 0.92,
      h * 0.025,
      spanR * 0.22,
      motorR * 0.8 + bladeLen * 0.52,
      h * 0.01,
      0,
      p.woodWarm,
      [0.18, 0, 0],
    )
    g.add(holder)
  }

  // Bottom frosted glass light kit dome + brushed finial
  addCyl(g, motorR * 0.72, motorR * 0.62, h * 0.08, 0, h * 0.22, 0, p.metalBrushed, 20)
  addSphere(g, motorR * 0.64, 0, h * 0.16, 0, p.emissiveWarm, [1, 0.55, 1], 18)
  addCyl(g, motorR * 0.12, motorR * 0.05, h * 0.06, 0, h * 0.03, 0, p.metalChrome, 12)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildElectricPanel: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Top & bottom EMT steel conduit stubs
  for (const sx of [-0.28, 0, 0.28]) {
    addCyl(g, d * 0.16, d * 0.16, h * 0.06, sx * w, h * 0.97, -d * 0.1, p.metalChrome, 10)
  }
  addCyl(g, d * 0.18, d * 0.18, h * 0.05, 0, h * 0.025, -d * 0.1, p.metalChrome, 10)

  // Main NEMA steel enclosure box & beveled trim collar
  const boxH = h * 0.9
  const boxY = h * 0.49
  addBox(g, w * 0.94, boxH, d * 0.78, 0, boxY, -d * 0.1, p.metalBrushed)
  addBox(g, w, boxH * 0.98, d * 0.12, 0, boxY, d * 0.34, p.metalBrushed)

  // Recessed interior panel cavity with main disconnect & dual columns of circuit breakers (cleanly proud)
  addBox(g, w * 0.76, boxH * 0.82, d * 0.06, 0, boxY, d * 0.415, p.metalDark)
  // Main breaker at top
  addBox(g, w * 0.32, boxH * 0.08, d * 0.08, 0, boxY + boxH * 0.3, d * 0.445, p.plasticDark)
  addBox(g, w * 0.18, boxH * 0.03, d * 0.06, 0, boxY + boxH * 0.3, d * 0.48, p.paintRed)

  // Dual vertical columns of branch breaker switches
  for (let row = 0; row < 8; row++) {
    const ry = boxY + boxH * (0.18 - row * 0.068)
    for (const sx of [-1, 1]) {
      addBox(g, w * 0.26, boxH * 0.048, d * 0.06, sx * w * 0.18, ry, d * 0.445, p.plasticDark)
      addBox(g, w * 0.08, boxH * 0.022, d * 0.05, sx * w * 0.09, ry, d * 0.475, p.metalChrome)
    }
  }

  // Clear inspection cover window, latch handle, schedule card & high-voltage warning badge
  addBox(g, w * 0.72, boxH * 0.62, d * 0.025, 0, boxY + boxH * 0.04, d * 0.5, p.glass)
  addBox(g, w * 0.12, boxH * 0.06, d * 0.04, w * 0.32, boxY - boxH * 0.34, d * 0.46, p.paintYellow)
  addBox(g, w * 0.34, boxH * 0.07, d * 0.035, -w * 0.12, boxY - boxH * 0.34, d * 0.455, p.ceramicWhite)
  addBox(g, w * 0.06, boxH * 0.12, d * 0.08, w * 0.43, boxY, d * 0.46, p.metalDark)
  addBox(g, w * 0.04, boxH * 0.025, d * 0.04, -w * 0.36, boxY + boxH * 0.38, d * 0.455, p.emissiveGreen)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildEvWallCharger: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Wall backplate
  addBox(g, w * 0.86, h * 0.88, d * 0.14, 0, h * 0.52, -d * 0.43, p.metalDark)

  // Sculpted white/dark wallbox housing
  addRoundedRectExtrude(g, w * 0.9, d * 0.66, h * 0.78, w * 0.14, 0, h * 0.56, -d * 0.05, p.plasticWhite)
  addRoundedRectExtrude(g, w * 0.74, d * 0.2, h * 0.68, w * 0.1, 0, h * 0.56, d * 0.25, p.plasticDark)

  // Glowing vertical LED charge status strip & mini screen proudly offset from dark fascia
  addBox(g, w * 0.08, h * 0.38, d * 0.04, 0, h * 0.52, d * 0.38, p.emissiveGreen)
  addBox(g, w * 0.44, h * 0.11, d * 0.04, 0, h * 0.77, d * 0.38, p.screenGlow)

  // Side connector holster + J1772 charging gun handle
  addBox(g, w * 0.14, h * 0.2, d * 0.3, w * 0.46, h * 0.56, d * 0.06, p.plasticDark)
  addCyl(g, w * 0.07, w * 0.06, d * 0.34, w * 0.48, h * 0.6, d * 0.16, p.rubberBlack, 12, [
    Math.PI / 2,
    0,
    0,
  ])
  addCyl(g, w * 0.055, w * 0.055, d * 0.12, w * 0.48, h * 0.6, d * 0.34, p.metalChrome, 12, [
    Math.PI / 2,
    0,
    0,
  ])
  addBox(g, w * 0.09, h * 0.18, d * 0.12, w * 0.48, h * 0.47, d * 0.12, p.rubberBlack, [0.3, 0, 0])

  // Coiled charging cable loops hanging cleanly under wallbox
  addCyl(g, w * 0.06, w * 0.06, h * 0.08, 0, h * 0.16, -d * 0.04, p.metalDark, 10)
  for (let i = 0; i < 3; i++) {
    addTorus(g, w * 0.36, w * 0.042, 0, h * 0.16, -d * 0.12 + i * d * 0.14, p.rubberBlack, [
      0,
      0,
      0,
    ])
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildPowerOutlet: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Rear flush box collar + beveled faceplate
  addBox(g, w * 0.76, h * 0.78, d * 0.45, 0, h * 0.5, -d * 0.25, p.plasticDark)
  addBox(g, w, h, d * 0.42, 0, h * 0.5, d * 0.15, p.plasticWhite)
  addBox(g, w * 0.92, h * 0.92, d * 0.14, 0, h * 0.5, d * 0.38, p.ceramicWhite)

  // Center mounting screw
  addCyl(g, w * 0.045, w * 0.045, d * 0.1, 0, h * 0.5, d * 0.44, p.metalChrome, 10, [
    Math.PI / 2,
    0,
    0,
  ])

  // Upper & lower duplex receptacles (neutral slot, hot slot, ground pin)
  for (const sy of [0.27, 0.73]) {
    addBox(g, w * 0.48, h * 0.32, d * 0.12, 0, h * sy, d * 0.42, p.plasticWhite)
    addBox(g, w * 0.055, h * 0.13, d * 0.08, -w * 0.11, h * (sy + 0.03), d * 0.47, p.plasticDark)
    addBox(g, w * 0.055, h * 0.1, d * 0.08, w * 0.11, h * (sy + 0.03), d * 0.47, p.plasticDark)
    addCyl(g, w * 0.045, w * 0.045, d * 0.08, 0, h * (sy - 0.075), d * 0.47, p.plasticDark, 10, [
      Math.PI / 2,
      0,
      0,
    ])
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildThermostat: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const r = Math.min(w, h) * 0.48

  // Thin wall trim plate
  addBox(g, w, h, d * 0.22, 0, h * 0.5, -d * 0.38, p.plasticWhite)

  // Circular smart thermostat brushed metal rotary ring
  addCyl(g, r, r * 0.96, d * 0.65, 0, h * 0.5, d * 0.05, p.metalBrushed, 28, [Math.PI / 2, 0, 0])
  addTorus(g, r * 0.95, d * 0.16, 0, h * 0.5, d * 0.32, p.metalChrome, [0, 0, 0])

  // Recessed circular glossy OLED face & glowing status ring
  addCyl(g, r * 0.82, r * 0.82, d * 0.15, 0, h * 0.5, d * 0.38, p.screenGlow, 24, [
    Math.PI / 2,
    0,
    0,
  ])
  addTorus(g, r * 0.64, d * 0.07, 0, h * 0.5, d * 0.44, p.emissiveGreen, [0, 0, 0])
  addBox(g, r * 0.42, r * 0.18, d * 0.08, 0, h * 0.52, d * 0.45, p.emissiveWarm)

  return normalizeAndGroundGroup(g, w, h, d)
}

// ---------------------------------------------------------------------------
// Safety & Fire (8)
// ---------------------------------------------------------------------------

const buildAlarmKeypad: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Wall gasket & beveled main body
  addBox(g, w * 0.94, h * 0.92, d * 0.28, 0, h * 0.5, -d * 0.34, p.plasticDark)
  addBox(g, w, h, d * 0.56, 0, h * 0.5, d * 0.08, p.plasticWhite)

  // Upper LCD screen & 3 status LEDs
  addBox(g, w * 0.62, h * 0.24, d * 0.14, -w * 0.1, h * 0.74, d * 0.38, p.screenGlow)
  addCyl(g, h * 0.032, h * 0.032, d * 0.16, w * 0.3, h * 0.8, d * 0.38, p.emissiveGreen, 10, [
    Math.PI / 2,
    0,
    0,
  ])
  addCyl(g, h * 0.032, h * 0.032, d * 0.16, w * 0.38, h * 0.8, d * 0.38, p.emissiveWarm, 10, [
    Math.PI / 2,
    0,
    0,
  ])
  addCyl(g, h * 0.032, h * 0.032, d * 0.16, w * 0.34, h * 0.68, d * 0.38, p.emissiveRed, 10, [
    Math.PI / 2,
    0,
    0,
  ])

  // 3x4 tactile keypad buttons
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const bx = -w * 0.32 + c * w * 0.2
      const by = h * (0.5 - r * 0.12)
      addBox(g, w * 0.14, h * 0.085, d * 0.2, bx, by, d * 0.4, p.ceramicMatte)
    }
  }

  // 3 color-coded emergency quick keys on right
  const emergencyMats = [p.paintRed, p.paintBlue, p.paintYellow] as const
  for (let i = 0; i < 3; i++) {
    const matItem = emergencyMats[i] ?? p.paintRed
    addBox(g, w * 0.15, h * 0.1, d * 0.2, w * 0.33, h * (0.48 - i * 0.15), d * 0.4, matItem)
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildExitSign: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Wall/ceiling mounting canopy + rectangular housing
  addBox(g, w * 0.24, h * 0.14, d * 0.62, 0, h * 0.93, -d * 0.12, p.plasticWhite)
  addBox(g, w * 0.88, h * 0.72, d * 0.62, 0, h * 0.42, -d * 0.06, p.plasticWhite)

  // Glowing green illuminated face panel
  const faceZ = d * 0.28
  addBox(g, w * 0.8, h * 0.58, d * 0.12, 0, h * 0.42, faceZ, p.emissiveGreen)

  // Crisp 3D geometric white "E X I T" bars on the illuminated face
  const strokeZ = d * 0.36
  const strokeD = d * 0.06
  const letterH = h * 0.34
  const cy = h * 0.42
  const sw = w * 0.025
  // 'E'
  const ex = -w * 0.27
  addBox(g, sw, letterH, strokeD, ex - w * 0.04, cy, strokeZ, p.paintWhite)
  addBox(g, w * 0.09, sw, strokeD, ex, cy + letterH * 0.45, strokeZ, p.paintWhite)
  addBox(g, w * 0.08, sw, strokeD, ex - w * 0.005, cy, strokeZ, p.paintWhite)
  addBox(g, w * 0.09, sw, strokeD, ex, cy - letterH * 0.45, strokeZ, p.paintWhite)
  // 'X'
  const xx = -w * 0.09
  addBox(g, sw, letterH * 1.08, strokeD, xx, cy, strokeZ, p.paintWhite, [0, 0, 0.36])
  addBox(g, sw, letterH * 1.08, strokeD, xx, cy, strokeZ, p.paintWhite, [0, 0, -0.36])
  // 'I'
  const ix = w * 0.08
  addBox(g, sw, letterH, strokeD, ix, cy, strokeZ, p.paintWhite)
  // 'T'
  const tx = w * 0.24
  addBox(g, sw, letterH, strokeD, tx, cy, strokeZ, p.paintWhite)
  addBox(g, w * 0.11, sw, strokeD, tx, cy + letterH * 0.45, strokeZ, p.paintWhite)

  // Twin side-mounted adjustable emergency floodlight heads
  for (const sx of [-1, 1]) {
    addBox(g, w * 0.06, h * 0.08, d * 0.2, sx * w * 0.46, h * 0.56, d * 0.02, p.plasticWhite)
    addCyl(g, h * 0.13, h * 0.1, d * 0.42, sx * w * 0.49, h * 0.62, d * 0.14, p.plasticWhite, 14, [
      Math.PI / 2,
      0,
      0,
    ])
    addCyl(g, h * 0.11, h * 0.11, d * 0.06, sx * w * 0.49, h * 0.62, d * 0.36, p.emissiveWarm, 14, [
      Math.PI / 2,
      0,
      0,
    ])
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildFireAlarm: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Red cast backbox & beveled housing
  addBox(g, w, h, d * 0.66, 0, h * 0.5, -d * 0.14, p.paintRed)
  addBox(g, w * 0.88, h * 0.88, d * 0.2, 0, h * 0.5, d * 0.24, p.paintRed)

  // Upper horn louver slots + white alert strip
  addBox(g, w * 0.72, h * 0.14, d * 0.1, 0, h * 0.8, d * 0.33, p.paintWhite)
  for (let i = 0; i < 3; i++) {
    addBox(g, w * 0.64, h * 0.024, d * 0.08, 0, h * (0.66 - i * 0.045), d * 0.34, p.plasticDark)
  }

  // Recessed pull cavity + T-bar pull handle
  addBox(g, w * 0.68, h * 0.38, d * 0.12, 0, h * 0.32, d * 0.32, p.plasticDark)
  addBox(g, w * 0.58, h * 0.16, d * 0.18, 0, h * 0.36, d * 0.4, p.paintWhite)
  addBox(g, w * 0.48, h * 0.07, d * 0.14, 0, h * 0.28, d * 0.45, p.paintRed)

  // Top xenon strobe dome
  addSphere(g, w * 0.18, 0, h * 0.8, d * 0.42, p.emissiveWarm, [1, 0.7, 0.7], 12)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildFireDetector: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Wall-mounted red notification/fire detector housing
  addBox(g, w, h, d * 0.52, 0, h * 0.5, -d * 0.22, p.paintRed)
  // Upper louvered horn grill
  addBox(g, w * 0.8, h * 0.28, d * 0.14, 0, h * 0.78, d * 0.08, p.plasticDark)
  for (let i = 0; i < 4; i++) {
    addBox(g, w * 0.78, h * 0.025, d * 0.12, 0, h * (0.68 + i * 0.06), d * 0.12, p.paintRed)
  }

  // Protruding clear/warm strobe beacon housing
  addBox(g, w * 0.68, h * 0.32, d * 0.38, 0, h * 0.44, d * 0.22, p.glass)
  addCyl(g, w * 0.18, w * 0.22, h * 0.18, 0, h * 0.44, d * 0.2, p.emissiveWarm, 12)

  // Lower circular optical/thermal sensor puck + status LED
  addCyl(g, w * 0.3, w * 0.26, d * 0.26, 0, h * 0.16, d * 0.15, p.plasticWhite, 16, [
    Math.PI / 2,
    0,
    0,
  ])
  addCyl(g, w * 0.06, w * 0.06, d * 0.08, w * 0.14, h * 0.16, d * 0.28, p.emissiveRed, 10, [
    Math.PI / 2,
    0,
    0,
  ])

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildFireExtinguisher: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const tankR = Math.min(w, d) * 0.36
  const tankH = h * 0.66

  // Protective rubber base ring + red steel pressure cylinder + domed shoulder
  addCyl(g, tankR * 1.03, tankR * 1.04, h * 0.06, 0, h * 0.03, 0, p.rubberBlack, 20)
  addCyl(g, tankR, tankR, tankH, 0, h * 0.06 + tankH * 0.5, 0, p.paintRed, 22)
  addSphere(g, tankR, 0, h * 0.06 + tankH, 0, p.paintRed, [1, 0.55, 1], 18)

  // White instruction label wrap & red header band cleanly proud of cylinder (zero coplanar clipping)
  addCyl(g, tankR * 1.036, tankR * 1.036, tankH * 0.42, 0, h * 0.4, 0, p.ceramicWhite, 22)
  addCyl(g, tankR * 1.046, tankR * 1.046, tankH * 0.08, 0, h * 0.52, 0, p.paintRed, 22)

  // Brass/chrome valve neck, pressure gauge, safety pin & squeeze levers
  const neckY = h * 0.82
  addCyl(g, tankR * 0.26, tankR * 0.3, h * 0.11, 0, neckY, 0, p.metalCopper, 14)
  // Pressure gauge
  addCyl(g, tankR * 0.18, tankR * 0.18, tankR * 0.12, 0, neckY + h * 0.02, tankR * 0.34, p.metalChrome, 14, [
    Math.PI / 2,
    0,
    0,
  ])
  addCyl(g, tankR * 0.13, tankR * 0.13, tankR * 0.04, 0, neckY + h * 0.02, tankR * 0.4, p.emissiveGreen, 12, [
    Math.PI / 2,
    0,
    0,
  ])
  // Carry handle & upper squeeze trigger
  addBox(g, tankR * 0.2, h * 0.028, tankR * 1.1, 0, neckY + h * 0.06, -tankR * 0.45, p.metalDark, [
    -0.12,
    0,
    0,
  ])
  addBox(g, tankR * 0.18, h * 0.026, tankR * 1.15, 0, neckY + h * 0.13, -tankR * 0.48, p.metalDark, [
    0.26,
    0,
    0,
  ])
  // Safety pull ring
  addTorus(g, tankR * 0.14, tankR * 0.025, tankR * 0.28, neckY + h * 0.05, 0, p.metalChrome, [
    0,
    Math.PI / 2,
    0,
  ])

  // Side discharge hose & flared conical nozzle horn
  addCyl(g, tankR * 0.1, tankR * 0.1, tankR * 0.65, tankR * 0.52, neckY + h * 0.02, 0, p.rubberBlack, 10, [
    0,
    0,
    Math.PI / 2,
  ])
  addCyl(g, tankR * 0.1, tankR * 0.1, h * 0.44, tankR * 0.88, h * 0.61, 0, p.rubberBlack, 10)
  addCyl(g, tankR * 0.12, tankR * 0.26, h * 0.2, tankR * 0.88, h * 0.3, 0, p.plasticDark, 14)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildHydrant: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const baseR = Math.min(w, d) * 0.34
  const barrelR = baseR * 0.62

  // Ground flange plate with 8 anchor bolts
  addCyl(g, baseR, baseR * 1.05, h * 0.08, 0, h * 0.04, 0, p.paintRed, 20)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    addCyl(
      g,
      baseR * 0.08,
      baseR * 0.08,
      h * 0.045,
      Math.cos(a) * baseR * 0.82,
      h * 0.09,
      Math.sin(a) * baseR * 0.82,
      p.metalBrushed,
      6,
    )
  }

  // Cast-iron vertical barrel + 6 vertical cast ribs
  addCyl(g, barrelR * 0.96, barrelR, h * 0.66, 0, h * 0.41, 0, p.paintRed, 20)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    addBox(
      g,
      barrelR * 0.14,
      h * 0.52,
      barrelR * 0.14,
      Math.cos(a) * barrelR * 0.96,
      h * 0.38,
      Math.sin(a) * barrelR * 0.96,
      p.paintRed,
      [0, -a, 0],
    )
  }

  // Upper collar flange + domed bonnet + pentagonal operating nut
  addCyl(g, barrelR * 1.24, barrelR * 1.24, h * 0.06, 0, h * 0.74, 0, p.paintRed, 20)
  addSphere(g, barrelR * 0.98, 0, h * 0.77, 0, p.paintRed, [1, 0.72, 1], 18)
  addCyl(g, barrelR * 0.28, barrelR * 0.32, h * 0.09, 0, h * 0.94, 0, p.metalBrushed, 5)

  // Left & right hose nozzle outlets + hex caps
  for (const sx of [-1, 1]) {
    addCyl(
      g,
      barrelR * 0.34,
      barrelR * 0.38,
      baseR * 0.56,
      sx * (barrelR + baseR * 0.2),
      h * 0.56,
      0,
      p.paintRed,
      14,
      [0, 0, Math.PI / 2],
    )
    addCyl(
      g,
      barrelR * 0.38,
      barrelR * 0.38,
      baseR * 0.14,
      sx * (barrelR + baseR * 0.5),
      h * 0.56,
      0,
      p.metalChrome,
      6,
      [0, 0, Math.PI / 2],
    )
    // Hanging chain accent
    addTorus(g, barrelR * 0.22, barrelR * 0.03, sx * (barrelR + baseR * 0.32), h * 0.44, 0, p.metalDark, [
      0,
      Math.PI / 2,
      0,
    ])
  }

  // Front large pumper steamer nozzle + cap
  addCyl(
    g,
    barrelR * 0.48,
    barrelR * 0.52,
    baseR * 0.5,
    0,
    h * 0.53,
    barrelR + baseR * 0.16,
    p.paintRed,
    16,
    [Math.PI / 2, 0, 0],
  )
  addCyl(
    g,
    barrelR * 0.5,
    barrelR * 0.5,
    baseR * 0.14,
    0,
    h * 0.53,
    barrelR + baseR * 0.44,
    p.metalChrome,
    6,
    [Math.PI / 2, 0, 0],
  )

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildSmokeDetector: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const r = Math.min(w, d) * 0.5

  // Ceiling mounting base plate
  addCyl(g, r, r * 0.98, h * 0.36, 0, h * 0.82, 0, p.plasticWhite, 24)
  // Recessed dark smoke-intake louver band with radial fins
  addCyl(g, r * 0.88, r * 0.86, h * 0.28, 0, h * 0.5, 0, p.plasticDark, 24)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    addBox(
      g,
      r * 0.08,
      h * 0.3,
      r * 0.14,
      Math.cos(a) * r * 0.88,
      h * 0.5,
      Math.sin(a) * r * 0.88,
      p.plasticWhite,
      [0, -a, 0],
    )
  }
  // Lower tapered face + central test button + red LED
  addCyl(g, r * 0.9, r * 0.78, h * 0.3, 0, h * 0.22, 0, p.plasticWhite, 24)
  addCyl(g, r * 0.24, r * 0.22, h * 0.12, 0, h * 0.06, 0, p.ceramicMatte, 16)
  addCyl(g, r * 0.06, r * 0.06, h * 0.08, r * 0.42, h * 0.08, 0, p.emissiveRed, 10)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildSprinkler: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const r = Math.min(w, d) * 0.5

  // Chrome ceiling escutcheon trim plate + threaded brass riser boss
  addCyl(g, r, r * 0.9, h * 0.22, 0, h * 0.89, 0, p.metalChrome, 24)
  addCyl(g, r * 0.34, r * 0.28, h * 0.24, 0, h * 0.68, 0, p.metalCopper, 14)

  // Twin brass frame arms descending to deflector boss
  for (const sx of [-1, 1]) {
    addBox(g, r * 0.08, h * 0.56, r * 0.09, sx * r * 0.26, h * 0.42, 0, p.metalCopper, [
      0,
      0,
      sx * 0.22,
    ])
  }

  // Red glass thermal trigger bulb in center
  addCyl(g, r * 0.08, r * 0.08, h * 0.38, 0, h * 0.4, 0, p.emissiveRed, 12)

  // Bottom toothed brass deflector wheel
  addCyl(g, r * 0.46, r * 0.46, h * 0.08, 0, h * 0.1, 0, p.metalCopper, 16)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    addBox(
      g,
      r * 0.14,
      h * 0.08,
      r * 0.06,
      Math.cos(a) * r * 0.48,
      h * 0.09,
      Math.sin(a) * r * 0.48,
      p.metalCopper,
      [0, -a, 0],
    )
  }

  return normalizeAndGroundGroup(g, w, h, d)
}

// ---------------------------------------------------------------------------
// Small Appliances & Electronics (9)
// ---------------------------------------------------------------------------

const buildCoffeeMachine: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Base drip tray & stainless grate cleanly proud
  addBox(g, w * 0.94, h * 0.12, d * 0.96, 0, h * 0.06, 0, p.metalDark)
  addBox(g, w * 0.82, h * 0.024, d * 0.48, 0, h * 0.132, d * 0.2, p.metalBrushed)

  // Rear translucent water reservoir tank + main vertical stainless tower
  addBox(g, w * 0.88, h * 0.72, d * 0.28, 0, h * 0.48, -d * 0.34, p.glass)
  addBox(g, w * 0.9, h * 0.06, d * 0.3, 0, h * 0.86, -d * 0.34, p.plasticDark)
  addBox(g, w * 0.94, h * 0.82, d * 0.34, 0, h * 0.53, -d * 0.04, p.metalBrushed)

  // Overhanging brew head + front control strip + pressure dial proudly offset
  addBox(g, w * 0.92, h * 0.26, d * 0.38, 0, h * 0.84, d * 0.24, p.metalDark)
  addCyl(g, w * 0.12, w * 0.12, d * 0.04, 0, h * 0.84, d * 0.455, p.ceramicWhite, 14, [
    Math.PI / 2,
    0,
    0,
  ])
  addCyl(g, w * 0.045, w * 0.045, d * 0.04, -w * 0.28, h * 0.84, d * 0.455, p.emissiveGreen, 10, [
    Math.PI / 2,
    0,
    0,
  ])

  // Portafilter basket + angled handle + side steam wand
  addCyl(g, w * 0.22, w * 0.2, h * 0.1, 0, h * 0.66, d * 0.24, p.metalChrome, 16)
  addCyl(g, w * 0.045, w * 0.055, d * 0.38, 0, h * 0.65, d * 0.44, p.plasticDark, 10, [
    Math.PI / 2,
    0,
    0,
  ])
  addCyl(g, w * 0.025, w * 0.025, h * 0.28, w * 0.34, h * 0.56, d * 0.22, p.metalChrome, 8, [
    0.15,
    0,
    -0.2,
  ])

  // Ceramic espresso mug resting on drip grate
  const mugR = w * 0.22
  addCyl(g, mugR, mugR * 0.86, h * 0.28, 0, h * 0.27, d * 0.22, p.ceramicWhite, 16)
  addTorus(g, mugR * 0.5, mugR * 0.14, mugR * 1.05, h * 0.27, d * 0.22, p.ceramicWhite, [0, 0, 0])

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildKettle: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()
  const bodyR = Math.min(w * 0.36, d * 0.46)

  // 360-degree swivel power base + glowing power switch
  addCyl(g, bodyR * 1.04, bodyR * 1.08, h * 0.11, 0, h * 0.055, 0, p.plasticDark, 22)
  addBox(g, bodyR * 0.24, h * 0.05, bodyR * 0.18, bodyR * 0.92, h * 0.07, 0, p.emissiveWarm)

  // Tapered brushed stainless steel kettle vessel + water level window
  addCyl(g, bodyR * 0.78, bodyR, h * 0.72, 0, h * 0.47, 0, p.metalBrushed, 24)
  addBox(g, bodyR * 0.16, h * 0.46, bodyR * 0.12, 0, h * 0.46, bodyR * 0.88, p.glass)

  // Hinged domed lid + center lid lift knob
  addCyl(g, bodyR * 0.72, bodyR * 0.78, h * 0.08, 0, h * 0.86, 0, p.metalChrome, 20)
  addSphere(g, bodyR * 0.2, 0, h * 0.94, 0, p.plasticDark, [1, 0.7, 1], 12)

  // Angled pouring spout on -X side
  addCyl(
    g,
    bodyR * 0.14,
    bodyR * 0.24,
    w * 0.28,
    -bodyR * 0.95,
    h * 0.72,
    0,
    p.metalBrushed,
    12,
    [0, 0, 0.82],
  )

  // Ergonomic D-handle on +X side
  addBox(g, w * 0.22, h * 0.07, bodyR * 0.26, bodyR * 0.98, h * 0.76, 0, p.plasticDark)
  addBox(g, w * 0.1, h * 0.56, bodyR * 0.28, bodyR * 1.18, h * 0.49, 0, p.plasticDark)
  addBox(g, w * 0.22, h * 0.07, bodyR * 0.26, bodyR * 0.98, h * 0.22, 0, p.plasticDark)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildToaster: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // 4 rubber feet
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addCyl(g, w * 0.055, w * 0.06, h * 0.07, sx * w * 0.34, h * 0.035, sz * d * 0.34, p.rubberBlack, 10)
    }
  }

  // Rounded stainless toaster body + lower matte trim skirt
  addBox(g, w * 0.9, h * 0.12, d * 0.9, 0, h * 0.11, 0, p.plasticDark)
  addRoundedRectExtrude(g, w * 0.88, d * 0.88, h * 0.78, d * 0.22, 0, h * 0.54, 0, p.metalBrushed)

  // Top chrome bezel plate + 2 recessed dark toast slots
  addBox(g, w * 0.78, h * 0.03, d * 0.72, 0, h * 0.94, 0, p.metalChrome)
  for (const sz of [-0.18, 0.18]) {
    addBox(g, w * 0.66, h * 0.06, d * 0.17, 0, h * 0.94, sz * d, p.plasticDark)
  }

  // Right-end carriage lever slot, press handle, browning knob & cancel button
  addBox(g, w * 0.04, h * 0.44, d * 0.1, w * 0.45, h * 0.58, 0, p.plasticDark)
  addBox(g, w * 0.12, h * 0.08, d * 0.26, w * 0.5, h * 0.7, 0, p.plasticDark)
  addCyl(g, h * 0.11, h * 0.12, w * 0.07, w * 0.46, h * 0.28, -d * 0.18, p.metalChrome, 14, [
    0,
    0,
    Math.PI / 2,
  ])
  addCyl(g, h * 0.055, h * 0.055, w * 0.06, w * 0.46, h * 0.28, d * 0.18, p.emissiveRed, 10, [
    0,
    0,
    Math.PI / 2,
  ])

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildIron: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Helper to build a true teardrop/pointed steam-iron planform shape in (X length, Y width)
  const makeIronPlanform = (len: number, wid: number): THREE.Shape => {
    const s = new THREE.Shape()
    const hw = wid * 0.5
    s.moveTo(-len * 0.48, -hw * 0.86)
    s.quadraticCurveTo(-len * 0.52, 0, -len * 0.48, hw * 0.86)
    s.bezierCurveTo(-len * 0.14, hw * 1.05, len * 0.22, hw * 0.72, len * 0.5, 0)
    s.bezierCurveTo(len * 0.22, -hw * 0.72, -len * 0.14, -hw * 1.05, -len * 0.48, -hw * 0.86)
    return s
  }

  const extrudePlanform = (
    len: number,
    wid: number,
    thick: number,
    yBot: number,
    xOff: number,
    mat: THREE.Material,
    bevel = 0.004,
  ): void => {
    const safeBevel = Math.min(bevel, len * 0.06, wid * 0.08, thick * 0.35)
    const geom = new THREE.ExtrudeGeometry(makeIronPlanform(len, wid), {
      depth: thick,
      bevelEnabled: safeBevel > 1e-4,
      bevelThickness: safeBevel,
      bevelSize: safeBevel,
      bevelSegments: 2,
      curveSegments: 16,
    })
    geom.rotateX(-Math.PI / 2)
    const mesh = new THREE.Mesh(geom, mat)
    mesh.position.set(xOff, yBot, 0)
    g.add(mesh)
  }

  // 1. Sleek tapered stainless-steel soleplate resting flat on y = 0
  extrudePlanform(w * 0.98, d * 0.96, h * 0.09, 0.004, 0, p.metalChrome, 0.004)
  // 2. Sculpted white lower body deck & translucent blue steam water tank tapering cleanly upward
  extrudePlanform(w * 0.9, d * 0.86, h * 0.18, h * 0.1, -w * 0.02, p.plasticWhite, 0.008)
  extrudePlanform(w * 0.78, d * 0.72, h * 0.22, h * 0.26, -w * 0.04, p.paintBlue, 0.01)
  // 3. Temperature fabric selector dial nested on top deck beneath handle arch
  addCyl(g, d * 0.18, d * 0.2, h * 0.08, -w * 0.06, h * 0.53, 0, p.plasticDark, 16)
  addCyl(g, d * 0.12, d * 0.12, h * 0.09, -w * 0.06, h * 0.54, 0, p.metalChrome, 14)

  // 4. Sculpted swept-back open ergonomic top handle (front riser + horizontal grip + steam burst buttons)
  addBox(g, w * 0.16, h * 0.42, d * 0.28, w * 0.1, h * 0.65, 0, p.plasticWhite, [0, 0, 0.52])
  addRoundedRectExtrude(g, w * 0.56, d * 0.28, h * 0.15, d * 0.08, -w * 0.14, h * 0.84, 0, p.plasticWhite)
  addRoundedRectExtrude(g, w * 0.36, d * 0.3, h * 0.12, d * 0.07, -w * 0.16, h * 0.89, 0, p.rubberBlack)
  // Dual steam/spray push buttons at handle thumb rest + precision spray nozzle at tip
  addCyl(g, d * 0.065, d * 0.065, h * 0.06, w * 0.08, h * 0.93, -d * 0.06, p.paintBlue, 10)
  addCyl(g, d * 0.065, d * 0.065, h * 0.06, w * 0.08, h * 0.93, d * 0.06, p.metalChrome, 10)
  addCyl(g, d * 0.045, d * 0.055, w * 0.06, w * 0.32, h * 0.44, 0, p.metalChrome, 10, [0, 0, Math.PI / 2])

  // 5. Rear standing heel rest flange & rubber power-cord flex boot at -X
  addBox(g, w * 0.07, h * 0.68, d * 0.64, -w * 0.44, h * 0.46, 0, p.plasticDark, [0, 0, 0.14])
  addCyl(g, d * 0.05, d * 0.07, w * 0.12, -w * 0.5, h * 0.68, 0, p.rubberBlack, 10, [0, 0, Math.PI / 2])

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildSewingMachine: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Flatbed base + brushed stainless needle plate
  addBox(g, w * 0.94, h * 0.18, d * 0.88, 0, h * 0.09, 0, p.plasticWhite)
  addBox(g, w * 0.24, h * 0.025, d * 0.42, -w * 0.28, h * 0.185, d * 0.06, p.metalBrushed)

  // Right vertical column pillar
  addBox(g, w * 0.28, h * 0.68, d * 0.72, w * 0.32, h * 0.5, 0, p.plasticWhite)

  // Overhanging upper horizontal arm + left needle head housing
  addBox(g, w * 0.86, h * 0.26, d * 0.62, -w * 0.02, h * 0.78, 0, p.plasticWhite)
  addBox(g, w * 0.2, h * 0.38, d * 0.58, -w * 0.35, h * 0.64, 0, p.plasticWhite)

  // Needle bar, presser foot & work light
  addCyl(g, w * 0.012, w * 0.008, h * 0.28, -w * 0.32, h * 0.36, d * 0.06, p.metalChrome, 8)
  addBox(g, w * 0.07, h * 0.03, d * 0.14, -w * 0.32, h * 0.22, d * 0.06, p.metalChrome)
  addBox(g, w * 0.06, h * 0.04, d * 0.12, -w * 0.22, h * 0.62, d * 0.06, p.emissiveWarm)

  // Stitch selector dial, tension knob & reverse lever on front face
  addCyl(g, h * 0.09, h * 0.095, d * 0.12, w * 0.32, h * 0.52, d * 0.36, p.metalDark, 16, [
    Math.PI / 2,
    0,
    0,
  ])
  addCyl(g, h * 0.055, h * 0.055, d * 0.1, -w * 0.05, h * 0.78, d * 0.32, p.plasticDark, 14, [
    Math.PI / 2,
    0,
    0,
  ])
  addBox(g, w * 0.18, h * 0.11, d * 0.05, w * 0.1, h * 0.78, d * 0.32, p.screenGlow)

  // Right-side handwheel
  addCyl(g, h * 0.16, h * 0.16, w * 0.09, w * 0.49, h * 0.72, 0, p.ceramicMatte, 20, [
    0,
    0,
    Math.PI / 2,
  ])
  addCyl(g, h * 0.08, h * 0.08, w * 0.11, w * 0.5, h * 0.72, 0, p.metalChrome, 14, [
    0,
    0,
    Math.PI / 2,
  ])

  // Top spool pin + thread spool
  addCyl(g, w * 0.012, w * 0.012, h * 0.14, w * 0.24, h * 0.96, -d * 0.06, p.metalChrome, 8)
  addCyl(g, w * 0.045, w * 0.045, h * 0.1, w * 0.24, h * 0.95, -d * 0.06, p.paintRed, 14)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildComputer: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Monitor pedestal base & tilted aluminum neck
  addBox(g, w * 0.32, h * 0.03, d * 0.56, 0, h * 0.015, -d * 0.16, p.metalBrushed)
  addBox(g, w * 0.12, h * 0.38, d * 0.07, 0, h * 0.22, -d * 0.26, p.metalBrushed, [-0.18, 0, 0])

  // Widescreen display chassis, brushed lower chin & glowing screen
  const monY = h * 0.62
  const monH = h * 0.72
  addBox(g, w, monH, d * 0.14, 0, monY, -d * 0.16, p.plasticDark)
  addBox(g, w, monH * 0.14, d * 0.15, 0, monY - monH * 0.43, -d * 0.15, p.metalBrushed)
  addBox(g, w * 0.95, monH * 0.8, d * 0.04, 0, monY + monH * 0.06, -d * 0.08, p.screenGlow)
  // Tiny webcam dot at top center
  addCyl(g, w * 0.01, w * 0.01, d * 0.03, 0, monY + monH * 0.47, -d * 0.08, p.metalChrome, 8, [
    Math.PI / 2,
    0,
    0,
  ])

  // Low-profile wireless keyboard & sculpted mouse in front
  const kbW = w * 0.58
  const kbD = d * 0.34
  addBox(g, kbW, h * 0.03, kbD, -w * 0.08, h * 0.02, d * 0.3, p.metalBrushed, [0.1, 0, 0])
  for (let row = 0; row < 4; row++) {
    addBox(
      g,
      kbW * 0.92,
      h * 0.016,
      kbD * 0.16,
      -w * 0.08,
      h * 0.038,
      d * (0.2 + row * 0.068),
      p.plasticDark,
      [0.1, 0, 0],
    )
  }
  addSphere(g, w * 0.05, w * 0.34, h * 0.03, d * 0.32, p.plasticWhite, [0.9, 0.45, 1.5], 12)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildTelevision: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Wide central pedestal base & vertical support column
  addBox(g, w * 0.42, h * 0.04, d * 0.78, 0, h * 0.02, 0, p.metalDark)
  addBox(g, w * 0.14, h * 0.24, d * 0.18, 0, h * 0.14, -d * 0.08, p.metalBrushed)
  // Flanking splayed feet accents for stability aesthetic
  for (const sx of [-1, 1]) {
    addBox(g, w * 0.04, h * 0.035, d * 0.68, sx * w * 0.34, h * 0.02, 0, p.metalBrushed)
    addBox(g, w * 0.04, h * 0.15, d * 0.08, sx * w * 0.34, h * 0.09, -d * 0.04, p.metalDark)
  }

  // Main widescreen panel bezel + rear electronics housing + glowing 16:9 screen
  const screenH = h * 0.84
  const screenY = h * 0.58
  addBox(g, w, screenH, d * 0.12, 0, screenY, -d * 0.04, p.plasticDark)
  addBox(g, w * 0.76, screenH * 0.64, d * 0.14, 0, screenY - screenH * 0.08, -d * 0.14, p.plasticDark)
  addBox(g, w * 0.96, screenH * 0.93, d * 0.04, 0, screenY, d * 0.02, p.screenGlow)

  // Compact soundbar resting along the front of the base
  addBox(g, w * 0.56, h * 0.075, d * 0.22, 0, h * 0.06, d * 0.3, p.plasticDark)
  addBox(g, w * 0.54, h * 0.055, d * 0.04, 0, h * 0.06, d * 0.41, p.metalBrushed)
  addBox(g, w * 0.02, h * 0.02, d * 0.03, w * 0.22, h * 0.06, d * 0.42, p.emissiveGreen)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildFlatScreenTv: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // Rear low-profile VESA wall mount bracket
  addBox(g, w * 0.48, h * 0.46, d * 0.35, 0, h * 0.5, -d * 0.32, p.metalDark)
  // Metallic outer perimeter bezel + main ultra-thin body
  addBox(g, w, h, d * 0.42, 0, h * 0.5, d * 0.06, p.metalBrushed)
  addBox(g, w * 0.99, h * 0.985, d * 0.44, 0, h * 0.5, d * 0.09, p.plasticDark)
  // Glowing OLED screen surface
  addBox(g, w * 0.96, h * 0.94, d * 0.12, 0, h * 0.5, d * 0.34, p.screenGlow)
  // Bottom center IR receiver & standby LED
  addBox(g, w * 0.06, h * 0.024, d * 0.22, 0, h * 0.012, d * 0.24, p.plasticDark)
  addBox(g, w * 0.015, h * 0.012, d * 0.06, 0, h * 0.012, d * 0.36, p.emissiveRed)

  return normalizeAndGroundGroup(g, w, h, d)
}

const buildStereoSpeaker: SlugBuilderFn = (w, h, d, p) => {
  const g = new THREE.Group()

  // 4 brass isolation spike feet + weighted plinth
  const plinthH = h * 0.04
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addCyl(g, w * 0.06, w * 0.02, h * 0.03, sx * w * 0.38, h * 0.015, sz * d * 0.38, p.metalCopper, 8)
    }
  }
  addBox(g, w, plinthH, d, 0, h * 0.03 + plinthH / 2, 0, p.metalDark)

  // Tall wood-veneer cabinet + matte acoustic front baffle
  const cabH = h * 0.93
  const cabY = h * 0.07 + cabH / 2
  addBox(g, w * 0.9, cabH, d * 0.88, 0, cabY, -d * 0.02, p.woodDark)
  addBox(g, w * 0.82, cabH * 0.94, d * 0.08, 0, cabY, d * 0.43, p.plasticDark)

  // Tweeter dome + waveguide ring
  const faceZ = d * 0.48
  addTorus(g, w * 0.16, w * 0.025, 0, h * 0.86, faceZ, p.metalChrome, [0, 0, 0])
  addSphere(g, w * 0.09, 0, h * 0.86, faceZ, p.metalDark, [1, 1, 0.55], 12)

  // Midrange driver + dual large woofers
  const driverSpec: ReadonlyArray<readonly [number, number]> = [
    [0.68, 0.26],
    [0.45, 0.33],
    [0.24, 0.33],
  ]
  for (const [yFrac, rFrac] of driverSpec) {
    const r = w * rFrac
    addTorus(g, r, w * 0.032, 0, h * yFrac, faceZ, p.rubberBlack, [0, 0, 0])
    addCyl(g, r * 0.88, r * 0.4, d * 0.06, 0, h * yFrac, faceZ - d * 0.02, p.metalDark, 20, [
      Math.PI / 2,
      0,
      0,
    ])
    addSphere(g, r * 0.24, 0, h * yFrac, faceZ, p.metalBrushed, [1, 1, 0.6], 12)
  }

  // Bottom bass-reflex port slot
  addBox(g, w * 0.54, h * 0.038, d * 0.06, 0, h * 0.11, faceZ, p.rubberBlack)

  return normalizeAndGroundGroup(g, w, h, d)
}

export const APPLIANCE_MEP_BUILDERS: Record<string, SlugBuilderFn> = {
  // HVAC & MEP (9)
  'ac-block': buildAcBlock,
  'air-conditioner': buildAirConditioner,
  'air-conditioner-block': buildAirConditionerBlock,
  'air-conditioning': buildAirConditioning,
  'ceiling-fan': buildCeilingFan,
  'electric-panel': buildElectricPanel,
  'ev-wall-charger': buildEvWallCharger,
  'power-outlet-moa09g0o': buildPowerOutlet,
  thermostat: buildThermostat,

  // Safety & Fire (8)
  'alarm-keypad': buildAlarmKeypad,
  'exit-sign': buildExitSign,
  'fire-alarm': buildFireAlarm,
  'fire-detector': buildFireDetector,
  'fire-extinguisher': buildFireExtinguisher,
  hydrant: buildHydrant,
  'smoke-detector': buildSmokeDetector,
  sprinkler: buildSprinkler,

  // Small Appliances & Electronics (9)
  'coffee-machine': buildCoffeeMachine,
  kettle: buildKettle,
  toaster: buildToaster,
  iron: buildIron,
  'sewing-machine': buildSewingMachine,
  computer: buildComputer,
  television: buildTelevision,
  'flat-screen-tv': buildFlatScreenTv,
  'stereo-speaker': buildStereoSpeaker,
}
