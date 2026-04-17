import React, { useState, useEffect, useRef } from 'react'
import ChatWindow from '../components/ChatWindow'
import AgentProgress from '../components/AgentProgress'
import PropertyGrid from '../components/PropertyGrid'
import MapSimulator from '../components/MapSimulator'
import { getAgentStatus } from '../services/api'

const TERMINAL_STEP = new Set(['done', 'complete', 'skipped', 'error'])

function stepsSettled(steps) {
  if (!steps?.length) return false
  return steps.every((s) => TERMINAL_STEP.has(s.status))
}

function newClientSessionId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

const TABS = [
  { id: 'properties', label: 'Listings', icon: (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
  )},
  { id: 'map', label: 'Map View', icon: (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
    </svg>
  )},
  { id: 'agent', label: 'Agent Log', icon: (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" />
    </svg>
  )},
]

export default function Home() {
  const [agentSteps, setAgentSteps] = useState([])
  const [agentRunning, setAgentRunning] = useState(false)
  const [sessionId, setSessionId] = useState(newClientSessionId)
  const [activeTab, setActiveTab] = useState('properties')
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const prevPollRunning = useRef(false)

  function handleAgentUpdate(steps) {
    setAgentSteps(steps || [])
    const settled = stepsSettled(steps)
    setAgentRunning(!settled)
    if (settled && steps?.length) {
      setRefreshTrigger((n) => n + 1)
    }
  }

  useEffect(() => {
    if (!sessionId) return undefined
    let cancelled = false

    async function poll() {
      try {
        const s = await getAgentStatus(sessionId)
        if (cancelled) return
        setAgentRunning(!!s.running)
        if (s.steps?.length) setAgentSteps(s.steps)
        if (prevPollRunning.current && !s.running && stepsSettled(s.steps)) {
          setRefreshTrigger((n) => n + 1)
        }
        prevPollRunning.current = !!s.running
      } catch {
        /* offline — keep local state */
      }
    }

    poll()
    const id = setInterval(poll, 450)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [sessionId])

  function handleSendMessage() {
    setAgentRunning(true)
    setAgentSteps([])
    // Switch to agent tab on mobile to show progress
  }

  return (
    <div className="relative z-10 flex flex-col h-screen overflow-hidden">
      {/* Top nav bar */}
      <header className="flex-shrink-0 flex items-center justify-between px-6 py-3 border-b border-[rgba(201,168,76,0.1)]"
        style={{ background: 'rgba(10,14,26,0.8)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center gap-3">
          {/* Logo */}
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #C9A84C, #8A6E2F)', boxShadow: '0 0 16px rgba(201,168,76,0.3)' }}>
            <svg className="w-4 h-4 text-[#0A0E1A]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
            </svg>
          </div>
          <div>
            <h1 className="leading-none" style={{ fontFamily: 'Cormorant Garamond', fontSize: '20px', color: '#F0EDE6' }}>
              Estate<span style={{ color: '#C9A84C' }}>Scout</span>
            </h1>
            <p className="text-[9px] text-[#4A5568] font-mono tracking-widest uppercase leading-none mt-0.5">
              Autonomous Property Agent
            </p>
          </div>
        </div>

        {/* Status indicators */}
        <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22C97B]" />
            <span className="text-[10px] text-[#9AA0B0] font-mono">MongoDB</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${agentRunning ? 'bg-[#C9A84C] node-pulse' : 'bg-[#4A5568]'}`} />
            <span className="text-[10px] text-[#9AA0B0] font-mono">LangGraph</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#60A5FA]" />
            <span className="text-[10px] text-[#9AA0B0] font-mono">FastAPI</span>
          </div>
          {sessionId && (
            <div className="px-2 py-0.5 rounded bg-[#1A2340] border border-[rgba(201,168,76,0.1)]">
              <span className="text-[9px] text-[#4A5568] font-mono">sid: {sessionId.slice(0, 8)}…</span>
            </div>
          )}
        </div>
      </header>

      {/* Main layout — 3 columns on desktop */}
      <div className="flex-1 overflow-hidden flex">

        {/* ── LEFT: Chat Panel ─────────────────────────────── */}
        <div
          className="flex-shrink-0 hidden lg:flex flex-col border-r border-[rgba(201,168,76,0.1)]"
          style={{ width: '340px', background: 'rgba(17,24,39,0.7)' }}
        >
          <ChatWindow
            onAgentUpdate={handleAgentUpdate}
            sessionId={sessionId}
            setSessionId={setSessionId}
          />
        </div>

        {/* ── CENTER: Main Content ──────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Tab bar (desktop only for center area) */}
          <div className="flex-shrink-0 flex items-center gap-1 px-4 py-2 border-b border-[rgba(201,168,76,0.08)]"
            style={{ background: 'rgba(10,14,26,0.5)' }}>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all ${
                  activeTab === tab.id
                    ? 'text-[#C9A84C] bg-[rgba(201,168,76,0.1)]'
                    : 'text-[#4A5568] hover:text-[#9AA0B0] hover:bg-[rgba(255,255,255,0.03)]'
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.id === 'agent' && agentRunning && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C] node-pulse" />
                )}
              </button>
            ))}
          </div>

          {/* Content area */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'properties' && (
              <div style={{ height: '100%' }}>
                <PropertyGrid refreshTrigger={refreshTrigger} />
              </div>
            )}
            {activeTab === 'map' && (
              <div className="h-full overflow-y-auto p-4"
                style={{ background: 'rgba(10,14,26,0.3)' }}>
                <MapSimulator />
              </div>
            )}
            {activeTab === 'agent' && (
              <div className="h-full" style={{ background: 'rgba(10,14,26,0.3)' }}>
                <AgentProgress steps={agentSteps} running={agentRunning} />
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT: Agent Progress ─────────────────────────── */}
        <div
          className="flex-shrink-0 hidden xl:flex flex-col border-l border-[rgba(201,168,76,0.1)]"
          style={{ width: '300px', background: 'rgba(17,24,39,0.7)' }}
        >
          <AgentProgress steps={agentSteps} running={agentRunning} />
        </div>
      </div>

      {/* ── MOBILE: Bottom bar with chat + tabs ─────────────── */}
      <div className="lg:hidden flex-shrink-0 border-t border-[rgba(201,168,76,0.1)]"
        style={{ background: 'rgba(10,14,26,0.95)', backdropFilter: 'blur(12px)' }}>
        {/* Mobile tab bar */}
        <div className="flex border-b border-[rgba(201,168,76,0.08)]">
          {[...TABS, { id: 'chat', label: 'Chat', icon: (
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          )}].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-[10px] transition-all ${
                activeTab === tab.id ? 'text-[#C9A84C]' : 'text-[#4A5568]'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Mobile chat panel */}
        {activeTab === 'chat' && (
          <div style={{ height: '50vh' }}>
            <ChatWindow
              onAgentUpdate={handleAgentUpdate}
              sessionId={sessionId}
              setSessionId={setSessionId}
            />
          </div>
        )}
      </div>
    </div>
  )
}