import React, { useState } from 'react'
import Form from '../components/Form'
import { fetchScenarios, runMany, RunPayload, ScenarioItem } from '../lib/api'
import { useNavigate } from 'react-router-dom'

export default function NewTest() {
  const [isRunning, setRunning] = useState(false)
  const [isGeneratingCases, setGeneratingCases] = useState(false)
  const [isStartingRun, setStartingRun] = useState(false)
  const [error, setError] = useState('')
  const [payload, setPayload] = useState<RunPayload | null>(null)
  const [scenarios, setScenarios] = useState<ScenarioItem[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const navigate = useNavigate()

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const selectedScenarios = scenarios.filter((s) => selectedIds.includes(s.id))

  const toLines = (value: unknown): string[] => {
    if (Array.isArray(value)) {
      return value
        .map((entry) => {
          if (typeof entry === 'string') return entry.trim()
          if (entry == null) return ''
          if (typeof entry === 'object') return JSON.stringify(entry)
          return String(entry).trim()
        })
        .filter(Boolean)
    }
    if (typeof value === 'string') {
      return value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
    }
    if (value == null) return []
    if (typeof value === 'object') return [JSON.stringify(value)]
    const line = String(value).trim()
    return line ? [line] : []
  }

  const Section = ({ label, value }: { label: string; value: unknown }) => {
    const lines = toLines(value)
    if (!lines.length) return null
    return (
      <div className="mt-2">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</div>
        <ul className="mt-1 space-y-1">
          {lines.map((line, lineIdx) => (
            <li key={`${label}-${lineIdx}`} className="text-xs text-slate-700 leading-relaxed break-words">
              {lineIdx + 1}. {line}
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="text-xs text-slate-500 hover:text-slate-700 underline-offset-2 hover:underline"
      >
        ← Back to home
      </button>

      <Form
        isRunning={isRunning || isGeneratingCases || isStartingRun}
        submitLabel="Generate Test Cases"
        helperText="Step 1 of 2: generate test cases from your prompt, then choose which ones should be converted to Playwright tests."
        onSubmit={async (formPayload) => {
          setRunning(true)
          setGeneratingCases(true)
          setError('')
          try {
            const generated = await fetchScenarios(formPayload)
            const normalized = Array.isArray(generated) ? generated : []
            setPayload(formPayload)
            setScenarios(normalized)
            setSelectedIds(normalized.map((s, idx) => (s.id || `tc-${idx + 1}`)))
            if (!normalized.length) {
              setError('No test cases were generated. Refine the test description and try again.')
            }
          } catch (e: any) {
            setError(e?.message || 'Failed to generate test cases.')
          } finally {
            setGeneratingCases(false)
            setRunning(false)
          }
        }}
      />

      {!!error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {!!scenarios.length && payload && (
        <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">Select test cases to automate</h2>
            <span className="text-xs text-slate-500">
              {selectedScenarios.length} selected / {scenarios.length} total
            </span>
          </div>

          <div className="max-h-[360px] overflow-auto space-y-2 pr-1">
            {scenarios.map((s, idx) => {
              const id = s.id || `tc-${idx + 1}`
              const title = s.title?.trim() || `Scenario ${idx + 1}`
              const checked = selectedIds.includes(id)
              return (
                <label
                  key={`${id}-${idx}`}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 hover:bg-slate-100 transition"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSelection(id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 break-words">{title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">ID: {id}</div>
                    <Section label="Preconditions" value={s.preconditions} />
                    <Section label="Steps" value={s.steps} />
                    <Section label="Expected Results" value={s.expected_results} />
                  </div>
                </label>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds(scenarios.map((s, idx) => s.id || `tc-${idx + 1}`))}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
            >
              Select all
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
            >
              Clear all
            </button>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              disabled={isStartingRun || selectedScenarios.length === 0}
              onClick={async () => {
                if (!payload) return
                setStartingRun(true)
                setError('')
                try {
                  const res = await runMany({
                    ...payload,
                    scenarios: selectedScenarios,
                  })
                  navigate(`/runs/${res.run_id}?test=${encodeURIComponent(payload.test_name)}`)
                } catch (e: any) {
                  setError(e?.message || 'Failed to start selected test generation.')
                } finally {
                  setStartingRun(false)
                }
              }}
              className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-medium text-slate-950 shadow-md shadow-emerald-500/30 disabled:opacity-60 hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2 focus:ring-offset-slate-50 transition"
            >
              {isStartingRun ? 'Starting run…' : 'Generate Script for Selected Cases'}
            </button>
            <p className="text-xs text-slate-500">Step 2 of 2: only selected test cases are sent to script generation.</p>
          </div>
        </section>
      )}
    </div>
  )
}
