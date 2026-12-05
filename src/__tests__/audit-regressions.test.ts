import { describe, expect, it } from 'bun:test'
import * as THREE from 'three'
import { mitAssetsAgentOperations } from '../agent-operations'
import { auditSceneMitProvenance } from '../audit'
import { buildMitItemCad, normalizeAndGroundGroup, renderFloorPlanSvg } from '../cad/index'
import { MIT_MATERIAL_SPECS } from '../manifest'
import {
  clampByte,
  hexToRgb,
  inferChannelFromFilename,
  synthesizeMaterialPack,
} from '../materials/index'
import { MitAssetsItemNode } from '../nodes/mit-item'
import { synthesizeSfxPcm } from '../sfx/index'
import { getMitItemSku, getMitMaterialSku } from '../sku-crosswalk'

describe('Phase 1-3 /audit-fix Regressions', () => {
  it('attaches shower column meshes inside rotated col sub-group (shower, shower-angle, shower-square)', () => {
    for (const slug of ['shower', 'shower-angle', 'shower-square']) {
      const root = buildMitItemCad(slug)
      const inner = root.children[0] as THREE.Group
      const subGroups = inner.children.filter((c): c is THREE.Group => c.type === 'Group')
      expect(subGroups.length).toBeGreaterThanOrEqual(1)
      expect(subGroups.some((sg) => sg.children.length >= 7)).toBe(true)
    }
  })

  it('attaches chef knife meshes inside elevated knife sub-group on cutting-board', () => {
    const root = buildMitItemCad('cutting-board')
    const inner = root.children[0] as THREE.Group
    const knife = inner.children.find((c): c is THREE.Group => c.type === 'Group')
    expect(knife).toBeDefined()
    expect(knife!.children.length).toBe(2)
    const knifeBox = new THREE.Box3().setFromObject(knife!)
    expect(knifeBox.min.y).toBeGreaterThan(0.01)
  })

  it('scales ironing-board nose thickness along local X (world Y) without vertical fin distortion', () => {
    const root = buildMitItemCad('ironing-board')
    const inner = root.children[0] as THREE.Group
    const scaledNose = inner.children.find(
      (c) => (c as THREE.Mesh).isMesh && Math.abs(c.rotation.z + Math.PI / 2) < 1e-4,
    ) as THREE.Mesh | undefined
    expect(scaledNose).toBeDefined()
    expect(scaledNose!.scale.x).toBeLessThan(0.25)
    expect(scaledNose!.scale.z).toBe(1)
  })

  it('rejects Object.prototype keys cleanly across CAD, SFX, and SKU resolvers', () => {
    for (const key of ['constructor', 'toString', 'valueOf', '__proto__']) {
      expect(() => buildMitItemCad(key)).toThrow(/No clean-room MIT CAD builder/)
      expect(() => synthesizeSfxPcm(key)).toThrow(/Unknown MIT SFX cue/)
      expect(() => synthesizeSfxPcm(`/sfx/${key}.mp3`)).toThrow(/Unknown MIT SFX cue/)
      expect(getMitItemSku(key)).toBeUndefined()
      expect(getMitMaterialSku(key)).toBeUndefined()
    }
  })

  it('guards normalizeAndGroundGroup against empty groups and non-positive/NaN target bounds', () => {
    const empty = normalizeAndGroundGroup(new THREE.Group(), 1, 1, 1)
    expect(Number.isFinite(empty.children[0]!.position.y)).toBe(true)

    const g = new THREE.Group()
    g.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1)))
    const grounded = normalizeAndGroundGroup(g, -2, Number.NaN, Number.POSITIVE_INFINITY)
    expect(Number.isFinite(grounded.children[0]!.scale.x)).toBe(true)
    expect(Number.isFinite(grounded.children[0]!.scale.y)).toBe(true)
    expect(Number.isFinite(grounded.children[0]!.scale.z)).toBe(true)
    expect(grounded.children[0]!.scale.x).toBeGreaterThan(0)
    expect(grounded.children[0]!.scale.y).toBeGreaterThan(0)
    expect(grounded.children[0]!.scale.z).toBeGreaterThan(0)
  })

  it('prevents negative BoxGeometry extents on narrow fences and short/narrow doorway-front', () => {
    for (const [slug, dims] of [
      ['fence', { widthM: 0.12, heightM: 1.0, depthM: 2.0 }],
      ['low-fence', { widthM: 0.12, heightM: 0.8, depthM: 2.0 }],
      ['medium-fence', { widthM: 0.12, heightM: 1.2, depthM: 2.0 }],
      ['high-fence', { widthM: 0.14, heightM: 1.8, depthM: 2.0 }],
      ['doorway-front', { widthM: 1.0, heightM: 0.25, depthM: 0.15 }],
      ['doorway-front', { widthM: 0.08, heightM: 2.1, depthM: 0.15 }],
    ] as const) {
      const group = buildMitItemCad(slug, dims)
      group.traverse((obj) => {
        const mesh = obj as THREE.Mesh
        if (!mesh.isMesh) return
        const params = (mesh.geometry as THREE.BoxGeometry).parameters
        if (params && 'width' in params) {
          expect(params.width).toBeGreaterThan(0)
          expect(params.height).toBeGreaterThan(0)
          expect(params.depth).toBeGreaterThan(0)
        }
      })
    }
  })

  it('never emits NaN or Infinity in renderFloorPlanSvg on degenerate inputs', () => {
    const svg = renderFloorPlanSvg('sofa', Number.NaN, Number.POSITIVE_INFINITY)
    expect(svg).not.toContain('NaN')
    expect(svg).not.toContain('Infinity')
  })

  it('recognizes already-migrated mitBaseUrl items/materials (including #fragment and /Material/ casing) without leaking query params', () => {
    const base = 'https://cdn.example.com/mit'
    const cleanNodes = {
      item_1: {
        id: 'item_1',
        type: 'item',
        asset: { src: `${base}/items/sofa/model.glb?v=2#lod0` },
      },
      mat_1: {
        id: 'mat_1',
        type: 'material',
        maps: { albedoMap: `${base}/Material/wood/wood_parquet_14/wood_parquet_14_basecolor_512.ktx2?v=1` },
      },
    }
    const cleanAudit = auditSceneMitProvenance(cleanNodes, base)
    expect(cleanAudit.commercialReady).toBe(true)
    expect(cleanAudit.mitCleanCount).toBe(2)
    expect(cleanAudit.replaceableCount).toBe(0)

    const externalMatNodes = {
      mat_2: {
        id: 'mat_2',
        type: 'material',
        maps: {
          albedoMap:
            'https://editor.pascal.app/Material/wood/wood_parquet_14/wood_parquet_14_basecolor_512.ktx2?token=secret#v1',
        },
      },
    }
    const matAudit = auditSceneMitProvenance(externalMatNodes, base)
    expect(matAudit.replaceableCount).toBe(1)
    expect(matAudit.findings[0]?.mitReplacementUrl).toBe(
      `${base}/material/wood/wood_parquet_14/wood_parquet_14_basecolor_512.ktx2`,
    )
  })

  it('normalizes SFX cue paths with query/hash, backslashes, and uppercase extensions', () => {
    expect(synthesizeSfxPcm('/audios/sfx/menu_click.mp3?v=1#top').id).toBe('menu_click')
    expect(synthesizeSfxPcm('\\sfx\\menu_click.WAV').id).toBe('menu_click')
  })

  it('hardens clampByte, hexToRgb, synthesizeMaterialPack size cap, and inferChannelFromFilename', () => {
    expect(clampByte(Number.NaN)).toBe(0)
    expect(hexToRgb('#1g2h3i')).toEqual([128, 128, 128])
    expect(hexToRgb('#0f8')).toEqual([0, 255, 136])
    expect(() => synthesizeMaterialPack(MIT_MATERIAL_SPECS[0]!, 8192)).toThrow(RangeError)
    expect(inferChannelFromFilename('wood.normalgl.ktx2?v=1')).toBe('normal')
    expect(inferChannelFromFilename('wood.thumb.webp#cache')).toBe('thumb')
    expect(inferChannelFromFilename('brick_normaldx_512.ktx2')).toBe('normal')
  })

  it('validates mit_place_item bounds + schema conformance and preserves dimensions on mit_replace_scene_items', () => {
    const nodes = {
      level_1: { id: 'level_1', type: 'level' },
      item_1: {
        id: 'item_1',
        type: 'item',
        name: 'Custom Scaled Sofa',
        parentId: 'level_1',
        position: [2, 0, 1],
        rotation: [0, 0.5, 0],
        scale: [-1.2, 1.0, 1.1],
        asset: {
          src: 'https://byrpxoiotywskoojsrzd.supabase.co/storage/v1/object/public/items/system/sofa/model.glb',
          dimensions: [2.0, 0.8, 1.0],
        },
      },
    }

    const placed = mitAssetsAgentOperations.mit_place_item!(
      nodes as never,
      { slug: 'sofa', widthM: -5, heightM: 999, depthM: 0 } as never,
      {} as never,
    )
    const createdNode = placed.changes?.create?.[0]?.node
    const parsed = MitAssetsItemNode.parse(createdNode)
    expect(parsed.widthM).toBe(0.04)
    expect(parsed.heightM).toBe(20)
    expect(parsed.depthM).toBe(0.02)

    const replaced = mitAssetsAgentOperations.mit_replace_scene_items!(
      nodes as never,
      { dryRun: false } as never,
      {} as never,
    )
    const repNode = MitAssetsItemNode.parse(replaced.changes?.create?.[0]?.node)
    expect(repNode.widthM).toBeCloseTo(2.4, 2)
    expect(repNode.heightM).toBeCloseTo(0.8, 2)
    expect(repNode.depthM).toBeCloseTo(1.1, 2)
  })
})
