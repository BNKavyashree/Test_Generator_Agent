import React from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="space-y-8">
      <Header
        title="Test cases and Test script Generation Agent"
        subtitle="From a single prompt to runnable Playwright tests."
        description="Enter your application URL and a short scenario. We will generate structured test cases, synthesize a Playwright test script, run it, and surface live logs plus one-time downloads of the outputs."
      />

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => navigate('/new')}
          className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-6 py-3 text-sm font-medium text-slate-950 hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2 focus:ring-offset-slate-100 transition"
        >
          Create test
        </button>
      </div>

      <div className="space-y-2">
        <p className="text-center text-xs text-slate-500">
          We do not keep a test catalog. Once you download the generated files, they are considered done for that run.
        </p>
        <p className="text-center text-[11px] text-slate-400">
          Powered by crewAI and Playwright MCP
        </p>
      </div>
    </div>
  )
}
