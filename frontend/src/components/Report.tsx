import React from 'react'

type Props = {
  md: string
}

export default function Report({ md }: Readonly<Props>) {
  if (!md) return null

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-medium text-slate-900">AI run report</h2>
        <a
          href="/api/report?download=1"
          download="ai-run-report.md"
          className="inline-flex items-center gap-1 rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800 hover:bg-emerald-100 transition"
        >
          Download report
        </a>
      </div>
      <pre className="max-h-[60vh] overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-800 font-mono">
        {md}
      </pre>
    </section>
  )
}