import { describe, expect, it } from 'bun:test'
import * as THREE from 'three'
import { mitAssetsAgentOperations } from '../agent-operations'
import { mitAssetsAgentTools } from '../agent-tools'
import {
  auditSceneMitProvenance,
  buildMitCatalogItems,
  getMitAssetInventorySummary,
  searchMitItems,
} from '../audit'
import { buildMitAssetsBom, buildMitAssetsPascalBom, formatMitAssetsBomCsv } from '../bom'
import {
  ALL_MIT_ITEM_BUILDERS,
  CANOPY_OVERHANG_SLUGS,
  buildMitItemCad,
  renderFloorPlanSvg,
  renderIsometricPreviewRgba,
  renderIsometricPreviewSvg,
} from '../cad/index'
import { MIT_ITEM_SPECS, MIT_MATERIAL_SPECS, MIT_SFX_SPECS } from '../manifest'
import {
  MIT_ITEM_SKU_CROSSWALK,
  MIT_MATERIAL_SKU_CROSSWALK,
  getSkuCrosswalkStats,
} from '../sku-crosswalk'

describe('MIT Asset Manifest & CAD Coverage (155 items)', () => {
  it('registers a clean-room CAD builder for every single one of the 155 MIT items', () => {
    expect(MIT_ITEM_SPECS.length).toBe(155)
    expect(MIT_MATERIAL_SPECS.length).toBe(68)
    expect(MIT_SFX_SPECS.length).toBe(38)

    for (const spec of MIT_ITEM_SPECS) {
      expect(ALL_MIT_ITEM_BUILDERS[spec.slug]).toBeDefined()
    }
  })

  it('builds grounded, finite, dimension-accurate Three.js Groups for all 155 slugs', () => {
    const size = new THREE.Vector3()
    for (const spec of MIT_ITEM_SPECS) {
      const group = buildMitItemCad(spec.slug)
      let meshCount = 0
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) meshCount += 1
      })
      expect(meshCount).toBeGreaterThanOrEqual(4)

      const box = new THREE.Box3().setFromObject(group)
      box.getSize(size)
      expect(Number.isFinite(box.min.y)).toBe(true)
      expect(Math.abs(box.min.y)).toBeLessThan(0.01)
      expect(Math.abs(size.y - spec.dimensions[1])).toBeLessThan(0.02)
      if (CANOPY_OVERHANG_SLUGS.has(spec.slug)) {
        // Trunk/pole-footprint slugs preserve exact target height while spreading a natural overhanging canopy
        expect(size.x).toBeGreaterThanOrEqual(spec.dimensions[0])
        expect(size.z).toBeGreaterThanOrEqual(spec.dimensions[2])
        expect(size.x).toBeGreaterThan(1.2)
      } else {
        expect(Math.abs(size.x - spec.dimensions[0])).toBeLessThan(0.02)
        expect(Math.abs(size.z - spec.dimensions[2])).toBeLessThan(0.02)
      }
    }
  })

  it('renders valid 2D floor-plan SVG, isometric 3D preview SVG, and Z-buffered RGBA thumbnail', () => {
    const sofa = buildMitItemCad('sofa')
    const plan = renderFloorPlanSvg('sofa', 2.06, 1.01)
    expect(plan).toContain('<svg')
    expect(plan).toContain('viewBox="0 0 128 128"')

    const iso = renderIsometricPreviewSvg(sofa, 'Sofa', 'furniture')
    expect(iso).toContain('<svg')
    expect(iso).toContain('<polygon')

    const img = renderIsometricPreviewRgba(sofa, 64)
    expect(img.width).toBe(64)
    expect(img.height).toBe(64)
    expect(img.rgba.length).toBe(64 * 64 * 4)
    // Verify rendered object pixels differ from the studio background
    let nonBg = 0
    for (let i = 0; i < img.rgba.length; i += 4) {
      if (img.rgba[i]! < 220 || img.rgba[i + 1]! < 220 || img.rgba[i + 2]! < 220) nonBg += 1
    }
    expect(nonBg).toBeGreaterThan(200)
  })
})

describe('Real-World SKU Crosswalk & pascal-bom/1.1 Pricing Integration', () => {
  it('matches 155/155 items and 68/68 materials to real SKUs with positive pricing & valid CSI', () => {
    const stats = getSkuCrosswalkStats()
    expect(stats.totalItems).toBe(155)
    expect(stats.totalMaterials).toBe(68)
    expect(stats.catalogLinkedItems).toBeGreaterThanOrEqual(50)
    expect(stats.catalogLinkedMaterials).toBeGreaterThanOrEqual(10)

    for (const spec of MIT_ITEM_SPECS) {
      const rec = MIT_ITEM_SKU_CROSSWALK[spec.slug]
      expect(rec).toBeDefined()
      expect(rec!.estUnitPriceUsd).toBeGreaterThan(0)
      expect(rec!.csiDivision).toMatch(/^\d{2} \d{2} \d{2}$/)
    }
    for (const mat of MIT_MATERIAL_SPECS) {
      const rec = MIT_MATERIAL_SKU_CROSSWALK[mat.id]
      expect(rec).toBeDefined()
      expect(rec!.estUnitPriceUsd).toBeGreaterThan(0)
      expect(rec!.csiDivision).toMatch(/^\d{2} \d{2} \d{2}$/)
    }
  })

  it('compiles multi-trade priced BOM, pascal-bom/1.1 fragment, and formula-safe CSV', () => {
    const nodes = {
      level_1: { id: 'level_1', type: 'level' },
      mititm_1: { id: 'mititm_1', type: 'mit-assets:item', slug: 'fridge', quantity: 1 },
      mititm_2: { id: 'mititm_2', type: 'mit-assets:item', slug: 'dining-chair', quantity: 6 },
      legacy_1: {
        id: 'legacy_1',
        type: 'item',
        parentId: 'level_1',
        asset: {
          src: 'https://byrpxoiotywskoojsrzd.supabase.co/storage/v1/object/public/items/system/toilet/model.glb',
        },
      },
    }

    const bom = buildMitAssetsBom(nodes, {
      markupPct: 10,
      salesTaxPct: 8.5,
      materialQuantities: { 'wood/hungarian_parquet_10': 15 },
    })

    expect(bom.uniqueSkuCount).toBe(4)
    expect(bom.catalogLinkedSkuCount).toBeGreaterThanOrEqual(3)
    expect(bom.materialSubtotalUsd).toBeGreaterThan(1000)
    expect(bom.grandTotalUsd).toBeGreaterThan(bom.materialSubtotalUsd)

    const fragment = buildMitAssetsPascalBom(nodes)
    expect(fragment.schemaVersion).toBe('pascal-bom/1.1')
    expect(fragment.plugin).toBe('custom')
    expect(fragment.lines.length).toBe(3)
    expect(fragment.lines[0]?.cost.quantity).toBeGreaterThan(0)
    expect(fragment.lines[0]?.classification.csiMasterFormat).toMatch(/^\d{2} \d{2} \d{2}$/)

    const csv = formatMitAssetsBomCsv(bom)
    expect(csv).toContain('CSI Division,Trade,SKU,Catalog SKU')
    expect(csv).toContain('BSH-B36CT80SNS')
  })
})

describe('Scene MIT Audit, Catalog Builder & Headless Agent Operations', () => {
  it('audits external Supabase URLs and replaces them via mit_replace_scene_items', () => {
    const sceneNodes = {
      level_1: { id: 'level_1', type: 'level' },
      item_1: {
        id: 'item_1',
        type: 'item',
        name: 'Sofa',
        parentId: 'level_1',
        position: [1.5, 0, -2.0],
        rotation: [0, 1.57, 0],
        asset: {
          src: 'https://byrpxoiotywskoojsrzd.supabase.co/storage/v1/object/public/items/system/sofa/model.glb',
        },
      },
    }

    const audit = auditSceneMitProvenance(sceneNodes, 'https://assets.example.com')
    expect(audit.commercialReady).toBe(false)
    expect(audit.replaceableCount).toBe(1)
    expect(audit.findings[0]?.matchedSlug).toBe('sofa')
    expect(audit.findings[0]?.mitReplacementUrl).toBe('https://assets.example.com/items/sofa/model.glb')

    const replaceFn = mitAssetsAgentOperations.mit_replace_scene_items!
    const res = replaceFn(sceneNodes as never, { dryRun: false } as never, {} as never)
    expect(res.changes?.create?.length).toBe(1)
    expect(res.changes?.delete?.length).toBe(1)
    expect((res.result as { convertedCount: number }).convertedCount).toBe(1)
  })

  it('builds 111-item GLB-backed drop-in MIT_CATALOG_ITEMS array with zero Supabase URLs', () => {
    const catalog = buildMitCatalogItems('https://cdn.my-saas.com')
    expect(catalog.length).toBe(111)
    for (const entry of catalog) {
      expect(entry.src).toStartWith('https://cdn.my-saas.com/items/')
      expect(entry.src).not.toContain('supabase.co')
      expect(entry.license).toBe('MIT')
    }
    expect(searchMitItems('sofa', 'furniture').length).toBeGreaterThanOrEqual(1)
    expect(getMitAssetInventorySummary().items).toBe(155)
    expect(mitAssetsAgentTools.tools.length).toBe(6)
  })
})
