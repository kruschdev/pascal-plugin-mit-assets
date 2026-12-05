/**
 * Pure Headless Agent Operations (`@kruschdev/pascal-plugin-mit-assets/agent-operations`).
 * Runs identically in Pascal's MCP server, detached runtime, or live editor tab in a single undo step.
 * Zero React, Three.js, viewer, or editor imports.
 */

import type { AnyNode } from '@pascal-app/core'
import type { AgentContext, AgentOperations, SceneNodes } from '@pascal-app/core/agent-operations'
import { refuse } from '@pascal-app/core/agent-tools'
import { auditSceneMitProvenance, getMitAssetInventorySummary, searchMitItems } from './audit'
import { buildMitAssetsBom, formatMitAssetsBomCsv, toMitAssetsPascalBom } from './bom'
import { MIT_MATERIAL_SPECS, type MitItemCategory, type MitMaterialCategory, getMitItemSpec } from './manifest'

function asRecord(nodes: SceneNodes): Readonly<Record<string, unknown>> {
  return nodes as unknown as Readonly<Record<string, unknown>>
}

function resolveLevelId(
  nodes: Readonly<Record<string, unknown>>,
  requested: unknown,
  ctx?: AgentContext,
): string | null {
  if (typeof requested === 'string' && requested.trim()) {
    const id = requested.trim()
    const node = nodes[id] as { type?: string } | undefined
    return node?.type === 'level' ? id : null
  }
  if (ctx?.activeLevelId) {
    const node = nodes[ctx.activeLevelId] as { type?: string } | undefined
    if (node?.type === 'level') return ctx.activeLevelId
  }
  for (const [id, raw] of Object.entries(nodes)) {
    if (raw && typeof raw === 'object' && (raw as { type?: string }).type === 'level') {
      return id
    }
  }
  return null
}

function nextNodeId(prefix: string, nodes: Readonly<Record<string, unknown>>): string {
  let i = 1
  while (Object.hasOwn(nodes, `${prefix}_${i}`)) i += 1
  return `${prefix}_${i}`
}

function finiteRound3(v: unknown): number {
  const n = Number(v)
  return Number.isFinite(n) ? round3(n) : 0
}

function clampBounded(value: unknown, fallback: number, min: number, max: number): number {
  const raw = typeof value === 'number' && Number.isFinite(value) ? value : fallback
  return round3(Math.min(max, Math.max(min, raw)))
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000
}

export const mitAssetsAgentOperations: AgentOperations = {
  mit_search_items: (_nodes, input: Record<string, unknown>) => {
    const raw = input ?? {}
    const query = typeof raw.query === 'string' ? raw.query : ''
    const category = typeof raw.category === 'string' ? (raw.category as MitItemCategory) : undefined
    const limit =
      typeof raw.limit === 'number' && Number.isFinite(raw.limit)
        ? Math.min(200, Math.max(1, Math.round(raw.limit)))
        : 50
    const results = searchMitItems(query, category, limit)
    return {
      result: {
        count: results.length,
        inventory: getMitAssetInventorySummary(),
        items: results.map((s) => ({
          slug: s.slug,
          catalogId: s.catalogId,
          name: s.name,
          category: s.category,
          dimensions: s.dimensions,
          attachTo: s.attachTo,
          license: 'MIT',
        })),
      },
    }
  },

  mit_list_materials: (_nodes, input: Record<string, unknown>) => {
    const raw = input ?? {}
    const category =
      typeof raw.category === 'string' ? (raw.category as MitMaterialCategory) : undefined
    const query = typeof raw.query === 'string' ? raw.query.trim().toLowerCase() : ''
    const matches = MIT_MATERIAL_SPECS.filter((m) => {
      if (category && m.category !== category) return false
      if (query && !`${m.id} ${m.category} ${m.pattern}`.toLowerCase().includes(query)) return false
      return true
    })
    return {
      result: {
        count: matches.length,
        materials: matches.map((m) => ({
          id: m.id,
          category: m.category,
          pattern: m.pattern,
          previewColor: m.previewColor,
          ktx2Count: m.ktx2Files.length,
          webpCount: m.webpFiles.length,
          license: 'MIT',
        })),
      },
    }
  },

  mit_audit_scene: (nodes, input: Record<string, unknown>) => {
    const raw = input ?? {}
    const mitBaseUrl = typeof raw.mitBaseUrl === 'string' ? raw.mitBaseUrl : ''
    const audit = auditSceneMitProvenance(asRecord(nodes), mitBaseUrl)
    return { result: audit as unknown as Record<string, unknown> }
  },

  mit_place_item: (nodes, input: Record<string, unknown>, ctx) => {
    const raw = input ?? {}
    const nodeMap = asRecord(nodes)
    const slug = typeof raw.slug === 'string' ? raw.slug.trim() : 'sofa'
    const spec = getMitItemSpec(slug)
    if (!spec) {
      refuse(
        'unknown_mit_slug',
        `Unknown MIT item slug "${slug}". Call mit_search_items to list all 155 supported slugs.`,
      )
    }
    const levelId = resolveLevelId(nodeMap, raw.levelId, ctx)
    if (!levelId) {
      refuse('missing_level', 'No target level found in scene.')
    }
    const pos =
      Array.isArray(raw.position) && raw.position.length === 3
        ? [
            finiteRound3(raw.position[0]),
            finiteRound3(raw.position[1]),
            finiteRound3(raw.position[2]),
          ]
        : [0, 0, 0]
    const rotation = finiteRound3(raw.rotation)
    const widthM = clampBounded(raw.widthM, spec.dimensions[0], 0.04, 20)
    const heightM = clampBounded(raw.heightM, spec.dimensions[1], 0.01, 20)
    const depthM = clampBounded(raw.depthM, spec.dimensions[2], 0.02, 20)
    const accentColor =
      typeof raw.accentColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.accentColor)
        ? raw.accentColor
        : '#5c7285'

    const id = nextNodeId('mititm', nodeMap)
    const node = {
      object: 'node',
      id,
      type: 'mit-assets:item',
      name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : spec.name,
      parentId: levelId,
      visible: true,
      metadata: {},
      slug: spec.slug,
      category: spec.category,
      position: pos,
      rotation,
      widthM,
      heightM,
      depthM,
      accentColor,
      quantity: 1,
      license: 'MIT',
    } as unknown as AnyNode

    return {
      changes: { create: [{ node, parentId: levelId }] },
      result: {
        createdId: id,
        slug: spec.slug,
        name: spec.name,
        dimensions: [widthM, heightM, depthM],
        license: 'MIT',
      },
    }
  },

  mit_replace_scene_items: (nodes, input: Record<string, unknown>) => {
    const raw = input ?? {}
    const nodeMap = asRecord(nodes)
    const dryRun = Boolean(raw.dryRun)
    const mitBaseUrl = typeof raw.mitBaseUrl === 'string' ? raw.mitBaseUrl : ''
    const audit = auditSceneMitProvenance(nodeMap, mitBaseUrl)
    const replaceable = audit.findings.filter(
      (f) =>
        (f.code === 'EXTERNAL_SUPABASE_ASSET' || f.code === 'BUNDLED_UNLICENSED_ITEM') &&
        f.matchedSlug,
    )

    if (dryRun || replaceable.length === 0) {
      return {
        result: {
          dryRun,
          convertedCount: 0,
          candidateCount: replaceable.length,
          candidates: replaceable.map((f) => ({
            nodeId: f.nodeId,
            matchedSlug: f.matchedSlug,
            currentUrl: f.currentUrl,
          })),
        },
      }
    }

    const create: Array<{ node: AnyNode; parentId?: string }> = []
    const update: Array<{ id: string; data: Partial<AnyNode> }> = []
    const del: string[] = []
    const converted: Array<{ oldId: string; newId: string; slug: string }> = []
    const oldToNewId = new Map<string, string>()
    const simulated: Record<string, unknown> = { ...nodeMap }

    for (const finding of replaceable) {
      const existing = nodeMap[finding.nodeId] as Record<string, unknown> | undefined
      const spec = finding.matchedSlug ? getMitItemSpec(finding.matchedSlug) : undefined
      if (!existing || !spec) continue
      const parentId =
        typeof existing.parentId === 'string' && existing.parentId.length > 0
          ? existing.parentId
          : null

      const pos =
        Array.isArray(existing.position) && existing.position.length === 3
          ? existing.position.map((v) => finiteRound3(v))
          : [0, 0, 0]
      const rotY =
        Array.isArray(existing.rotation) && existing.rotation.length === 3
          ? finiteRound3(existing.rotation[1])
          : finiteRound3(existing.rotation)

      const assetObj =
        existing.asset && typeof existing.asset === 'object'
          ? (existing.asset as Record<string, unknown>)
          : null
      const assetDims =
        Array.isArray(assetObj?.dimensions) && assetObj.dimensions.length === 3
          ? assetObj.dimensions.map((v) => Number(v))
          : null
      const existingScale =
        Array.isArray(existing.scale) && existing.scale.length === 3
          ? existing.scale.map((v) =>
              typeof v === 'number' && Number.isFinite(v) && Math.abs(v) > 0 ? Math.abs(v) : 1,
            )
          : [1, 1, 1]
      const baseW = assetDims && Number.isFinite(assetDims[0]) && assetDims[0]! > 0 ? assetDims[0]! : spec.dimensions[0]
      const baseH = assetDims && Number.isFinite(assetDims[1]) && assetDims[1]! > 0 ? assetDims[1]! : spec.dimensions[1]
      const baseD = assetDims && Number.isFinite(assetDims[2]) && assetDims[2]! > 0 ? assetDims[2]! : spec.dimensions[2]

      const preservedMetadata =
        existing.metadata && typeof existing.metadata === 'object' && !Array.isArray(existing.metadata)
          ? { ...(existing.metadata as Record<string, unknown>) }
          : {}
      const preservedQty =
        typeof existing.quantity === 'number' && Number.isFinite(existing.quantity) && existing.quantity >= 1
          ? Math.min(500, Math.round(existing.quantity))
          : 1
      const preservedPrice =
        typeof existing.unitPriceOverrideUsd === 'number' &&
        Number.isFinite(existing.unitPriceOverrideUsd) &&
        existing.unitPriceOverrideUsd >= 0
          ? existing.unitPriceOverrideUsd
          : undefined

      const newId = nextNodeId('mititm', simulated)
      simulated[newId] = { id: newId }
      oldToNewId.set(finding.nodeId, newId)
      const newNode = {
        object: 'node',
        id: newId,
        type: 'mit-assets:item',
        name:
          typeof existing.name === 'string' && existing.name.trim() ? existing.name : spec.name,
        parentId,
        visible: existing.visible !== false,
        metadata: preservedMetadata,
        slug: spec.slug,
        category: spec.category,
        position: pos,
        rotation: rotY,
        widthM: clampBounded(baseW * existingScale[0]!, spec.dimensions[0], 0.04, 20),
        heightM: clampBounded(baseH * existingScale[1]!, spec.dimensions[1], 0.01, 20),
        depthM: clampBounded(baseD * existingScale[2]!, spec.dimensions[2], 0.02, 20),
        accentColor: '#5c7285',
        quantity: preservedQty,
        ...(preservedPrice !== undefined ? { unitPriceOverrideUsd: preservedPrice } : {}),
        license: 'MIT',
      } as unknown as AnyNode

      create.push(parentId !== null ? { node: newNode, parentId } : { node: newNode })
      del.push(finding.nodeId)
      converted.push({ oldId: finding.nodeId, newId, slug: spec.slug })
    }

    // Reparent any remaining scene nodes whose parentId was replaced, and fix replaced-child parentIds
    for (const entry of create) {
      const n = entry.node as unknown as { parentId: string | null }
      if (n.parentId && oldToNewId.has(n.parentId)) {
        const remapped = oldToNewId.get(n.parentId)!
        n.parentId = remapped
        entry.parentId = remapped
      }
    }
    // Topologically order `create` so any newly created parent precedes its newly created children
    const createdById = new Map(create.map((e) => [String((e.node as { id: string }).id), e]))
    const orderedCreate: Array<{ node: AnyNode; parentId?: string }> = []
    const visited = new Set<string>()
    const visiting = new Set<string>()
    const visit = (id: string) => {
      if (visited.has(id) || visiting.has(id)) return
      const entry = createdById.get(id)
      if (!entry) return
      visiting.add(id)
      const pId = (entry.node as unknown as { parentId: string | null }).parentId
      if (pId && createdById.has(pId)) visit(pId)
      visiting.delete(id)
      visited.add(id)
      orderedCreate.push(entry)
    }
    for (const id of createdById.keys()) visit(id)

    for (const [childId, rawChild] of Object.entries(nodeMap)) {
      if (oldToNewId.has(childId) || !rawChild || typeof rawChild !== 'object') continue
      const pId = (rawChild as { parentId?: unknown }).parentId
      if (typeof pId === 'string' && oldToNewId.has(pId)) {
        update.push({
          id: childId,
          data: { parentId: oldToNewId.get(pId)! } as Partial<AnyNode>,
        })
      }
    }

    return {
      ...(converted.length > 0
        ? { changes: { create: orderedCreate, ...(update.length > 0 ? { update } : {}), delete: del } }
        : {}),
      result: {
        dryRun: false,
        convertedCount: converted.length,
        converted,
      },
    }
  },

  mit_schedule_bom: (nodes, input: Record<string, unknown>) => {
    const raw = input ?? {}
    const markupPct =
      typeof raw.markupPct === 'number' && Number.isFinite(raw.markupPct) ? raw.markupPct : 0
    const salesTaxPct =
      typeof raw.salesTaxPct === 'number' && Number.isFinite(raw.salesTaxPct) ? raw.salesTaxPct : 0
    const includeMappedPascalItems = raw.includeMappedPascalItems !== false
    const includeCsv = raw.includeCsv !== false
    const bom = buildMitAssetsBom(asRecord(nodes), {
      markupPct,
      salesTaxPct,
      includeMappedPascalItems,
    })
    return {
      result: {
        bom,
        pascalBomFragment: toMitAssetsPascalBom(bom),
        ...(includeCsv ? { csv: formatMitAssetsBomCsv(bom) } : {}),
      },
    }
  },
}

export default mitAssetsAgentOperations
