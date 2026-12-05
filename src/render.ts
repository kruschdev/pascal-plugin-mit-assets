/**
 * Read-only viewer entry (`@kruschdev/pascal-plugin-mit-assets/render`).
 * Strictly editor-free: zero `@pascal-app/editor` or `next` imports (verified by `bun run check:render`).
 */

import type { AnyNodeDefinition, Plugin } from '@pascal-app/core'
import { mitAssetsItemRenderDefinition } from './nodes/mit-item'

export const MIT_ASSETS_PLUGIN_ID = 'krusch:mit-assets' as const
export const MIT_ASSETS_SCHEDULE_VIEW_ID = 'krusch:mit-assets:audit' as const

export const mitAssetsRenderPlugin: Plugin = {
  id: MIT_ASSETS_PLUGIN_ID,
  apiVersion: 1,
  nodes: [mitAssetsItemRenderDefinition as unknown as AnyNodeDefinition],
}

export default mitAssetsRenderPlugin
export {
  MitAssetsItemNode,
  mitAssetsItemRenderDefinition,
  buildMitAssetsItemGeometry,
  buildMitAssetsItemFloorplan,
  getMitAssetsItemPorts,
} from './nodes/mit-item'
