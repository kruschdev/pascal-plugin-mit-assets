'use client'

export default function MitAssetsChatCard({
  toolName,
  result,
}: {
  toolName?: string
  result?: Record<string, unknown>
}) {
  return (
    <div style={{ padding: 10, borderRadius: 6, border: '1px solid #27272a', fontSize: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <strong>{toolName ?? 'MIT Assets'}</strong>
        <span style={{ color: '#22c55e', fontWeight: 600 }}>MIT</span>
      </div>
      <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 11, opacity: 0.85 }}>
        {JSON.stringify(result ?? {}, null, 2)}
      </pre>
    </div>
  )
}
