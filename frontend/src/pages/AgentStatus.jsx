import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import AgentProgress from '../components/AgentProgress'
import { getAgentStatus } from '../services/api'

const SESSION_ID = 'default_user'
const POLL_MS = 500

function StatusBadge({ running, agentError, apiOffline }) {
  if (apiOffline) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(234,179,8,0.35)] bg-[rgba(234,179,8,0.08)] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#EAB308]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308]" />
        API offline
      </span>
    )
  }
  if (agentError) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(232,84,84,0.35)] bg-[rgba(232,84,84,0.1)] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#E85454]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#E85454]" />
        Agent error
      </span>
    )
  }
  if (running) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(201,168,76,0.35)] bg-[rgba(201,168,76,0.1)] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#C9A84C]">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C9A84C]" />
        Running
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(74,85,104,0.4)] bg-[rgba(26,35,64,0.5)] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#9AA0B0]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#4A5568]" />
      Idle
    </span>
  )
}

export default function AgentStatus() {
  const [status, setStatus] = useState(null)
  const [fetchError, setFetchError] = useState(null)
  const [lastOkAt, setLastOkAt] = useState(null)
  const stopped = useRef(false)

  useEffect(() => {
    stopped.current = false

    async function tick() {
      try {
        const s = await getAgentStatus(SESSION_ID)
        if (stopped.current) return
        setStatus(s)
        setFetchError(null)
        setLastOkAt(Date.now())
      } catch (err) {
        if (stopped.current) return
        setFetchError(err?.message || 'Could not reach the API.')
      }
    }

    void tick()
    const id = window.setInterval(() => void tick(), POLL_MS)
    return () => {
      stopped.current = true
      window.clearInterval(id)
    }
  }, [])

  const running = Boolean(status?.running)
  const steps = Array.isArray(status?.steps) ? status.steps : []
  const apiError = status?.error || null

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#0A0E1A]">
      <div className="shrink-0 border-b border-[rgba(201,168,76,0.1)] px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1
              className="text-xl text-[#F0EDE6] sm:text-2xl"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Agent status
            </h1>
            <p className="mt-1 max-w-xl text-xs text-[#9AA0B0]">
              Live view for session <span className="font-mono text-[#C9A84C]">{SESSION_ID}</span>. Polls{' '}
              <span className="font-mono text-[#6B7280]">GET /api/agent/status/…</span> every {POLL_MS} ms.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge running={running} agentError={Boolean(apiError)} apiOffline={Boolean(fetchError)} />
            <Link
              to="/"
              className="rounded-lg border border-[rgba(201,168,76,0.2)] px-3 py-2 text-xs font-medium text-[#C9A84C] transition-colors hover:bg-[rgba(201,168,76,0.08)]"
            >
              Open chat
            </Link>
          </div>
        </div>
      </div>

      {fetchError && (
        <div className="shrink-0 border-b border-[rgba(232,84,84,0.2)] bg-[rgba(232,84,84,0.08)] px-4 py-2 text-xs text-[#F0EDE6] sm:px-6">
          <span className="font-mono text-[#E85454]">API</span> — {fetchError} (is the backend running on port 8000?)
        </div>
      )}

      <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col gap-4 p-4 sm:p-6 lg:flex-row">
        <section className="flex min-h-[420px] min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-[rgba(201,168,76,0.12)] bg-[rgba(17,24,39,0.75)] lg:min-h-0">
          <AgentProgress steps={steps} running={running} />
        </section>

        <aside className="flex w-full shrink-0 flex-col gap-3 lg:w-80">
          <div className="rounded-xl border border-[rgba(201,168,76,0.12)] bg-[rgba(17,24,39,0.75)] p-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#4A5568]">Session</p>
            <p className="mt-1 font-mono text-sm text-[#F0EDE6]">{SESSION_ID}</p>
          </div>
          <div className="rounded-xl border border-[rgba(201,168,76,0.12)] bg-[rgba(17,24,39,0.75)] p-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#4A5568]">Current node</p>
            <p className="mt-1 font-mono text-sm text-[#C9A84C]">{status?.current_node ?? '—'}</p>
          </div>
          {apiError && (
            <div className="rounded-xl border border-[rgba(232,84,84,0.25)] bg-[rgba(232,84,84,0.06)] p-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#E85454]">Agent error</p>
              <p className="mt-1 text-xs leading-relaxed text-[#F0EDE6]">{apiError}</p>
            </div>
          )}
          <div className="rounded-xl border border-[rgba(201,168,76,0.12)] bg-[rgba(17,24,39,0.75)] p-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#4A5568]">Last snapshot</p>
            <p className="mt-1 font-mono text-xs text-[#9AA0B0]">
              {lastOkAt ? new Date(lastOkAt).toLocaleTimeString() : '—'}
            </p>
            <p className="mt-2 font-mono text-[10px] text-[#4A5568]">
              {steps.length} step{steps.length === 1 ? '' : 's'} in store
            </p>
          </div>
          <details className="group rounded-xl border border-[rgba(201,168,76,0.12)] bg-[rgba(17,24,39,0.75)]">
            <summary className="cursor-pointer list-none px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-[#9AA0B0] marker:content-none [&::-webkit-details-marker]:hidden">
              Raw JSON <span className="text-[#4A5568]">(click to expand)</span>
            </summary>
            <pre className="max-h-48 overflow-auto border-t border-[rgba(201,168,76,0.08)] p-3 text-[10px] leading-relaxed text-[#9AA0B0]">
              {status ? JSON.stringify(status, null, 2) : fetchError ? `{ "error": "${fetchError}" }` : '…'}
            </pre>
          </details>
        </aside>
      </div>
    </div>
  )
}
