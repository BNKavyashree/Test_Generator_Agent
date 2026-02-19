import React, { useEffect, useRef } from 'react'

export default function Console({ logs }: { logs: { line?: string; status?: string }[] }) {
  const endRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [logs])
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 font-mono text-xs text-slate-800 shadow-sm">
      <h2 className="text-slate-900 text-lg font-medium mb-3">Technical logs</h2>
      <div className="max-h-[50vh] overflow-auto space-y-0.5">
        {logs.map((l, i) => (
          <div key={i} className={l.status === 'finished' ? 'text-emerald-300' : ''}>
            {l.line ?? (l.status ? `== ${l.status.toUpperCase()} ==` : '')}
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  )
}
