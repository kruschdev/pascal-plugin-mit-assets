'use client'

import { useScene } from '@pascal-app/editor'
import { useMemo } from 'react'
import { auditSceneMitProvenance } from '../audit'

export default function MitAssetsScheduleView() {
  const nodes = useScene((s) => s.nodes)
  const audit = useMemo(
    () => auditSceneMitProvenance(nodes as unknown as Record<string, unknown>),
    [nodes],
  )

  return (
    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16, fontSize: 13 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18 }}>MIT Asset Provenance & Commercial Readiness</h2>
          <p style={{ margin: '4px 0 0', opacity: 0.75 }}>
            Clean-room MIT replacement coverage for pascalorg/editor#1327 ({audit.inventory.items} 3D items,{' '}
            {audit.inventory.materials} PBR material packs, {audit.inventory.sfx} SFX cues, 1 procedural HDRI).
          </p>
        </div>
        <span
          style={{
            padding: '6px 12px',
            borderRadius: 6,
            fontWeight: 700,
            background: audit.commercialReady ? '#166534' : '#92400e',
            color: '#fff',
          }}
        >
          {audit.commercialReady
            ? 'COMMERCIAL MIT READY'
            : `${audit.replaceableCount + audit.unmappedCount} NON-MIT ASSETS DETECTED`}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
        <div style={{ padding: 12, borderRadius: 6, border: '1px solid #27272a' }}>
          <div style={{ fontSize: 11, opacity: 0.7 }}>Nodes Scanned</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{audit.totalNodesScanned}</div>
        </div>
        <div style={{ padding: 12, borderRadius: 6, border: '1px solid #27272a' }}>
          <div style={{ fontSize: 11, opacity: 0.7 }}>Clean MIT Nodes</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#22c55e' }}>{audit.mitCleanCount}</div>
        </div>
        <div style={{ padding: 12, borderRadius: 6, border: '1px solid #27272a' }}>
          <div style={{ fontSize: 11, opacity: 0.7 }}>1:1 Replaceable</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#f59e0b' }}>{audit.replaceableCount}</div>
        </div>
        <div style={{ padding: 12, borderRadius: 6, border: '1px solid #27272a' }}>
          <div style={{ fontSize: 11, opacity: 0.7 }}>Unmapped URLs</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#ef4444' }}>{audit.unmappedCount}</div>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid #3f3f46' }}>
              <th style={{ padding: 8 }}>Node ID</th>
              <th style={{ padding: 8 }}>Code</th>
              <th style={{ padding: 8 }}>Matched Slug</th>
              <th style={{ padding: 8 }}>Current URL</th>
              <th style={{ padding: 8 }}>MIT Replacement</th>
            </tr>
          </thead>
          <tbody>
            {audit.findings.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: 16, textAlign: 'center', opacity: 0.7 }}>
                  No external or bundled non-MIT asset URLs found in the current scene.
                </td>
              </tr>
            ) : (
              audit.findings.map((f, idx) => (
                <tr key={`${f.nodeId}-${f.code}-${f.currentUrl}-${idx}`} style={{ borderBottom: '1px solid #27272a' }}>
                  <td style={{ padding: 8 }}>{f.nodeId}</td>
                  <td style={{ padding: 8 }}>{f.code}</td>
                  <td style={{ padding: 8 }}>{f.matchedSlug ?? '—'}</td>
                  <td style={{ padding: 8, wordBreak: 'break-all' }}>{f.currentUrl}</td>
                  <td style={{ padding: 8, wordBreak: 'break-all' }}>
                    {f.mitReplacementUrl ?? (f.code === 'MIT_PROCEDURAL_NODE' ? 'Procedural MIT' : '—')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
