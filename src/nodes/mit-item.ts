/**
 * `mit-assets:item` — Clean-Room MIT Procedural 3D Asset Node.
 * Strictly editor-free & React-free so `@kruschdev/pascal-plugin-mit-assets/render` stays viewer-pure.
 */

import {
  BaseNode,
  type FloorplanGeometry,
  type GeometryContext,
  type NodeDefinition,
  type NodePort,
  type ParametricDescriptor,
  nodeType,
  objectId,
} from '@pascal-app/core'
import { Group } from 'three'
import { z } from 'zod'
import { buildMitItemCad } from '../cad/index'
import { getMitItemSpec } from '../manifest'

export const MitAssetsItemNode = BaseNode.extend({
  id: objectId('mititm'),
  type: nodeType('mit-assets:item'),
  slug: z.string().min(1).default('sofa'),
  category: z
    .enum(['furniture', 'appliance', 'bathroom', 'kitchen', 'outdoor', 'architectural'])
    .default('furniture'),
  position: z.tuple([z.number().finite(), z.number().finite(), z.number().finite()]).default([0, 0, 0]),
  rotation: z.number().finite().default(0),
  widthM: z.number().finite().min(0.04).max(20).default(2.06),
  heightM: z.number().finite().min(0.01).max(20).default(0.74),
  depthM: z.number().finite().min(0.02).max(20).default(1.01),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#5c7285'),
  quantity: z.number().int().min(1).max(500).default(1),
  unitPriceOverrideUsd: z.number().finite().min(0).optional(),
  license: z.literal('MIT').default('MIT'),
})

export type MitAssetsItemNode = z.infer<typeof MitAssetsItemNode>

export function getMitAssetsItemPorts(node: MitAssetsItemNode): NodePort[] {
  const [x, y, zPos] = node.position
  return [{ id: 'base-center', position: [x, y, zPos], direction: [0, 1, 0], diameter: 0.05 }]
}

function hexStringToInt(hex: string): number {
  const cleaned = hex.replace(/^#/, '')
  const parsed = Number.parseInt(cleaned, 16)
  return Number.isFinite(parsed) ? parsed : 0x5c7285
}

export function buildMitAssetsItemGeometry(
  node: MitAssetsItemNode,
  _ctx?: GeometryContext,
): Group {
  const spec = getMitItemSpec(node.slug)
  const slug = spec?.slug ?? 'sofa'
  return buildMitItemCad(slug, {
    widthM: node.widthM,
    heightM: node.heightM,
    depthM: node.depthM,
    accentHex: hexStringToInt(node.accentColor),
  })
}

export function buildMitAssetsItemFloorplan(
  node: MitAssetsItemNode,
  _ctx?: GeometryContext,
): FloorplanGeometry {
  const cx = node.position[0]
  const cz = node.position[2]
  const cos = Math.cos(node.rotation)
  const sin = Math.sin(node.rotation)
  const hw = node.widthM / 2
  const hd = node.depthM / 2
  const stroke = '#16a34a'

  const localCorners: readonly (readonly [number, number])[] = [
    [-hw, -hd],
    [hw, -hd],
    [hw, hd],
    [-hw, hd],
  ]
  const corners: [number, number][] = localCorners.map(([lx, lz]) => [
    cx + lx * cos + lz * sin,
    cz - lx * sin + lz * cos,
  ])
  return {
    kind: 'group',
    children: [{ kind: 'polygon', points: corners, stroke, strokeWidth: 0.025, fill: '#16a34a22' }],
  }
}

export const mitAssetsItemParametrics: ParametricDescriptor<MitAssetsItemNode> = {
  groups: [
    {
      label: 'Dimensions',
      fields: [
        { key: 'widthM', kind: 'number', label: 'Width', unit: 'm', min: 0.04, max: 20, step: 0.05 },
        { key: 'heightM', kind: 'number', label: 'Height', unit: 'm', min: 0.01, max: 20, step: 0.05 },
        { key: 'depthM', kind: 'number', label: 'Depth', unit: 'm', min: 0.02, max: 20, step: 0.05 },
      ],
    },
    {
      label: 'Appearance & BOM',
      fields: [
        { key: 'accentColor', kind: 'color', label: 'Accent Finish' },
        { key: 'quantity', kind: 'number', label: 'Quantity', min: 1, max: 500, step: 1 },
      ],
    },
    {
      label: 'Position',
      fields: [{ key: 'position', kind: 'vec3', label: 'Position' }],
    },
  ],
}

export const mitAssetsItemRenderDefinition: NodeDefinition<typeof MitAssetsItemNode> = {
  kind: 'mit-assets:item',
  schemaVersion: 1,
  schema: MitAssetsItemNode,
  category: 'furnish',
  defaults: () => ({
    object: 'node',
    parentId: null,
    visible: true,
    metadata: {},
    name: 'Sofa',
    slug: 'sofa',
    category: 'furniture',
    position: [0, 0, 0],
    rotation: 0,
    widthM: 2.06,
    heightM: 0.74,
    depthM: 1.01,
    accentColor: '#5c7285',
    quantity: 1,
    license: 'MIT',
  }),
  capabilities: {
    selectable: { hitVolume: 'bbox' },
    movable: { axes: ['x', 'y', 'z'], gridSnap: true },
    rotatable: { axes: ['y'], snapAngles: [Math.PI / 4] },
    duplicable: true,
    deletable: true,
    snappable: {},
  },
  geometry: buildMitAssetsItemGeometry,
  geometryKey: (n) => JSON.stringify([n.slug, n.widthM, n.heightM, n.depthM, n.accentColor]),
  floorplan: buildMitAssetsItemFloorplan,
  parametrics: mitAssetsItemParametrics,
  presentation: {
    label: 'Clean-Room MIT 3D Item',
    description:
      '100% clean-room MIT procedural 3D item replacing bundled Pascal Editor items/ & CATALOG_ITEMS with real-world SKU pricing.',
    icon: { kind: 'iconify', name: 'lucide:shield-check' },
    paletteSection: 'furnish',
  },
  mcp: {
    description:
      'Clean-room MIT procedural 3D item supporting all 155 Pascal Editor item slugs with real-world SKU & BOM pricing.',
  },
}
