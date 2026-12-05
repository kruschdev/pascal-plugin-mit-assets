/**
 * Main browser entry (`@kruschdev/pascal-plugin-mit-assets`).
 *
 * Clean-room MIT asset replacement plugin & static `public/` asset pack companion
 * solving `pascalorg/editor#1327` with full real-world SKU & `pascal-bom/1.1` pricing integration:
 * - `mitAssetsPlugin`: Core `Plugin` (`apiVersion: 1`, `mit-assets:item` + InspectorExtension)
 * - `mitAssetsHostPanel`: Left-rail `EditorHostPanel` (155 MIT items, 68 PBR materials, 38 SFX)
 * - `mitAssetsScheduleView`: Full-pane `EditorHostView` (MIT Provenance & Commercial Readiness Audit)
 * - `mitAssetsChatExtension`: `PluginChatExtension` (`/mit-audit`, `/mit-place`, `/mit-bom`)
 * - `configureMitAssetsViewer(baseUrl)`: Point `@pascal-app/viewer` at self-hosted MIT assets
 */

import type { AnyNodeDefinition, InspectorExtension, Plugin } from '@pascal-app/core'
import type { EditorHostPanel, EditorHostView, PluginChatExtension } from '@pascal-app/editor'
import { configureViewer } from '@pascal-app/viewer'
import { normalizeBaseUrl } from './audit'
import { mitAssetsItemRenderDefinition } from './nodes/mit-item'
import {
  MIT_ASSETS_PLUGIN_ID,
  MIT_ASSETS_SCHEDULE_VIEW_ID,
  mitAssetsRenderPlugin,
} from './render'

export const mitAssetsInspectorExtensions: InspectorExtension[] = [
  {
    id: `${MIT_ASSETS_PLUGIN_ID}:item-inspector`,
    pluginId: MIT_ASSETS_PLUGIN_ID,
    kinds: ['mit-assets:item'],
    icon: { kind: 'iconify', name: 'lucide:shield-check' },
    title: 'MIT Asset & Real-SKU Pricing',
    component: () => import('./ui/inspector-card'),
    primaryWhen: () => true,
  },
]

export const mitAssetsItemDefinition: AnyNodeDefinition = {
  ...mitAssetsItemRenderDefinition,
} as unknown as AnyNodeDefinition

export const mitAssetsPlugin: Plugin = {
  ...mitAssetsRenderPlugin,
  nodes: [mitAssetsItemDefinition],
  inspectorExtensions: mitAssetsInspectorExtensions,
}

export const mitAssetsHostPanel: EditorHostPanel = {
  id: `${MIT_ASSETS_PLUGIN_ID}:panel`,
  pluginId: MIT_ASSETS_PLUGIN_ID,
  kinds: ['mit-assets:item'],
  label: 'MIT Assets (#1327)',
  summary:
    '155 clean-room MIT 3D items, 68 procedural PBR material packs, 38 DSP SFX cues & sunset HDRI with real-world SKU pricing.',
  description:
    '100% clean-room MIT replacement for all bundled Pascal Editor assets (items/, material/, audios/sfx/, hdri/venice_sunset_1k.hdr) plus real-world SKU crosswalk and pascal-bom/1.1 procurement pricing.',
  category: 'Assets & Licensing',
  creator: {
    name: 'Kevin Ruschman (@kruschdev)',
    url: 'https://github.com/kruschdev',
  },
  pluginUrl: 'https://github.com/kruschdev/pascal-plugin-mit-assets',
  icon: { kind: 'iconify', name: 'lucide:shield-check' },
  component: () => import('./ui/host-panel'),
  defaultInstalled: false,
}

export const mitAssetsScheduleView: EditorHostView = {
  id: MIT_ASSETS_SCHEDULE_VIEW_ID,
  pluginId: MIT_ASSETS_PLUGIN_ID,
  label: 'MIT Asset Audit & BOM',
  description:
    'Audit active scenes for external Supabase / unattributed bundled assets and inspect 1:1 MIT replacements & real-world SKU pricing.',
  icon: { kind: 'iconify', name: 'lucide:file-check-2' },
  component: () => import('./ui/schedule-view'),
  workspaces: ['edit'],
  defaultPinned: false,
}

export const mitAssetsChatExtension: PluginChatExtension = {
  pluginId: MIT_ASSETS_PLUGIN_ID,
  cards: {
    mit_search_items: () => import('./ui/chat-card'),
    mit_list_materials: () => import('./ui/chat-card'),
    mit_audit_scene: () => import('./ui/chat-card'),
    mit_place_item: () => import('./ui/chat-card'),
    mit_replace_scene_items: () => import('./ui/chat-card'),
    mit_schedule_bom: () => import('./ui/chat-card'),
  },
  actions: [
    {
      id: 'mit-audit',
      label: 'Audit Scene MIT Readiness',
      hint: 'Check for non-MIT Supabase or bundled assets and list 1:1 clean-room MIT replacements',
      prompt: 'Run mit_audit_scene to check commercial MIT license readiness across all nodes.',
    },
    {
      id: 'mit-replace',
      label: 'Migrate Scene Items to MIT',
      hint: 'Replace non-MIT Pascal item nodes with clean-room MIT procedural mit-assets:item nodes',
      prompt: 'Run mit_replace_scene_items to migrate replaceable scene items to clean-room MIT nodes.',
    },
    {
      id: 'mit-bom',
      label: 'MIT Real-SKU Priced BOM',
      hint: 'Generate a CSI MasterFormat priced procurement BOM & CSV for all placed MIT assets',
      prompt: 'Run mit_schedule_bom to compile real-world manufacturer SKUs, pricing, and CSV.',
    },
  ],
}

/**
 * Configure `@pascal-app/viewer` to resolve all materials, SFX, and static assets
 * from a self-hosted drop-in MIT `public/` directory (e.g. `""` for local `/public` or a CDN URL).
 */
export function configureMitAssetsViewer(baseUrl = ''): void {
  const base = normalizeBaseUrl(baseUrl)
  configureViewer({
    assetsBaseUrl: base,
    sfxBaseUrl: `${base}/audios/sfx`,
  })
}

export default mitAssetsPlugin
export * from './render'
export * from './manifest'
export * from './audit'
export * from './sku-crosswalk'
export * from './bom'
