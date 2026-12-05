/**
 * Pure headless MIT Asset Provenance & Commercial Readiness Audit (`src/audit.ts`).
 * Scans any Pascal scene graph to identify non-MIT / external Supabase / unattributed
 * asset URLs and maps them 1:1 to clean-room MIT replacements in `@kruschdev/pascal-plugin-mit-assets`.
 *
 * Strictly pure TypeScript: zero React, Three.js, viewer, editor, or node:* imports.
 */

import {
  MIT_HDRI_SPEC,
  MIT_ITEM_SPECS,
  MIT_MATERIAL_SPECS,
  MIT_SFX_SPECS,
  type MitItemSpec,
  getMitItemSpec,
} from './manifest'

export type MitAuditFindingSeverity = 'info' | 'warning' | 'action-required'

export type MitAuditFinding = {
  readonly nodeId: string
  readonly nodeType: string
  readonly severity: MitAuditFindingSeverity
  readonly code:
    | 'EXTERNAL_SUPABASE_ASSET'
    | 'BUNDLED_UNLICENSED_ITEM'
    | 'BUNDLED_UNLICENSED_MATERIAL'
    | 'MIT_PROCEDURAL_NODE'
    | 'UNMAPPED_CUSTOM_URL'
  readonly currentUrl: string
  readonly matchedSlug?: string
  readonly mitReplacementUrl?: string
  readonly message: string
}

export type MitSceneAuditSummary = {
  readonly totalNodesScanned: number
  readonly mitCleanCount: number
  readonly replaceableCount: number
  readonly unmappedCount: number
  readonly commercialReady: boolean
  readonly findings: readonly MitAuditFinding[]
  readonly inventory: {
    readonly items: number
    readonly materials: number
    readonly sfx: number
    readonly hdri: number
  }
}

export type MitCatalogItemEntry = {
  readonly id: string
  readonly slug: string
  readonly category: string
  readonly name: string
  readonly tags: readonly string[]
  readonly thumbnail: string
  readonly src: string
  readonly floorPlanUrl: string
  readonly dimensions: readonly [number, number, number]
  readonly offset: readonly [number, number, number]
  readonly rotation: readonly [number, number, number]
  readonly scale: readonly [number, number, number]
  readonly attachTo?: 'wall' | 'wall-side' | 'ceiling'
  readonly surface?: { readonly height: number }
  readonly license: 'MIT'
}

const SUPABASE_HOST_RE = /supabase\.co\/storage\/v1\/object\/public\/items\/system\/([^/]+)\//i
const LOCAL_ITEM_PATH_RE = /(?:^|\/)items\/([^/]+)\/model\.glb(?:\?.*)?$/i
const MATERIAL_PATH_RE = /(?:^|\/)material\/([^/]+\/[^/]+)\//i
const SIDING_PATH_RE = /(?:^|\/)material\/siding\/(batten|lap)_/i

export function normalizeBaseUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim()
  if (!trimmed || trimmed === '/') return ''
  return trimmed.replace(/\/+$/, '')
}

export function resolveMitItemUrl(slug: string, baseUrl = ''): string {
  const base = normalizeBaseUrl(baseUrl)
  return `${base}/items/${slug}/model.glb`
}

export function resolveMitThumbnailUrl(slug: string, baseUrl = ''): string {
  const base = normalizeBaseUrl(baseUrl)
  return `${base}/items/${slug}/thumbnail.webp`
}

export function resolveMitFloorPlanUrl(slug: string, baseUrl = ''): string {
  const base = normalizeBaseUrl(baseUrl)
  return `${base}/items/${slug}/floor-plan.svg`
}

/**
 * Drop-in MIT replacement for `@pascal-app/editor`'s `CATALOG_ITEMS` array.
 * Points every item at self-hosted MIT paths (`${baseUrl}/items/<slug>/...`) instead of Supabase.
 */
export function buildMitCatalogItems(
  baseUrl = '',
  includePublicOnly = false,
): MitCatalogItemEntry[] {
  const list = includePublicOnly
    ? MIT_ITEM_SPECS
    : MIT_ITEM_SPECS.filter((s) => s.inCatalogItems)

  return list.map((spec) => ({
    id: spec.catalogId,
    slug: spec.slug,
    category: spec.category,
    name: spec.name,
    tags: [...spec.tags, 'mit', 'clean-room'],
    thumbnail: resolveMitThumbnailUrl(spec.slug, baseUrl),
    src: resolveMitItemUrl(spec.slug, baseUrl),
    floorPlanUrl: resolveMitFloorPlanUrl(spec.slug, baseUrl),
    dimensions: spec.dimensions,
    offset: [0, 0, 0] as const,
    rotation: [0, 0, 0] as const,
    scale: [1, 1, 1] as const,
    ...(spec.attachTo ? { attachTo: spec.attachTo } : {}),
    ...(spec.hasSurface && spec.surfaceHeight !== undefined
      ? { surface: { height: spec.surfaceHeight } }
      : {}),
    license: 'MIT' as const,
  }))
}

export function searchMitItems(
  query = '',
  category?: MitItemSpec['category'],
  limit = 50,
): MitItemSpec[] {
  const q = query.trim().toLowerCase()
  const out: MitItemSpec[] = []
  for (const spec of MIT_ITEM_SPECS) {
    if (category && spec.category !== category) continue
    if (q) {
      const hay = `${spec.slug} ${spec.catalogId} ${spec.name} ${spec.category} ${spec.tags.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) continue
    }
    out.push(spec)
    if (out.length >= limit) break
  }
  return out
}

function extractItemSlugFromUrl(url: string): string | undefined {
  const sup = url.match(SUPABASE_HOST_RE)?.[1]
  if (sup) return sup
  const loc = url.match(LOCAL_ITEM_PATH_RE)?.[1]
  if (loc) return loc
  return undefined
}

function extractMaterialPackFromUrl(url: string): string | undefined {
  const siding = url.match(SIDING_PATH_RE)?.[1]
  if (siding) return `siding/${siding}`
  return url.match(MATERIAL_PATH_RE)?.[1]
}

const MATERIAL_PACK_SET = new Set(MIT_MATERIAL_SPECS.map((m) => m.id))

/**
 * Audits a Pascal scene node map (`Record<string, unknown>`) for non-MIT asset URLs
 * (e.g. Pascal's Supabase item URLs or unattributed `/items/` and `/material/` paths)
 * and computes exact 1:1 clean-room MIT replacement paths.
 */
export function auditSceneMitProvenance(
  nodes: Readonly<Record<string, unknown>>,
  mitBaseUrl = '',
): MitSceneAuditSummary {
  const findings: MitAuditFinding[] = []
  let totalNodesScanned = 0
  let mitCleanCount = 0
  let replaceableCount = 0
  let unmappedCount = 0

  for (const [nodeId, raw] of Object.entries(nodes)) {
    if (!raw || typeof raw !== 'object') continue
    const node = raw as Record<string, unknown>
    const nodeType = typeof node.type === 'string' ? node.type : 'unknown'
    totalNodesScanned += 1

    if (nodeType === 'mit-assets:item') {
      mitCleanCount += 1
      findings.push({
        nodeId,
        nodeType,
        severity: 'info',
        code: 'MIT_PROCEDURAL_NODE',
        currentUrl: `procedural://mit-assets/${String(node.slug ?? 'sofa')}`,
        matchedSlug: typeof node.slug === 'string' ? node.slug : undefined,
        message: 'Native clean-room MIT procedural geometry (zero third-party binary assets).',
      })
      continue
    }

    // Check asset.src on Pascal `item` nodes
    const asset = node.asset && typeof node.asset === 'object' ? (node.asset as Record<string, unknown>) : null
    const src = typeof asset?.src === 'string' ? asset.src : typeof node.src === 'string' ? node.src : null
    const normalizedBase = normalizeBaseUrl(mitBaseUrl)
    if (src) {
      const cleanSrc = src.split(/[?#]/, 1)[0] ?? src
      const slug = extractItemSlugFromUrl(cleanSrc)
      const matched = slug ? getMitItemSpec(slug) : undefined
      const isCleanMitUrl =
        Boolean(normalizedBase) &&
        Boolean(matched) &&
        cleanSrc.toLowerCase() === resolveMitItemUrl(matched!.slug, normalizedBase).toLowerCase()
      const procItemMatch = cleanSrc.match(/^procedural:\/\/mit-assets\/([^/]+)$/i)
      const isProceduralMitUrl = Boolean(procItemMatch && getMitItemSpec(procItemMatch[1]!))

      if (isCleanMitUrl || isProceduralMitUrl) {
        mitCleanCount += 1
      } else if (SUPABASE_HOST_RE.test(cleanSrc)) {
        if (matched) {
          replaceableCount += 1
          findings.push({
            nodeId,
            nodeType,
            severity: 'action-required',
            code: 'EXTERNAL_SUPABASE_ASSET',
            currentUrl: src,
            matchedSlug: matched.slug,
            mitReplacementUrl: normalizedBase
              ? resolveMitItemUrl(matched.slug, normalizedBase)
              : `procedural://mit-assets/${matched.slug}`,
            message: `Item references Pascal hosted Supabase GLB (${matched.slug}); replace with clean-room MIT asset or mit-assets:item node.`,
          })
        } else {
          unmappedCount += 1
          findings.push({
            nodeId,
            nodeType,
            severity: 'warning',
            code: 'UNMAPPED_CUSTOM_URL',
            currentUrl: src,
            message: `External Supabase asset URL has no mapped MIT slug: ${src}`,
          })
        }
      } else if (LOCAL_ITEM_PATH_RE.test(cleanSrc) && matched) {
        replaceableCount += 1
        findings.push({
          nodeId,
          nodeType,
          severity: 'warning',
          code: 'BUNDLED_UNLICENSED_ITEM',
          currentUrl: src,
          matchedSlug: matched.slug,
          mitReplacementUrl: normalizedBase
            ? resolveMitItemUrl(matched.slug, normalizedBase)
            : `procedural://mit-assets/${matched.slug}`,
          message: `Bundled /items/${matched.slug}/model.glb requires MIT asset pack swap in public/ (issue #1327).`,
        })
      } else {
        unmappedCount += 1
        findings.push({
          nodeId,
          nodeType,
          severity: 'warning',
          code: 'UNMAPPED_CUSTOM_URL',
          currentUrl: src,
          message: `Unattributed or external asset URL has no mapped MIT replacement: ${src}`,
        })
      }
    }

    // Check material texture URLs if present on material/surface nodes (all string map slots)
    const maps =
      node.maps && typeof node.maps === 'object'
        ? (node.maps as Record<string, unknown>)
        : node.preset && typeof node.preset === 'object' && (node.preset as Record<string, unknown>).maps
          ? ((node.preset as Record<string, unknown>).maps as Record<string, unknown>)
          : null
    if (maps) {
      const seenMapUrls = new Set<string>()
      for (const rawMapUrl of Object.values(maps)) {
        if (typeof rawMapUrl !== 'string' || !rawMapUrl.trim()) continue
        const cleanMapUrl = rawMapUrl.split(/[?#]/, 1)[0] ?? rawMapUrl
        if (seenMapUrls.has(cleanMapUrl)) continue
        seenMapUrls.add(cleanMapUrl)

        const pack = extractMaterialPackFromUrl(cleanMapUrl)
        if (pack && MATERIAL_PACK_SET.has(pack)) {
          const isProceduralMitMat = cleanMapUrl.toLowerCase().startsWith('procedural://mit-assets/material/')
          if (
            isProceduralMitMat ||
            (normalizedBase &&
              cleanMapUrl.toLowerCase().startsWith(`${normalizedBase.toLowerCase()}/material/`))
          ) {
            mitCleanCount += 1
          } else {
            const matIdx = cleanMapUrl.toLowerCase().indexOf('/material/')
            const relPath =
              matIdx >= 0
                ? `/material/${cleanMapUrl.slice(matIdx + '/material/'.length)}`
                : cleanMapUrl.startsWith('/')
                  ? cleanMapUrl
                  : `/${cleanMapUrl}`
            replaceableCount += 1
            findings.push({
              nodeId,
              nodeType,
              severity: 'warning',
              code: 'BUNDLED_UNLICENSED_MATERIAL',
              currentUrl: rawMapUrl,
              matchedSlug: pack,
              mitReplacementUrl: normalizedBase
                ? `${normalizedBase}${relPath}`
                : `procedural://mit-assets${relPath}`,
              message: `Material pack "${pack}" has a 1:1 clean-room MIT procedural replacement.`,
            })
          }
        } else {
          unmappedCount += 1
          findings.push({
            nodeId,
            nodeType,
            severity: 'warning',
            code: 'UNMAPPED_CUSTOM_URL',
            currentUrl: rawMapUrl,
            message: `Unattributed or external material texture URL has no mapped MIT replacement: ${rawMapUrl}`,
          })
        }
      }
    }
  }

  return {
    totalNodesScanned,
    mitCleanCount,
    replaceableCount,
    unmappedCount,
    commercialReady: replaceableCount === 0 && unmappedCount === 0,
    findings,
    inventory: {
      items: MIT_ITEM_SPECS.length,
      materials: MIT_MATERIAL_SPECS.length,
      sfx: MIT_SFX_SPECS.length,
      hdri: 1,
    },
  }
}

export function getMitAssetInventorySummary() {
  return {
    license: 'MIT' as const,
    issueReference: 'https://github.com/pascalorg/editor/issues/1327',
    items: MIT_ITEM_SPECS.length,
    catalogItems: MIT_ITEM_SPECS.filter((s) => s.inCatalogItems).length,
    publicItems: MIT_ITEM_SPECS.filter((s) => s.inPublicItems).length,
    materials: MIT_MATERIAL_SPECS.length,
    sfx: MIT_SFX_SPECS.length,
    hdri: MIT_HDRI_SPEC.path,
  }
}
