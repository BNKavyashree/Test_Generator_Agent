import React, { useEffect, useState } from 'react'
import Console from '../components/Console'
import Report from '../components/Report'
import { streamLogs, fetchReport, listArtifacts, getTestArtifacts, TestArtifacts } from '../lib/api'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

type LogMsg = { line?: string; status?: string }

export default function RunView() {
  const { runId } = useParams()
  const { search } = useLocation()
  const navigate = useNavigate()
  const [logs, setLogs] = useState<LogMsg[]>([])
  const [showLogs, setShowLogs] = useState(false)
  const [report, setReport] = useState('')
  const [artifacts, setArtifacts] = useState<string[]>([])
  const [testName, setTestName] = useState<string | null>(null)
  const [testArtifacts, setTestArtifacts] = useState<TestArtifacts | null>(null)

  const isFinished = logs.some((entry) => entry.status === 'finished')

  const latestLogLine = [...logs].reverse().find((entry) => entry.line)?.line || ''

  const progressMessage = (() => {
    if (isFinished) return 'Script generation completed. Download files below.'
    const line = latestLogLine.toLowerCase()
    if (!line) return 'Preparing agents and run context.'
    if (line.includes('explor')) return 'Exploration agent is analyzing the application flow.'
    if (line.includes('test case')) return 'Generating structured test cases from your prompt.'
    if (line.includes('playwright') || line.includes('script')) return 'Generating Playwright script for selected test cases.'
    if (line.includes('report')) return 'Finalizing report and artifacts.'
    return 'Agent is generating the test script for your selected test cases.'
  })()

  useEffect(() => {
    const params = new URLSearchParams(search)
    const t = params.get('test')
    setTestName(t)
  }, [search])

  useEffect(() => {
    if (!runId) return
    const stop = streamLogs(runId, async (msg) => {
      setLogs((prev) => [...prev, msg])
      if (msg.status === 'finished') {
        const [md, arts, perTest] = await Promise.all([
          fetchReport(),
          listArtifacts(),
          testName ? getTestArtifacts(testName) : Promise.resolve(null),
        ])
        setReport(md || '')
        setArtifacts(arts || [])
        if (perTest) setTestArtifacts(perTest)
      }
    })
    return () => stop()
  }, [runId, testName])

  return (
    <>
      <button
        type="button"
        onClick={() => navigate('/')}
        className="text-xs text-slate-500 hover:text-slate-700 underline-offset-2 hover:underline mb-2"
      >
        ← Back to home
      </button>

      <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-medium text-slate-900">Run status</h2>
            <p className="text-sm text-slate-600 mt-1">{progressMessage}</p>
            {!isFinished && (
              <p className="text-xs text-slate-500 mt-1">This may take a while.</p>
            )}
          </div>
          {!isFinished && (
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse mt-2" aria-hidden="true" />
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowLogs((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 transition"
          >
            {showLogs ? 'Hide technical logs' : 'Show technical logs'}
          </button>
          <span className="text-xs text-slate-500">Use technical logs only for troubleshooting.</span>
        </div>

        {showLogs && <Console logs={logs} />}
      </section>

      {testArtifacts && (testArtifacts.test_cases_url || testArtifacts.test_cases_json_url || testArtifacts.script_url || testArtifacts.exploration_url) && (
        <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-medium text-slate-900">Downloads for this run</h2>
            {testName && (
              <span className="text-xs text-slate-500">Test: {testName}</span>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            {testArtifacts.test_cases_url && (
              <a
                href={testArtifacts.test_cases_url}
                download
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 hover:bg-slate-100 transition"
              >
                Download test cases (Markdown)
              </a>
            )}
            {testArtifacts.test_cases_json_url && (
              <a
                href={testArtifacts.test_cases_json_url}
                download
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 hover:bg-slate-100 transition"
              >
                Download test cases (JSON)
              </a>
            )}
            {testArtifacts.script_url && (
              <a
                href={testArtifacts.script_url}
                download
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800 hover:bg-emerald-100 transition"
              >
                Download Playwright script
              </a>
            )}
            {testArtifacts.exploration_url && (
              <a
                href={testArtifacts.exploration_url}
                download
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 hover:bg-slate-100 transition"
              >
                Download exploration data (JSON)
              </a>
            )}
          </div>
        </section>
      )}

      <Report md={report} />

      {!!artifacts.length && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-medium text-slate-900 mb-2">Additional files from this run</h2>
          <ul className="list-disc pl-6 text-slate-800">
            {artifacts.map((f) => (
              <li key={f}>
                <a
                  className="text-emerald-700 hover:text-emerald-600 hover:underline"
                  href={`/outputs/${encodeURIComponent(f)}`}
                  download={f}
                >
                  {f}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
