import React, { useState } from 'react'

type Props = {
  onSubmit: (x: { application_url: string, test_name: string, test_description: string }) => void
  isRunning: boolean
  submitLabel?: string
  helperText?: string
}

export default function Form({
  onSubmit,
  isRunning,
  submitLabel = 'Run Test',
  helperText = "We immediately start a one-off run; results are only available through the downloads you trigger."
}: Props) {
  const [application_url, setUrl] = useState('')
  const [test_name, setName] = useState('')
  const [test_description, setDesc] = useState('')

  return (
    <div className="rounded-2xl bg-white text-slate-900 shadow-xl border border-slate-200">
      <div className="px-6 pt-6 pb-4 border-b border-slate-100">
        <h2 className="text-lg font-semibold">Create a new test run</h2>
        <p className="mt-1 text-xs text-slate-500">
          Provide the minimum details Agent needs. We&apos;ll generate test cases first, then let you choose which ones to automate.
        </p>
      </div>
      <div className="px-6 pb-6 pt-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="text-xs font-medium text-slate-700">
          Application URL
          <input
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400"
            placeholder="https://your-app.example.com"
            value={application_url} onChange={e=>setUrl(e.target.value)}
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Test name
          <input
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400"
            placeholder="Login flow smoke test"
            value={test_name} onChange={e=>setName(e.target.value)}
          />
        </label>
        <label className="md:col-span-2 text-xs font-medium text-slate-700">
          Test description
          <textarea
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 min-h-[100px]"
            placeholder="Describe the main scenario and what success looks like…"
            value={test_description} onChange={e=>setDesc(e.target.value)}
          />
          <p className="mt-2 text-[11px] font-normal text-slate-500">
            Note: If your test case requires login, please provide your username and password in the test description.
          </p>
        </label>
      </div>
      <div className="mt-4 flex gap-3">
        <button
          onClick={()=>onSubmit({ application_url,  test_name:test_name.trim(), test_description: test_description.trim() })}
          disabled={isRunning || !application_url || !test_name || !test_description}
          className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-medium text-slate-950 shadow-md shadow-emerald-500/30 disabled:opacity-60 hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2 focus:ring-offset-slate-950 transition"
        >
          {isRunning ? 'Working…' : submitLabel}
        </button>
        <p className="text-xs text-slate-500 mt-2">
          {helperText}
        </p>
      </div>
      </div>
    </div>
  )
}