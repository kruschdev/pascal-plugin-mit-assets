'use client'

import { type AnyNode, runAsSingleSceneHistoryStep } from '@pascal-app/core'
import { useScene } from '@pascal-app/editor'
import { useMemo, useState } from 'react'
import { auditSceneMitProvenance, searchMitItems } from '../audit'
import {
  MIT_ITEM_SPECS,
  MIT_MATERIAL_SPECS,
  MIT_SFX_SPECS,
  type MitItemCategory,
} from '../manifest'
import { MitAssetsItemNode } from '../nodes/mit-item'

const CATEGORIES: readonly (MitItemCategory | 'all')[] = [
  'all',
  'furniture',
  'appliance',
  'kitchen',
  'bathroom',
  'outdoor',
  'architectural',
]

export default function MitAssetsHostPanel() {
  const nodes = useScene((s) => s.nodes)
  const createNodes = useScene((s) => s.createNodes)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<MitItemCategory | 'all'>('all')
  const [tab, setTab] = useState<'items' | 'materials' | 'sfx'>('items')

  const audit = useMemo(
    () => auditSceneMitProvenance(nodes as unknown as Record<string, unknown>),
    [nodes],
  )

  const filteredItems = useMemo(
    () => searchMitItems(query, category === 'all' ? undefined : category, 200),
    [query, category],
  )

  const filteredMaterials = useMemo(() => {
    const q = query.trim().toLowerCase()
    return MIT_MATERIAL_SPECS.filter((m) =>
      !q ? true : `${m.id} ${m.category} ${m.pattern}`.toLowerCase().includes(q),
    )
  }, [query])

  const filteredSfx = useMemo(() => {
    const q = query.trim().toLowerCase()
    return MIT_SFX_SPECS.filter((s) =>
      !q ? true : `${s.id} ${s.file} ${s.group}`.toLowerCase().includes(q),
    )
  }, [query])

  const targetLevelId = useMemo(() => {
    const entry = Object.entries(nodes).find(
      ([, n]) => n && typeof n === 'object' && (n as { type?: string }).type === 'level',
    )
    return entry ? (entry[0] as AnyNode['id']) : null
  }, [nodes])

  const placeItem = (slug: string) => {
    const spec = MIT_ITEM_SPECS.find((s) => s.slug === slug)
    if (!spec || !targetLevelId) return
    const levelId = targetLevelId
    let idx = 1
    while (Object.hasOwn(nodes, `mititm_${idx}`)) idx += 1
    const newNode = MitAssetsItemNode.parse({
      object: 'node',
      id: `mititm_${idx}`,
      type: 'mit-assets:item',
      name: spec.name,
      parentId: levelId,
      visible: true,
      metadata: {},
      slug: spec.slug,
      category: spec.category,
      position: [0, 0, 0],
      rotation: 0,
      widthM: Math.min(20, Math.max(0.04, spec.dimensions[0])),
      heightM: Math.min(20, Math.max(0.01, spec.dimensions[1])),
      depthM: Math.min(20, Math.max(0.02, spec.dimensions[2])),
      accentColor: '#5c7285',
      quantity: 1,
      license: 'MIT',
    }) as unknown as AnyNode

    runAsSingleSceneHistoryStep(useScene, () => {
      createNodes([{ node: newNode, parentId: levelId }])
    })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 10, fontSize: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>MIT Assets Pack (#1327)</strong>
        <span
          style={{
            fontSize: 10,
            padding: '2px 6px',
            borderRadius: 4,
            background: audit.commercialReady ? '#166534' : '#92400e',
            color: '#fff',
          }}
        >
          {audit.commercialReady
            ? '100% MIT Ready'
            : `${audit.replaceableCount + audit.unmappedCount} Non-MIT`}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 4 }}>
        {(['items', 'materials', 'sfx'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            style={{
              flex: 1,
              padding: '4px 6px',
              borderRadius: 4,
              border: '1px solid #3f3f46',
              background: tab === t ? '#2563eb' : 'transparent',
              color: tab === t ? '#fff' : 'inherit',
              cursor: 'pointer',
            }}
          >
            {t === 'items'
              ? `Items (${MIT_ITEM_SPECS.length})`
              : t === 'materials'
                ? `Materials (${MIT_MATERIAL_SPECS.length})`
                : `SFX (${MIT_SFX_SPECS.length})`}
          </button>
        ))}
      </div>

      <input
        type="text"
        aria-label={`Filter ${tab}`}
        placeholder={`Filter ${tab}...`}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{
          padding: 6,
          borderRadius: 4,
          border: '1px solid #3f3f46',
          background: 'transparent',
          color: 'inherit',
        }}
      />

      {tab === 'items' && (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                style={{
                  padding: '2px 6px',
                  fontSize: 10,
                  borderRadius: 4,
                  border: '1px solid #3f3f46',
                  background: category === c ? '#3b82f6' : 'transparent',
                  color: category === c ? '#fff' : 'inherit',
                  cursor: 'pointer',
                }}
              >
                {c}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 420, overflowY: 'auto' }}>
            {filteredItems.length === 0 ? (
              <div style={{ padding: 12, textAlign: 'center', opacity: 0.7 }}>
                No matching MIT items.
              </div>
            ) : (
              filteredItems.map((item) => (
                <div
                  key={item.slug}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '5px 8px',
                    borderRadius: 4,
                    border: '1px solid #27272a',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: 10, opacity: 0.7 }}>
                      {item.slug} · {item.dimensions.map((n) => n.toFixed(2)).join('×')}m
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!targetLevelId}
                    title={targetLevelId ? `Place ${item.name}` : 'Add a level to the scene first'}
                    onClick={() => placeItem(item.slug)}
                    style={{
                      padding: '3px 8px',
                      borderRadius: 4,
                      border: 'none',
                      background: targetLevelId ? '#16a34a' : '#52525b',
                      color: '#fff',
                      cursor: targetLevelId ? 'pointer' : 'not-allowed',
                      opacity: targetLevelId ? 1 : 0.65,
                      fontSize: 11,
                    }}
                  >
                    Place
                  </button>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {tab === 'materials' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 440, overflowY: 'auto' }}>
          {filteredMaterials.length === 0 ? (
            <div style={{ padding: 12, textAlign: 'center', opacity: 0.7 }}>
              No matching MIT materials.
            </div>
          ) : (
            filteredMaterials.map((mat) => (
              <div
                key={mat.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '5px 8px',
                  borderRadius: 4,
                  border: '1px solid #27272a',
                }}
              >
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 3,
                    background: mat.previewColor,
                    border: '1px solid #52525b',
                    flexShrink: 0,
                  }}
                />
                <div>
                  <div style={{ fontWeight: 600 }}>{mat.id}</div>
                  <div style={{ fontSize: 10, opacity: 0.7 }}>
                    {mat.pattern} · {mat.ktx2Files.length} KTX2 / {mat.webpFiles.length} WebP · MIT
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'sfx' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 440, overflowY: 'auto' }}>
          {filteredSfx.length === 0 ? (
            <div style={{ padding: 12, textAlign: 'center', opacity: 0.7 }}>
              No matching MIT SFX cues.
            </div>
          ) : (
            filteredSfx.map((sfx) => (
              <div
                key={sfx.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '4px 8px',
                  borderRadius: 4,
                  border: '1px solid #27272a',
                }}
              >
                <span>{sfx.file}</span>
                <span style={{ opacity: 0.7, fontSize: 10 }}>{sfx.group}{sfx.loop ? ' (loop)' : ''}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
