'use client'

import type { AnyNode } from '@pascal-app/core'
import { useScene } from '@pascal-app/editor'
import { MIT_ITEM_SPECS, getMitItemSpec } from '../manifest'
import { getMitItemSku } from '../sku-crosswalk'

export default function MitAssetsInspectorCard({ node }: { node?: AnyNode }) {
  const updateNodes = useScene((s) => s.updateNodes)
  const raw = node as unknown as Record<string, unknown> | undefined
  if (!raw || raw.type !== 'mit-assets:item') return null

  const slug = String(raw.slug ?? 'sofa')
  const spec = getMitItemSpec(slug)
  const skuRec = getMitItemSku(slug)
  const widthM = Number(raw.widthM ?? spec?.dimensions[0] ?? 1)
  const heightM = Number(raw.heightM ?? spec?.dimensions[1] ?? 1)
  const depthM = Number(raw.depthM ?? spec?.dimensions[2] ?? 1)
  const accentColor = String(raw.accentColor ?? '#5c7285')

  const patch = (updates: Record<string, unknown>) => {
    updateNodes([{ id: String(raw.id) as AnyNode['id'], data: updates as Partial<AnyNode> }])
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>Clean-Room MIT Asset</strong>
        <span
          style={{
            padding: '2px 6px',
            borderRadius: 4,
            background: '#166534',
            color: '#dcfce7',
            fontWeight: 600,
            fontSize: 10,
          }}
        >
          MIT LICENSE
        </span>
      </div>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span>Item Slug ({MIT_ITEM_SPECS.length} available)</span>
        <select
          value={slug}
          onChange={(e) => {
            const next = getMitItemSpec(e.target.value)
            if (!next) return
            patch({
              slug: next.slug,
              name: next.name,
              category: next.category,
              widthM: next.dimensions[0],
              heightM: next.dimensions[1],
              depthM: next.dimensions[2],
            })
          }}
          style={{ padding: 4, borderRadius: 4, border: '1px solid #3f3f46', background: 'transparent' }}
        >
          {MIT_ITEM_SPECS.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name} ({item.slug})
            </option>
          ))}
        </select>
      </label>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span>W (m)</span>
          <input
            type="number"
            step={0.05}
            min={0.04}
            max={20}
            value={widthM}
            onChange={(e) => {
              const v = Number(e.target.value)
              if (Number.isFinite(v) && v >= 0.04 && v <= 20) patch({ widthM: v })
            }}
            style={{ padding: 4, borderRadius: 4, border: '1px solid #3f3f46', background: 'transparent' }}
          />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span>H (m)</span>
          <input
            type="number"
            step={0.05}
            min={0.01}
            max={20}
            value={heightM}
            onChange={(e) => {
              const v = Number(e.target.value)
              if (Number.isFinite(v) && v >= 0.01 && v <= 20) patch({ heightM: v })
            }}
            style={{ padding: 4, borderRadius: 4, border: '1px solid #3f3f46', background: 'transparent' }}
          />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span>D (m)</span>
          <input
            type="number"
            step={0.05}
            min={0.02}
            max={20}
            value={depthM}
            onChange={(e) => {
              const v = Number(e.target.value)
              if (Number.isFinite(v) && v >= 0.02 && v <= 20) patch({ depthM: v })
            }}
            style={{ padding: 4, borderRadius: 4, border: '1px solid #3f3f46', background: 'transparent' }}
          />
        </label>
      </div>

      <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span>Accent Finish</span>
        <input
          type="color"
          value={accentColor}
          onChange={(e) => patch({ accentColor: e.target.value })}
        />
      </label>

      {skuRec && (
        <div
          style={{
            padding: 8,
            borderRadius: 4,
            border: '1px solid #27272a',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
            <span>{skuRec.manufacturer} · {skuRec.sku}</span>
            <span style={{ color: '#22c55e' }}>${skuRec.estUnitPriceUsd.toFixed(2)}/{skuRec.unitOfMeasure}</span>
          </div>
          <div style={{ fontSize: 11, opacity: 0.8 }}>{skuRec.productName}</div>
          <div style={{ fontSize: 10, opacity: 0.65 }}>
            CSI {skuRec.csiDivision} · {skuRec.catalogSku ? 'Linked to @kruschdev/pascal-plugin-catalog' : 'MIT SKU Crosswalk'}
          </div>
        </div>
      )}

      <div style={{ opacity: 0.75, fontSize: 11 }}>
        Procedural Three.js geometry — zero third-party GLB dependencies. Commercial SaaS ready.
      </div>
    </div>
  )
}
