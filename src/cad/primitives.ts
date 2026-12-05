/**
 * Shared clean-room MIT procedural Three.js geometry & fresh PBR material helpers.
 * Strictly React-free, editor-free, and node:*-free.
 *
 * INVARIANT: Always create fresh materials per build call (never cache global singletons)
 * so Pascal <GeometrySystem> disposal never breaks sibling meshes.
 */

import * as THREE from 'three'

export type MaterialPalette = {
  woodWarm: THREE.MeshStandardMaterial
  woodDark: THREE.MeshStandardMaterial
  woodLight: THREE.MeshStandardMaterial
  fabricNeutral: THREE.MeshStandardMaterial
  fabricAccent: THREE.MeshStandardMaterial
  leatherDark: THREE.MeshStandardMaterial
  metalChrome: THREE.MeshStandardMaterial
  metalBrushed: THREE.MeshStandardMaterial
  metalDark: THREE.MeshStandardMaterial
  metalCopper: THREE.MeshStandardMaterial
  ceramicWhite: THREE.MeshStandardMaterial
  ceramicMatte: THREE.MeshStandardMaterial
  glass: THREE.MeshStandardMaterial
  mirror: THREE.MeshStandardMaterial
  plasticWhite: THREE.MeshStandardMaterial
  plasticDark: THREE.MeshStandardMaterial
  rubberBlack: THREE.MeshStandardMaterial
  foliageDark: THREE.MeshStandardMaterial
  foliageLight: THREE.MeshStandardMaterial
  barkBrown: THREE.MeshStandardMaterial
  terracotta: THREE.MeshStandardMaterial
  stoneLight: THREE.MeshStandardMaterial
  stoneDark: THREE.MeshStandardMaterial
  screenGlow: THREE.MeshStandardMaterial
  emissiveWarm: THREE.MeshStandardMaterial
  emissiveGreen: THREE.MeshStandardMaterial
  emissiveRed: THREE.MeshStandardMaterial
  feltGreen: THREE.MeshStandardMaterial
  paintRed: THREE.MeshStandardMaterial
  paintBlue: THREE.MeshStandardMaterial
  paintYellow: THREE.MeshStandardMaterial
  paintWhite: THREE.MeshStandardMaterial
  custom: (hex: number, roughness?: number, metalness?: number) => THREE.MeshStandardMaterial
}

function mat(
  color: number,
  roughness: number,
  metalness = 0.0,
  extra?: Partial<THREE.MeshStandardMaterialParameters>,
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    ...extra,
  })
}

export function createMitMaterialPalette(accentHex?: number): MaterialPalette {
  const accent = accentHex ?? 0x5c7285
  return {
    woodWarm: mat(0xa8764c, 0.58, 0.02),
    woodDark: mat(0x5a3b26, 0.52, 0.03),
    woodLight: mat(0xd2b48c, 0.62, 0.02),
    fabricNeutral: mat(0xc8c2b8, 0.88, 0.0),
    fabricAccent: mat(accent, 0.85, 0.0),
    leatherDark: mat(0x3a2c24, 0.48, 0.04),
    metalChrome: mat(0xdce2e8, 0.16, 0.92),
    metalBrushed: mat(0xb8bec6, 0.34, 0.86),
    metalDark: mat(0x2c3036, 0.42, 0.78),
    metalCopper: mat(0xc87d55, 0.28, 0.88),
    ceramicWhite: mat(0xf2f1ed, 0.18, 0.02),
    ceramicMatte: mat(0xe3dfd7, 0.52, 0.01),
    glass: mat(0xcfe4ee, 0.08, 0.1, { transparent: true, opacity: 0.42 }),
    mirror: mat(0xdde6ec, 0.05, 0.96),
    plasticWhite: mat(0xededeb, 0.38, 0.02),
    plasticDark: mat(0x26292e, 0.45, 0.05),
    rubberBlack: mat(0x1f2124, 0.88, 0.02),
    foliageDark: mat(0x386137, 0.78, 0.0),
    foliageLight: mat(0x55844a, 0.74, 0.0),
    barkBrown: mat(0x634832, 0.9, 0.0),
    terracotta: mat(0xb86844, 0.76, 0.0),
    stoneLight: mat(0xcbc6bc, 0.78, 0.02),
    stoneDark: mat(0x5c5c5a, 0.72, 0.04),
    screenGlow: mat(0x1e2836, 0.14, 0.25, { emissive: 0x162438, emissiveIntensity: 0.35 }),
    emissiveWarm: mat(0xfff1d6, 0.2, 0.0, { emissive: 0xffe4b5, emissiveIntensity: 0.75 }),
    emissiveGreen: mat(0x2fb364, 0.3, 0.05, { emissive: 0x1d9a4f, emissiveIntensity: 0.8 }),
    emissiveRed: mat(0xc9352b, 0.32, 0.05, { emissive: 0xb02218, emissiveIntensity: 0.45 }),
    feltGreen: mat(0x1f6e43, 0.92, 0.0),
    paintRed: mat(0xb8322a, 0.36, 0.12),
    paintBlue: mat(0x2e5b88, 0.32, 0.25),
    paintYellow: mat(0xd9a834, 0.42, 0.08),
    paintWhite: mat(0xebeae6, 0.45, 0.04),
    custom: (hex: number, roughness = 0.55, metalness = 0.05) => mat(hex, roughness, metalness),
  }
}

export function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
  rot?: [number, number, number],
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
  mesh.position.set(x, y, z)
  if (rot) mesh.rotation.set(rot[0], rot[1], rot[2])
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

export function addCyl(
  parent: THREE.Object3D,
  rTop: number,
  rBot: number,
  h: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
  radialSegments = 16,
  rot?: [number, number, number],
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, radialSegments), material)
  mesh.position.set(x, y, z)
  if (rot) mesh.rotation.set(rot[0], rot[1], rot[2])
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

export function addSphere(
  parent: THREE.Object3D,
  r: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
  scale?: [number, number, number],
  segments = 14,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, segments, Math.max(8, Math.floor(segments * 0.75))), material)
  mesh.position.set(x, y, z)
  if (scale) mesh.scale.set(scale[0], scale[1], scale[2])
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

export function addTorus(
  parent: THREE.Object3D,
  r: number,
  tube: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
  rot?: [number, number, number],
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 10, 22), material)
  mesh.position.set(x, y, z)
  if (rot) mesh.rotation.set(rot[0], rot[1], rot[2])
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

export function addRoundedRectExtrude(
  parent: THREE.Object3D,
  w: number,
  d: number,
  h: number,
  radius: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
): THREE.Mesh {
  const r = Math.min(radius, w * 0.45, d * 0.45)
  const hw = w / 2
  const hd = d / 2
  const shape = new THREE.Shape()
  shape.moveTo(-hw + r, -hd)
  shape.lineTo(hw - r, -hd)
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r)
  shape.lineTo(hw, hd - r)
  shape.quadraticCurveTo(hw, hd, hw - r, hd)
  shape.lineTo(-hw + r, hd)
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r)
  shape.lineTo(-hw, -hd + r)
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.004, h),
    bevelEnabled: true,
    bevelThickness: Math.min(0.012, h * 0.25),
    bevelSize: Math.min(0.012, r * 0.35),
    bevelSegments: 2,
    curveSegments: 6,
  })
  geo.rotateX(-Math.PI / 2)
  geo.computeBoundingBox()
  if (geo.boundingBox) {
    const cy = (geo.boundingBox.min.y + geo.boundingBox.max.y) / 2
    geo.translate(0, -cy, 0)
  }
  const mesh = new THREE.Mesh(geo, material)
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

export function addFourLegs(
  parent: THREE.Object3D,
  w: number,
  d: number,
  legH: number,
  legR: number,
  inset: number,
  material: THREE.Material,
  taperRatio = 0.72,
): void {
  const xs = [-w / 2 + inset, w / 2 - inset]
  const zs = [-d / 2 + inset, d / 2 - inset]
  for (const x of xs) {
    for (const z of zs) {
      addCyl(parent, legR, legR * taperRatio, legH, x, legH / 2, z, material, 10)
    }
  }
}

/**
 * Fits a procedurally built group cleanly into exact target [w, h, d] bounds,
 * centered on X/Z and resting on Y = 0.
 */
export function normalizeAndGroundGroup(
  inner: THREE.Group,
  targetW: number,
  targetH: number,
  targetD: number,
): THREE.Group {
  const root = new THREE.Group()
  root.add(inner)
  inner.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(inner)
  if (box.isEmpty()) return root

  const size = new THREE.Vector3()
  const center = new THREE.Vector3()
  box.getSize(size)
  box.getCenter(center)

  const safeW = Number.isFinite(targetW) && targetW > 1e-4 ? targetW : 1e-4
  const safeH = Number.isFinite(targetH) && targetH > 1e-4 ? targetH : 1e-4
  const safeD = Number.isFinite(targetD) && targetD > 1e-4 ? targetD : 1e-4

  const sx = size.x > 1e-5 ? safeW / size.x : 1
  const sy = size.y > 1e-5 ? safeH / size.y : 1
  const sz = size.z > 1e-5 ? safeD / size.z : 1

  inner.position.set(-center.x * sx, -box.min.y * sy, -center.z * sz)
  inner.scale.set(sx, sy, sz)
  root.updateMatrixWorld(true)
  return root
}

export type SlugBuilderFn = (
  w: number,
  h: number,
  d: number,
  p: MaterialPalette,
  slug: string,
) => THREE.Group
