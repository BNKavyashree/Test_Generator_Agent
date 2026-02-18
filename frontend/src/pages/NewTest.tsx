import React, { useState } from 'react'
import Form from '../components/Form'
import { startRun } from '../lib/api'
import { useNavigate } from 'react-router-dom'

export default function NewTest() {
  const [isRunning, setRunning] = useState(false)
  const navigate = useNavigate()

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
        isRunning={isRunning}
        onSubmit={async (payload) => {
          setRunning(true)
          try {
            const res = await startRun(payload)
            navigate(`/runs/${res.run_id}?test=${encodeURIComponent(payload.test_name)}`)
          } finally {
            setRunning(false)
          }
        }}
      />
    </div>
  )
}
