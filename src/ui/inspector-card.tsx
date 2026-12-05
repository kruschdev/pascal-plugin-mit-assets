'use client'

import type { AnyNode } from '@pascal-app/core'
import { useScene } from '@pascal-app/editor'
import { useEffect, useState } from 'react'
import { MIT_ITEM_SPECS, getMitItemSpec } from '../manifest'
import { getMitItemSku } from '../sku-crosswalk'

function safeFiniteDim(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return Math.min(max, Math.max(min, fallback))
  return Math.min(max, Math.max(min, n))
}

export default function MitAssetsInspectorCard({ node }: { node?: AnyNode }) {
  const updateNodes = useScene((s) => s.updateNodes)
  const raw = node as unknown as Record<string, unknown> | undefined
  const isMitItem = Boolean(raw && raw.type === 'mit-assets:item')
  const nodeId = isMitItem ? String(raw?.id ?? '') : ''

  const slug = isMitItem ? String(raw?.slug ?? 'sofa') : 'sofa'
  const spec = getMitItemSpec(slug)
  const skuRec = getMitItemSku(slug)
  const widthM = safeFiniteDim(raw?.widthM, spec?.dimensions[0] ?? 1, 0.04, 20)
  const heightM = safeFiniteDim(raw?.heightM, spec?.dimensions[1] ?? 1, 0.01, 20)
  const depthM = safeFiniteDim(raw?.depthM, spec?.dimensions[2] ?? 1, 0.02, 20)
  const rawAccent = typeof raw?.accentColor === 'string' ? raw.accentColor : ''
  const accentColor = /^#[0-9a-fA-F]{6}$/.test(rawAccent) ? rawAccent : '#5c7285'

  const [draftW, setDraftW] = useState(() => String(widthM))
  const [draftH, setDraftH] = useState(() => String(heightM))
  const [draftD, setDraftD] = useState(() => String(depthM))

  useEffect(() => {
    setDraftW(String(widthM))
    setDraftH(String(heightM))
    setDraftD(String(depthM))
    // Reset drafts unconditionally only when switching selected node
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeId])

  useEffect(() => {
    setDraftW((prev) => (prev.trim() !== '' && Number(prev) === widthM ? prev : String(widthM)))
  }, [widthM])

  useEffect(() => {
    setDraftH((prev) => (prev.trim() !== '' && Number(prev) === heightM ? prev : String(heightM)))
  }, [heightM])

  useEffect(() => {
    setDraftD((prev) => (prev.trim() !== '' && Number(prev) === depthM ? prev : String(depthM)))
  }, [depthM])

  if (!isMitItem || !raw) return null

  const patch = (updates: Record<string, unknown>) => {
    updateNodes([{ id: nodeId as AnyNode['id'], data: updates as Partial<AnyNode> }])
  }

  const inputStyle = {
    padding: 4,
    borderRadius: 4,
    border: '1px solid #3f3f46',
    background: 'transparent',
    color: 'inherit',
  } as const

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '6px 10px 10px', fontSize: 12 }}>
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
              widthM: Math.min(20, Math.max(0.04, next.dimensions[0])),
              heightM: Math.min(20, Math.max(0.01, next.dimensions[1])),
              depthM: Math.min(20, Math.max(0.02, next.dimensions[2])),
            })
          }}
          style={inputStyle}
        >
          {!spec && <option value={slug}>{slug} (custom)</option>}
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
            value={draftW}
            onChange={(e) => {
              const str = e.target.value
              setDraftW(str)
              if (str.trim() === '') return
              const v = Number(str)
              if (Number.isFinite(v) && v >= 0.04 && v <= 20) patch({ widthM: v })
            }}
            onBlur={() => setDraftW(String(widthM))}
            style={inputStyle}
          />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span>H (m)</span>
          <input
            type="number"
            step={0.05}
            min={0.01}
            max={20}
            value={draftH}
            onChange={(e) => {
              const str = e.target.value
              setDraftH(str)
              if (str.trim() === '') return
              const v = Number(str)
              if (Number.isFinite(v) && v >= 0.01 && v <= 20) patch({ heightM: v })
            }}
            onBlur={() => setDraftH(String(heightM))}
            style={inputStyle}
          />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span>D (m)</span>
          <input
            type="number"
            step={0.05}
            min={0.02}
            max={20}
            value={draftD}
            onChange={(e) => {
              const str = e.target.value
              setDraftD(str)
              if (str.trim() === '') return
              const v = Number(str)
              if (Number.isFinite(v) && v >= 0.02 && v <= 20) patch({ depthM: v })
            }}
            onBlur={() => setDraftD(String(depthM))}
            style={inputStyle}
          />
        </label>
      </div>

      <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span>Accent Finish</span>
        <input
          type="color"
          value={accentColor}
          onChange={(e) => {
            if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) {
              patch({ accentColor: e.target.value })
            }
          }}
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
