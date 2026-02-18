import React from 'react'
import { Outlet } from 'react-router-dom'

export default function Shell() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-3xl px-4 py-12">
        <main className="space-y-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
