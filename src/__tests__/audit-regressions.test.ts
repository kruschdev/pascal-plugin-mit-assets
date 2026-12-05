import { describe, expect, it } from 'bun:test'
import * as THREE from 'three'
import { mitAssetsAgentOperations } from '../agent-operations'
import { auditSceneMitProvenance } from '../audit'
import { buildMitAssetsBom } from '../bom'
import {
  buildMitItemCad,
  normalizeAndGroundGroup,
  renderFloorPlanSvg,
  renderIsometricPreviewRgba,
  renderIsometricPreviewSvg,
} from '../cad/index'
import { MIT_ITEM_SPECS, MIT_MATERIAL_SPECS } from '../manifest'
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

  it('Round 2: audits single-node clean src + unlicensed maps, non-Supabase URLs, normalMap slots, and non-self-referential default replacements', () => {
    const base = 'https://CDN.example.com/mit'
    const mixed = auditSceneMitProvenance(
      {
        combo_1: {
          id: 'combo_1',
          type: 'item',
          asset: { src: 'https://cdn.example.com/mit/items/sofa/model.glb' },
          maps: {
            normalMap:
              'https://editor.pascal.app/Material/wood/wood_parquet_14/wood_parquet_14_normal_512.ktx2?tok=1',
          },
        },
        ext_1: {
          id: 'ext_1',
          type: 'item',
          asset: { src: 'https://proprietary.example.com/custom-chair.glb' },
        },
        local_frag: {
          id: 'local_frag',
          type: 'item',
          asset: { src: '/items/sofa/model.glb#lod0' },
        },
      },
      base,
    )
    expect(mixed.commercialReady).toBe(false)
    expect(mixed.mitCleanCount).toBe(1)
    expect(mixed.replaceableCount).toBe(2)
    expect(mixed.unmappedCount).toBe(1)
    expect(mixed.findings.some((f) => f.nodeId === 'combo_1' && f.code === 'BUNDLED_UNLICENSED_MATERIAL')).toBe(true)
    expect(mixed.findings.some((f) => f.nodeId === 'ext_1' && f.code === 'UNMAPPED_CUSTOM_URL')).toBe(true)

    const defaultBaseAudit = auditSceneMitProvenance({
      bundled_1: { id: 'bundled_1', type: 'item', asset: { src: '/items/sofa/model.glb' } },
    })
    expect(defaultBaseAudit.findings[0]?.mitReplacementUrl).toBe('procedural://mit-assets/sofa')
  })

  it('Round 2: sanitizes Infinity coords, reparents children, and preserves metadata/quantity/price/null parent on mit_replace_scene_items', () => {
    const nodes = {
      level_1: { id: 'level_1', type: 'level' },
      table_1: {
        id: 'table_1',
        type: 'item',
        name: 'Dining Table',
        parentId: null,
        position: [Number.POSITIVE_INFINITY, 0, Number.NEGATIVE_INFINITY],
        rotation: [0, Number.POSITIVE_INFINITY, 0],
        quantity: 3,
        unitPriceOverrideUsd: 450,
        metadata: { tag: 'T-01' },
        asset: { src: '/items/dining-table/model.glb' },
      },
      lamp_child: {
        id: 'lamp_child',
        type: 'mit-assets:item',
        parentId: 'table_1',
        slug: 'table-lamp',
      },
    }

    const placedInf = mitAssetsAgentOperations.mit_place_item!(
      nodes as never,
      { slug: 'sofa', position: [Number.POSITIVE_INFINITY, 1, Number.NEGATIVE_INFINITY], rotation: Number.POSITIVE_INFINITY } as never,
      {} as never,
    )
    const placedParsed = MitAssetsItemNode.parse(placedInf.changes?.create?.[0]?.node)
    expect(placedParsed.position).toEqual([0, 1, 0])
    expect(placedParsed.rotation).toBe(0)

    const rep = mitAssetsAgentOperations.mit_replace_scene_items!(nodes as never, { dryRun: false } as never, {} as never)
    const created = MitAssetsItemNode.parse(rep.changes?.create?.[0]?.node)
    expect(created.parentId).toBeNull()
    expect(created.position).toEqual([0, 0, 0])
    expect(created.rotation).toBe(0)
    expect(created.quantity).toBe(3)
    expect(created.unitPriceOverrideUsd).toBe(450)
    expect(created.metadata).toEqual({ tag: 'T-01' })
    expect(rep.changes?.update).toEqual([{ id: 'lamp_child', data: { parentId: created.id } }])
  })

  it('Round 2: hardens buildMitAssetsBom fractional quantities, #fragment URLs, unmapped src/materials, and all 155 specs schema clamping', () => {
    const bom = buildMitAssetsBom(
      {
        frac_1: { id: 'frac_1', type: 'mit-assets:item', slug: 'sofa', quantity: 0.4 },
        frag_1: { id: 'frag_1', type: 'item', asset: { src: '/items/toilet/model.glb#lod1' } },
        unmapped_1: { id: 'unmapped_1', type: 'item', asset: { src: 'https://example.com/mystery.glb' } },
      },
      {
        materialQuantities: {
          'wood/wood_parquet_14': 0.004,
          'unknown/pack': 10,
        },
      },
    )
    expect(bom.lines.find((l) => l.slug === 'sofa')?.quantity).toBe(1)
    expect(bom.lines.find((l) => l.slug === 'toilet')?.quantity).toBe(1)
    expect(bom.lines.some((l) => l.quantity === 0)).toBe(false)
    expect(bom.unpricedNodeIds).toContain('unmapped_1')
    expect(bom.unpricedNodeIds).toContain('material:unknown/pack')

    const baseNodes = { level_1: { id: 'level_1', type: 'level' } }
    for (const spec of MIT_ITEM_SPECS) {
      const placed = mitAssetsAgentOperations.mit_place_item!(
        baseNodes as never,
        { slug: spec.slug } as never,
        {} as never,
      )
      const parsed = MitAssetsItemNode.parse(placed.changes?.create?.[0]?.node)
      expect(parsed.slug).toBe(spec.slug)
    }
  })

  it('Round 3: accepts procedural://mit-assets/material/* as clean, flags unmapped third-party textures & invalid procedural slugs, and prices procedural://mit-assets/<slug> in BOM', () => {
    const cleanProc = auditSceneMitProvenance({
      mat_ok: {
        id: 'mat_ok',
        type: 'material',
        maps: {
          normalMap:
            'procedural://mit-assets/material/wood/wood_parquet_14/wood_parquet_14_normal_512.ktx2',
        },
      },
      item_ok: {
        id: 'item_ok',
        type: 'item',
        asset: { src: 'procedural://mit-assets/sofa' },
      },
    })
    expect(cleanProc.commercialReady).toBe(true)
    expect(cleanProc.mitCleanCount).toBe(2)

    const badTexAndSlug = auditSceneMitProvenance({
      mat_bad: {
        id: 'mat_bad',
        type: 'material',
        maps: { albedoMap: 'https://proprietary.example.com/unlicensed-marble.ktx2' },
      },
      item_bad: {
        id: 'item_bad',
        type: 'item',
        asset: { src: 'procedural://mit-assets/nonexistent-slug' },
      },
    })
    expect(badTexAndSlug.commercialReady).toBe(false)
    expect(badTexAndSlug.unmappedCount).toBe(2)

    const bom = buildMitAssetsBom({
      proc_sofa: { id: 'proc_sofa', type: 'item', asset: { src: 'procedural://mit-assets/sofa' } },
      bad_mit: { id: 'bad_mit', type: 'mit-assets:item' },
      guide_img: { id: 'guide_img', type: 'guide', src: '/underlays/floor1.png' },
    })
    expect(bom.lines.find((l) => l.slug === 'sofa')?.quantity).toBe(1)
    expect(bom.unpricedNodeIds).toContain('bad_mit')
    expect(bom.unpricedNodeIds).not.toContain('guide_img')
  })

  it('Round 3: topologically orders replaced parent before replaced child and normalizes empty parentId to null', () => {
    const nodes = {
      // Child intentionally listed BEFORE parent
      lamp_1: {
        id: 'lamp_1',
        type: 'item',
        parentId: 'table_1',
        asset: { src: '/items/table-lamp/model.glb' },
      },
      table_1: {
        id: 'table_1',
        type: 'item',
        parentId: '',
        asset: { src: '/items/dining-table/model.glb' },
      },
    }
    const rep = mitAssetsAgentOperations.mit_replace_scene_items!(
      nodes as never,
      { dryRun: false } as never,
      {} as never,
    )
    const created = rep.changes?.create ?? []
    expect(created.length).toBe(2)
    const first = created[0]!.node as unknown as { id: string; slug: string; parentId: string | null }
    const second = created[1]!.node as unknown as { id: string; slug: string; parentId: string | null }
    expect(first.slug).toBe('dining-table')
    expect(first.parentId).toBeNull()
    expect(second.slug).toBe('table-lamp')
    expect(second.parentId).toBe(first.id)
  })

  it('Visual Audit: sculpted vehicles, hollow bathtub, canopy overhangs, and clamped suspended-fireplace', () => {
    // 1. Canopy overhangs preserve exact height while maintaining lush natural crown widths
    for (const slug of ['patio-umbrella', 'palm', 'tree', 'fir-tree']) {
      const g = buildMitItemCad(slug)
      const b = new THREE.Box3().setFromObject(g)
      const s = new THREE.Vector3()
      b.getSize(s)
      expect(Math.abs(b.min.y)).toBeLessThan(0.01)
      expect(s.x).toBeGreaterThan(1.5)
      expect(s.z).toBeGreaterThan(1.5)
    }

    // 2. Sculpted Tesla & Camaro contain high-triangle extruded fastback shells (>1000 tris)
    for (const car of ['tesla', '1967-chevrolet-camaro-moa24wsf']) {
      const g = buildMitItemCad(car)
      let tris = 0
      g.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const geo = (o as THREE.Mesh).geometry
          tris += geo.index ? geo.index.count / 3 : (geo.attributes.position?.count ?? 0) / 3
        }
      })
      expect(tris).toBeGreaterThan(1000)
    }

    // 3. Bathtub uses hollow Shape.holes geometry (verifiable by non-trivial mesh & vertex count)
    const tub = buildMitItemCad('bathtub')
    let tubVerts = 0
    tub.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        tubVerts += (o as THREE.Mesh).geometry.attributes.position?.count ?? 0
      }
    })
    expect(tubVerts).toBeGreaterThan(800)

    // 4. Suspended fireplace ember/flame meshes stay strictly within outer bowl horizontal radius
    const fp = buildMitItemCad('suspended-fireplace')
    const fpBox = new THREE.Box3().setFromObject(fp)
    const fpSize = new THREE.Vector3()
    fpBox.getSize(fpSize)
    const maxR = Math.max(fpSize.x, fpSize.z) * 0.5 + 0.02
    fp.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        const mb = new THREE.Box3().setFromObject(o)
        expect(Math.abs(mb.max.z)).toBeLessThanOrEqual(maxR)
        expect(Math.abs(mb.min.z)).toBeLessThanOrEqual(maxR)
      }
    })
  })

  it('Round 4 Carbon Audit: NaN/empty rasterizer guards, tiny custom ExtrudeGeometry clamps, explicit canopy dims, unit normals, and seeded leather', () => {
    // 1. NaN outSize and empty groups never throw or emit NaN
    const emptyRgba = renderIsometricPreviewRgba(new THREE.Group(), Number.NaN)
    expect(emptyRgba.width).toBe(256)
    expect(emptyRgba.height).toBe(256)
    expect(emptyRgba.rgba.length).toBe(256 * 256 * 4)
    const emptySvg = renderIsometricPreviewSvg(new THREE.Group(), 'Empty', 'prop')
    expect(emptySvg).toContain('<svg')
    expect(emptySvg).not.toContain('NaN')

    // 2. Minimum custom dimensions (0.04 x 0.04 x 0.02) on ExtrudeGeometry/Shape.holes builders stay finite & grounded
    for (const slug of ['bathtub', 'tub', 'iron', 'tesla', '1967-chevrolet-camaro-moa24wsf']) {
      const tiny = buildMitItemCad(slug, { widthM: 0.04, heightM: 0.04, depthM: 0.02 })
      const tb = new THREE.Box3().setFromObject(tiny)
      const ts = new THREE.Vector3()
      tb.getSize(ts)
      expect(Number.isFinite(tb.min.y)).toBe(true)
      expect(Math.abs(tb.min.y)).toBeLessThan(0.005)
      expect(ts.x).toBeGreaterThan(0.01)
      expect(ts.y).toBeGreaterThan(0.01)
      expect(ts.z).toBeGreaterThan(0.01)
    }

    // 3. Explicit default catalog footprint on CANOPY_OVERHANG_SLUGS still preserves natural canopy overhang
    const treeSpec = MIT_ITEM_SPECS.find((s) => s.slug === 'tree')!
    const treeExplicit = buildMitItemCad('tree', {
      widthM: treeSpec.dimensions[0],
      heightM: treeSpec.dimensions[1],
      depthM: treeSpec.dimensions[2],
    })
    const treeSize = new THREE.Vector3()
    new THREE.Box3().setFromObject(treeExplicit).getSize(treeSize)
    expect(treeSize.x).toBeGreaterThan(1.5)
    expect(Math.abs(treeSize.y - treeSpec.dimensions[1])).toBeLessThan(0.02)

    // 4. All 155 built CAD items have strictly unit-length finite vertex normals (zero GLTFExporter warnings)
    for (const spec of MIT_ITEM_SPECS) {
      const g = buildMitItemCad(spec.slug)
      g.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const nrm = (o as THREE.Mesh).geometry.getAttribute('normal')
          if (!nrm) return
          for (let i = 0; i < nrm.count; i++) {
            const len = Math.hypot(nrm.getX(i), nrm.getY(i), nrm.getZ(i))
            expect(Math.abs(len - 1)).toBeLessThan(0.01)
          }
        }
      })
    }

    // 5. Leather pattern respects material seed (calf_leather vs black_leather height/normal maps differ)
    const calf = MIT_MATERIAL_SPECS.find((m) => m.id === 'leather/calf_leather')!
    const blk = MIT_MATERIAL_SPECS.find((m) => m.id === 'leather/black_leather')!
    const calfMaps = synthesizeMaterialPack(calf, 64)
    const blkMaps = synthesizeMaterialPack(blk, 64)
    let normalDiffs = 0
    for (let i = 0; i < calfMaps.normal.length; i += 4) {
      if (calfMaps.normal[i] !== blkMaps.normal[i]) normalDiffs += 1
    }
    expect(normalDiffs).toBeGreaterThan(500)
  })

  it('Round 5: renders valid positive-dimension architectural floor-plan SVGs across all 155 slugs even at extreme aspect ratios', () => {
    const cases: ReadonlyArray<readonly [number, number]> = [
      [0.01, 0.01],
      [0.05, 5],
      [5, 0.05],
      [Number.NaN, Number.POSITIVE_INFINITY],
    ]
    for (const spec of MIT_ITEM_SPECS) {
      for (const [w, d] of [[spec.dimensions[0], spec.dimensions[2]] as const, ...cases]) {
        const svg = renderFloorPlanSvg(spec.slug, w, d)
        expect(svg).toContain('<svg')
        expect(svg).not.toContain('NaN')
        expect(svg).not.toContain('Infinity')
        expect(svg).not.toMatch(/\b(?:width|height|r|rx|ry)="-[^"]+"/)
      }
    }
  })
})
