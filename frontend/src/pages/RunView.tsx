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
  const [report, setReport] = useState('')
  const [artifacts, setArtifacts] = useState<string[]>([])
  const [testName, setTestName] = useState<string | null>(null)
  const [testArtifacts, setTestArtifacts] = useState<TestArtifacts | null>(null)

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

      <Console logs={logs} />

      {testArtifacts && (testArtifacts.test_cases_url || testArtifacts.script_url) && (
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
            {testArtifacts.script_url && (
              <a
                href={testArtifacts.script_url}
                download
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800 hover:bg-emerald-100 transition"
              >
                Download Playwright script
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
