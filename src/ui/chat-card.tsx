'use client'

import type { ChatToolCardProps } from '@pascal-app/editor'
import { MIT_ASSETS_SCHEDULE_VIEW_ID } from '../render'

type MitAssetsChatCardProps = Partial<ChatToolCardProps> & {
  /** Legacy fallback for standalone test callers */
  result?: Record<string, unknown>
}

export default function MitAssetsChatCard({
  toolName,
  output,
  state,
  actions,
  result,
}: MitAssetsChatCardProps) {
  const payload = output?.data ?? result
  const text = output?.text
  const error = output?.error
  const statusLabel =
    state === 'running'
      ? 'Running…'
      : state === 'error' || error
        ? 'Error'
        : state === 'cancelled'
          ? 'Cancelled'
          : 'MIT'
  const statusColor =
    state === 'error' || error ? '#ef4444' : state === 'running' ? '#f59e0b' : '#22c55e'

  return (
    <div style={{ padding: 10, borderRadius: 6, border: '1px solid #27272a', fontSize: 12 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 6,
          gap: 8,
        }}
      >
        <strong>{toolName ?? 'MIT Assets'}</strong>
        <span style={{ color: statusColor, fontWeight: 600, fontSize: 11 }}>{statusLabel}</span>
      </div>

      {error && (
        <div style={{ color: '#ef4444', marginBottom: 6, fontSize: 11 }}>{error}</div>
      )}

      {text && (
        <div style={{ marginBottom: payload ? 6 : 0, opacity: 0.9, whiteSpace: 'pre-wrap' }}>
          {text}
        </div>
      )}

      {payload && (
        <pre
          style={{
            margin: 0,
            whiteSpace: 'pre-wrap',
            fontSize: 11,
            opacity: 0.85,
            maxHeight: 220,
            overflowY: 'auto',
          }}
        >
          {JSON.stringify(payload, null, 2)}
        </pre>
      )}

      {actions && state === 'done' && (
        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
          <button
            type="button"
            onClick={() => actions.openView(MIT_ASSETS_SCHEDULE_VIEW_ID, { beside: true })}
            style={{
              padding: '3px 8px',
              borderRadius: 4,
              border: '1px solid #3f3f46',
              background: 'transparent',
              color: 'inherit',
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            Open Audit &amp; BOM View
          </button>
        </div>
      )}
    </div>
  )
}
