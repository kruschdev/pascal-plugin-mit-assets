/**
 * Pure Zod-only Agent Tool Contracts (`@kruschdev/pascal-plugin-mit-assets/agent-tools`).
 * Conforms to Pascal DECISIONS.md E-016: zero Three.js, React, viewer, or editor imports.
 */

import type { PluginAgentTools } from '@pascal-app/core/agent-tools'
import { z } from 'zod'
import { MIT_ITEM_SPECS, MIT_MATERIAL_SPECS, MIT_SFX_SPECS } from './manifest'

const ITEM_CATEGORIES = [
  'furniture',
  'appliance',
  'bathroom',
  'kitchen',
  'outdoor',
  'architectural',
] as const

const MATERIAL_CATEGORIES = [
  'concrete',
  'fabric',
  'flooring',
  'leather',
  'metal',
  'roofing',
  'siding',
  'wood',
] as const

const Vec3 = z.tuple([z.number().finite(), z.number().finite(), z.number().finite()])

export const mitAssetsAgentTools: PluginAgentTools = {
  pluginId: 'krusch:mit-assets',
  apiVersion: 1,
  version: '0.1.0',
  instructions:
    `100% clean-room MIT asset replacement plugin solving pascalorg/editor#1327: ${MIT_ITEM_SPECS.length} parametric 3D procedural items, ${MIT_MATERIAL_SPECS.length} procedural PBR material packs (.ktx2/.webp), ${MIT_SFX_SPECS.length} synthesized DSP SFX cues, and procedural Radiance RGBE sunset HDRI.`,
  skills: [
    {
      name: 'mit-commercial-asset-migration',
      summary:
        'Audit a Pascal scene for non-MIT Supabase/bundled assets and replace them with 100% MIT procedural nodes or drop-in asset URLs',
      body: [
        '1. Call `mit_audit_scene` to scan the active scene for external Supabase or unattributed bundled asset URLs.',
        '2. Call `mit_search_items` or `mit_list_materials` to inspect the 155 MIT 3D items and 68 MIT PBR material packs.',
        '3. Call `mit_place_item` to insert a clean-room MIT procedural `mit-assets:item` node directly into a level.',
        '4. Call `mit_replace_scene_items` to convert existing Supabase/bundled `item` nodes into clean-room MIT `mit-assets:item` nodes in a single undo step.',
      ].join('\n'),
    },
  ],
  tools: [
    {
      name: 'mit_search_items',
      title: `Search ${MIT_ITEM_SPECS.length} clean-room MIT 3D items`,
      description:
        'Search all 155 clean-room MIT procedural 3D item replacements matching Pascal Editor items/ and CATALOG_ITEMS.',
      runsIn: 'operation',
      input: {
        query: z.string().default(''),
        category: z.enum(ITEM_CATEGORIES).optional(),
        limit: z.number().int().min(1).max(200).default(50),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    },
    {
      name: 'mit_list_materials',
      title: `List ${MIT_MATERIAL_SPECS.length} clean-room MIT PBR material packs`,
      description:
        'List procedural PBR texture packs (albedo, normal, roughness, AO, metallic) replacing apps/editor/public/material/.',
      runsIn: 'operation',
      input: {
        category: z.enum(MATERIAL_CATEGORIES).optional(),
        query: z.string().default(''),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    },
    {
      name: 'mit_audit_scene',
      title: 'Audit scene for non-MIT / external Supabase assets',
      description:
        'Scan every node in the active Pascal scene to detect external Supabase URLs or bundled unlicensed assets and report 1:1 MIT replacements.',
      runsIn: 'operation',
      input: {
        mitBaseUrl: z.string().default(''),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    },
    {
      name: 'mit_place_item',
      title: 'Place a clean-room MIT procedural 3D item',
      description:
        'Insert a self-contained clean-room MIT `mit-assets:item` node (zero external GLB fetch required) on a level.',
      runsIn: 'operation',
      input: {
        levelId: z.string().optional(),
        slug: z.string().min(1).default('sofa'),
        name: z.string().optional(),
        position: Vec3.optional(),
        rotation: z.number().finite().default(0),
        widthM: z.number().finite().min(0.04).max(20).optional(),
        heightM: z.number().finite().min(0.01).max(20).optional(),
        depthM: z.number().finite().min(0.02).max(20).optional(),
        accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
      },
      annotations: { destructiveHint: false, idempotentHint: false },
    },
    {
      name: 'mit_replace_scene_items',
      title: 'Replace non-MIT item nodes with clean-room MIT nodes',
      description:
        'Convert scene `item` nodes referencing Pascal Supabase or bundled /items/ GLBs into clean-room MIT `mit-assets:item` nodes (preserving position, rotation, dimensions, and parent level).',
      runsIn: 'operation',
      input: {
        dryRun: z.boolean().default(false),
        mitBaseUrl: z.string().default(''),
      },
      annotations: { destructiveHint: true, idempotentHint: true },
    },
    {
      name: 'mit_schedule_bom',
      title: 'Generate priced Real-SKU CSI BOM & CSV for MIT assets',
      description:
        'Compile placed mit-assets:item nodes (and optional mapped Pascal items + material quantities) into a real-world SKU priced BOM, pascal-bom/1.1 fragment, and formula-safe CSV.',
      runsIn: 'operation',
      input: {
        markupPct: z.number().finite().min(0).max(100).default(0),
        salesTaxPct: z.number().finite().min(0).max(25).default(0),
        includeMappedPascalItems: z.boolean().default(true),
        includeCsv: z.boolean().default(true),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    },
  ],
}

export default mitAssetsAgentTools
