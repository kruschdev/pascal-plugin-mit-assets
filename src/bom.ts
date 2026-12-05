/**
 * Priced Multi-Trade Real-SKU Procurement BOM & `pascal-bom/1.1` Fragment Adapter (`src/bom.ts`).
 * Ties every clean-room MIT 3D item and PBR material pack directly into CSI MasterFormat
 * pricing, markup/tax rollups, formula-safe CSV export, and `@kruschdev/pascal-mep-kernel/bom`.
 *
 * Strictly pure TypeScript: zero React, Three.js, viewer, editor, or node:* imports.
 */

import {
  type MitBomTrade,
  type MitItemSkuRecord,
  type MitMaterialSkuRecord,
  getMitItemSku,
  getMitMaterialSku,
} from './sku-crosswalk'

export interface MitAssetsBomLine {
  readonly sku: string
  readonly slug: string
  readonly catalogSku: string | null
  readonly catalogRecipeId: string | null
  readonly manufacturer: string
  readonly series: string
  readonly name: string
  readonly trade: MitBomTrade
  readonly csiDivision: string
  readonly retailCategory: string
  readonly retailChannel: string
  readonly unitOfMeasure: string
  readonly quantity: number
  readonly unitPriceUsd: number
  readonly extendedUsd: number
  readonly pricingSource: MitItemSkuRecord['pricingSource']
  readonly nodeIds: readonly string[]
}

export interface MitAssetsBomOptions {
  readonly markupPct?: number
  readonly salesTaxPct?: number
  /** Optional surface material takeoff quantities (e.g. `{ 'wood/wood_parquet_14': 12 }` boxes/sqft). */
  readonly materialQuantities?: Readonly<Record<string, number>>
  /** Also price legacy Pascal `item` nodes whose `asset.src` maps to a known MIT slug. Default: true. */
  readonly includeMappedPascalItems?: boolean
}

export interface MitAssetsBomResult {
  readonly itemCount: number
  readonly uniqueSkuCount: number
  readonly catalogLinkedSkuCount: number
  readonly lines: readonly MitAssetsBomLine[]
  readonly subtotalByTrade: Readonly<Record<string, number>>
  readonly subtotalByCsi: Readonly<Record<string, number>>
  readonly materialSubtotalUsd: number
  readonly markupPct: number
  readonly markupUsd: number
  readonly salesTaxPct: number
  readonly salesTaxUsd: number
  readonly grandTotalUsd: number
  readonly unpricedNodeIds: readonly string[]
}

/**
 * Structural match for `@kruschdev/pascal-mep-kernel/bom`'s `PascalBomFragment` (`pascal-bom/1.1`),
 * keeping `@kruschdev/pascal-plugin-mit-assets` standalone with zero mandatory workspace deps.
 */
export interface MitPascalBomFragmentLine {
  readonly sourcePlugin: 'pascal-plugin-mit-assets'
  readonly trade: string
  readonly category: string
  readonly retailCategory: string
  readonly costScope: 'finish-sku'
  readonly sku: string
  readonly name: string
  readonly manufacturer: string
  readonly series: string
  readonly csiMasterFormat: string
  readonly quantity: number
  readonly unit: string
  readonly unitMaterialUsd: number
  readonly extendedMaterialUsd: number
  readonly nodeIds: readonly string[]
  readonly rooms: readonly string[]
}

export interface MitPascalBomFragment {
  readonly schemaVersion: 'pascal-bom/1.1'
  readonly plugin: 'pascal-plugin-mit-assets'
  readonly pluginVersion: '0.1.0'
  readonly laborIncluded: false
  readonly lines: readonly MitPascalBomFragmentLine[]
  readonly diagnostics: readonly {
    readonly severity: 'warning'
    readonly code: string
    readonly plugin: 'pascal-plugin-mit-assets'
    readonly message: string
    readonly nodeIds: readonly string[]
  }[]
}

const SUPABASE_SLUG_RE = /supabase\.co\/storage\/v1\/object\/public\/items\/system\/([^/]+)\//i
const LOCAL_SLUG_RE = /(?:^|\/)items\/([^/]+)\/model\.glb$/i
const PROCEDURAL_SLUG_RE = /^procedural:\/\/mit-assets\/([^/]+)$/i

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function csvCell(value: string | number): string {
  const raw = String(value ?? '')
  const safe = /^[\s]*[=+\-@\t\r\n|]/.test(raw) ? `'${raw}` : raw
  if (/[",\n\r]/.test(safe)) return `"${safe.replace(/"/g, '""')}"`
  return safe
}

function resolveNodeSlug(
  node: Record<string, unknown>,
  includeMappedPascalItems: boolean,
): { slug: string | null; hasUnmappedSrc: boolean } {
  if (node.type === 'mit-assets:item') {
    const slug = typeof node.slug === 'string' && node.slug.trim() ? node.slug.trim() : null
    return { slug, hasUnmappedSrc: slug === null }
  }
  if (!includeMappedPascalItems) return { slug: null, hasUnmappedSrc: false }
  const asset = node.asset && typeof node.asset === 'object' ? (node.asset as Record<string, unknown>) : null
  if (node.type !== 'item' && !asset) return { slug: null, hasUnmappedSrc: false }
  const src = typeof asset?.src === 'string' ? asset.src : typeof node.src === 'string' ? node.src : null
  if (!src || !src.trim()) return { slug: null, hasUnmappedSrc: false }
  const cleanSrc = src.split(/[?#]/, 1)[0] ?? src
  const slug =
    cleanSrc.match(PROCEDURAL_SLUG_RE)?.[1] ??
    cleanSrc.match(SUPABASE_SLUG_RE)?.[1] ??
    cleanSrc.match(LOCAL_SLUG_RE)?.[1] ??
    null
  return { slug, hasUnmappedSrc: slug === null }
}

/**
 * Aggregate placed `mit-assets:item` nodes (plus optional mapped Pascal `item` nodes and
 * material takeoff quantities) into a CSI MasterFormat priced BOM.
 */
export function buildMitAssetsBom(
  nodes: Readonly<Record<string, unknown>>,
  options: MitAssetsBomOptions = {},
): MitAssetsBomResult {
  const markupPct = Number.isFinite(options.markupPct) ? Math.max(0, options.markupPct ?? 0) : 0
  const salesTaxPct = Number.isFinite(options.salesTaxPct) ? Math.max(0, options.salesTaxPct ?? 0) : 0
  const includeMappedPascalItems = options.includeMappedPascalItems !== false

  const buckets = new Map<
    string,
    {
      rec: MitItemSkuRecord | MitMaterialSkuRecord
      slug: string
      quantity: number
      unitPriceUsd: number
      nodeIds: string[]
    }
  >()
  const unpricedNodeIds: string[] = []
  let itemCount = 0

  for (const [nodeId, raw] of Object.entries(nodes)) {
    if (!raw || typeof raw !== 'object') continue
    const node = raw as Record<string, unknown>
    if (node.visible === false) continue

    const { slug, hasUnmappedSrc } = resolveNodeSlug(node, includeMappedPascalItems)
    if (!slug) {
      if (hasUnmappedSrc) unpricedNodeIds.push(nodeId)
      continue
    }

    const skuRec = getMitItemSku(slug)
    if (!skuRec) {
      unpricedNodeIds.push(nodeId)
      continue
    }

    const qty =
      typeof node.quantity === 'number' && Number.isFinite(node.quantity) && node.quantity > 0
        ? Math.max(1, Math.round(node.quantity))
        : 1
    const unitPrice =
      typeof node.unitPriceOverrideUsd === 'number' &&
      Number.isFinite(node.unitPriceOverrideUsd) &&
      node.unitPriceOverrideUsd >= 0
        ? round2(node.unitPriceOverrideUsd)
        : skuRec.estUnitPriceUsd

    const bucketKey = `${skuRec.sku}::${unitPrice}`
    const existing = buckets.get(bucketKey)
    if (existing) {
      existing.quantity += qty
      existing.nodeIds.push(nodeId)
    } else {
      buckets.set(bucketKey, {
        rec: skuRec,
        slug,
        quantity: qty,
        unitPriceUsd: unitPrice,
        nodeIds: [nodeId],
      })
    }
    itemCount += qty
  }

  // Optional material surface takeoffs
  if (options.materialQuantities) {
    for (const [materialId, rawQty] of Object.entries(options.materialQuantities)) {
      if (!Number.isFinite(rawQty) || rawQty <= 0) continue
      const matRec = getMitMaterialSku(materialId)
      if (!matRec) {
        unpricedNodeIds.push(`material:${materialId}`)
        continue
      }
      const qty = Math.round(rawQty * 100) / 100
      if (qty <= 0) continue
      const bucketKey = `mat::${matRec.sku}::${matRec.estUnitPriceUsd}`
      const existing = buckets.get(bucketKey)
      if (existing) {
        existing.quantity = Math.round((existing.quantity + qty) * 100) / 100
        existing.nodeIds.push(`material:${materialId}`)
      } else {
        buckets.set(bucketKey, {
          rec: matRec,
          slug: materialId,
          quantity: qty,
          unitPriceUsd: matRec.estUnitPriceUsd,
          nodeIds: [`material:${materialId}`],
        })
      }
      itemCount += 1
    }
  }

  const lines: MitAssetsBomLine[] = []
  const subtotalByTrade: Record<string, number> = {}
  const subtotalByCsi: Record<string, number> = {}
  let materialSubtotalUsd = 0
  let catalogLinkedSkuCount = 0

  for (const b of buckets.values()) {
    const extendedUsd = round2(b.quantity * b.unitPriceUsd)
    materialSubtotalUsd = round2(materialSubtotalUsd + extendedUsd)
    subtotalByTrade[b.rec.trade] = round2((subtotalByTrade[b.rec.trade] ?? 0) + extendedUsd)
    subtotalByCsi[b.rec.csiDivision] = round2((subtotalByCsi[b.rec.csiDivision] ?? 0) + extendedUsd)
    if (b.rec.pricingSource === 'pascal-plugin-catalog') catalogLinkedSkuCount += 1

    lines.push({
      sku: b.rec.sku,
      slug: b.slug,
      catalogSku: b.rec.catalogSku,
      catalogRecipeId: b.rec.catalogRecipeId,
      manufacturer: b.rec.manufacturer,
      series: b.rec.series,
      name: b.rec.productName,
      trade: b.rec.trade,
      csiDivision: b.rec.csiDivision,
      retailCategory: b.rec.retailCategory,
      retailChannel: b.rec.retailChannel,
      unitOfMeasure: b.rec.unitOfMeasure,
      quantity: b.quantity,
      unitPriceUsd: b.unitPriceUsd,
      extendedUsd,
      pricingSource: b.rec.pricingSource,
      nodeIds: b.nodeIds,
    })
  }

  lines.sort((a, b) => a.csiDivision.localeCompare(b.csiDivision) || a.sku.localeCompare(b.sku))

  const markupUsd = round2(materialSubtotalUsd * (markupPct / 100))
  const preTax = round2(materialSubtotalUsd + markupUsd)
  const salesTaxUsd = round2(preTax * (salesTaxPct / 100))
  const grandTotalUsd = round2(preTax + salesTaxUsd)

  return {
    itemCount,
    uniqueSkuCount: lines.length,
    catalogLinkedSkuCount,
    lines,
    subtotalByTrade,
    subtotalByCsi,
    materialSubtotalUsd,
    markupPct,
    markupUsd,
    salesTaxPct,
    salesTaxUsd,
    grandTotalUsd,
    unpricedNodeIds,
  }
}

export function toMitAssetsPascalBom(bom: MitAssetsBomResult): MitPascalBomFragment {
  return {
    schemaVersion: 'pascal-bom/1.1',
    plugin: 'pascal-plugin-mit-assets',
    pluginVersion: '0.1.0',
    laborIncluded: false,
    lines: bom.lines.map((line) => ({
      sourcePlugin: 'pascal-plugin-mit-assets',
      trade: line.trade,
      category: line.retailCategory || line.trade,
      retailCategory: line.retailCategory,
      costScope: 'finish-sku',
      sku: line.sku,
      name: line.name,
      manufacturer: line.manufacturer,
      series: line.series,
      csiMasterFormat: line.csiDivision,
      quantity: line.quantity,
      unit: line.unitOfMeasure,
      unitMaterialUsd: line.unitPriceUsd,
      extendedMaterialUsd: line.extendedUsd,
      nodeIds: line.nodeIds,
      rooms: [],
    })),
    diagnostics:
      bom.unpricedNodeIds.length > 0
        ? [
            {
              severity: 'warning',
              code: 'UNPRICED_MIT_ITEM',
              plugin: 'pascal-plugin-mit-assets',
              message: `${bom.unpricedNodeIds.length} node(s) could not be matched to a real-world SKU.`,
              nodeIds: bom.unpricedNodeIds,
            },
          ]
        : [],
  }
}

export function buildMitAssetsPascalBom(
  nodes: Readonly<Record<string, unknown>>,
  options?: MitAssetsBomOptions,
): MitPascalBomFragment {
  return toMitAssetsPascalBom(buildMitAssetsBom(nodes, options))
}

export function formatMitAssetsBomCsv(bom: MitAssetsBomResult): string {
  const header = [
    'CSI Division',
    'Trade',
    'SKU',
    'Catalog SKU',
    'Manufacturer',
    'Product Name',
    'Pricing Source',
    'Unit',
    'Qty',
    'Unit Price (USD)',
    'Extended (USD)',
  ]
  const rows = bom.lines.map((l) =>
    [
      l.csiDivision,
      l.trade,
      l.sku,
      l.catalogSku ?? '',
      l.manufacturer,
      l.name,
      l.pricingSource,
      l.unitOfMeasure,
      l.quantity,
      l.unitPriceUsd.toFixed(2),
      l.extendedUsd.toFixed(2),
    ]
      .map(csvCell)
      .join(','),
  )
  return [header.map(csvCell).join(','), ...rows].join('\n')
}
