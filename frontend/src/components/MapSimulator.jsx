import React, { useState, useEffect, useRef } from 'react'
import { notifyMapSearch } from '../services/api'

// Fake street-view scenes
const STREET_SCENES = [
  {
    label: 'South Congress Ave',
    gradient: 'linear-gradient(180deg, #1a3a5c 0%, #2d6a8a 30%, #3d8a6e 60%, #2a5540 80%, #1a3326 100%)',
    buildings: [
      { x: 5, w: 12, h: 55, color: '#3d6b8a' },
      { x: 18, w: 8, h: 42, color: '#4a7a9b' },
      { x: 27, w: 15, h: 68, color: '#2d5a7a' },
      { x: 43, w: 10, h: 38, color: '#5a8da0' },
      { x: 54, w: 13, h: 72, color: '#2a4f6e' },
      { x: 68, w: 9, h: 45, color: '#3a6a85' },
      { x: 78, w: 14, h: 58, color: '#4d7f9a' },
    ],
    trees: [22, 48, 75, 88],
    desc: 'Vibrant SoCo strip — restaurants, boutiques & live music venues nearby',
  },
  {
    label: 'East Riverside Dr',
    gradient: 'linear-gradient(180deg, #1a2a3c 0%, #2a4a6a 25%, #3a5a4a 55%, #2a4030 80%, #1a2a1e 100%)',
    buildings: [
      { x: 2, w: 18, h: 80, color: '#3a5a7a' },
      { x: 21, w: 10, h: 55, color: '#4a6a8a' },
      { x: 32, w: 22, h: 90, color: '#2a4a6a' },
      { x: 55, w: 12, h: 65, color: '#3d6a85' },
      { x: 68, w: 20, h: 78, color: '#4a7080' },
      { x: 89, w: 8, h: 48, color: '#5a7a8a' },
    ],
    trees: [15, 52, 65, 95],
    desc: 'Waterfront district with Lady Bird Lake trail access & modern high-rises',
  },
  {
    label: 'The Domain, Austin',
    gradient: 'linear-gradient(180deg, #0d1a2e 0%, #1a3052 25%, #255080 55%, #1a3344 80%, #0d1a20 100%)',
    buildings: [
      { x: 0, w: 25, h: 100, color: '#2a4a6e' },
      { x: 26, w: 8, h: 50, color: '#4a6a8e' },
      { x: 35, w: 20, h: 88, color: '#1e3e5e' },
      { x: 56, w: 15, h: 75, color: '#3a5a7e' },
      { x: 72, w: 18, h: 95, color: '#2e4e6e' },
      { x: 91, w: 9, h: 62, color: '#4a6080' },
    ],
    trees: [30, 60, 85],
    desc: 'Tech corridor — Apple & Amazon campus within walking distance',
  },
]

function StreetViewScene({ scene, address }) {
  return (
    <div className="relative w-full h-full overflow-hidden rounded-xl" style={{ minHeight: '280px' }}>
      {/* Sky/gradient bg */}
      <div className="absolute inset-0" style={{ background: scene.gradient }} />

      {/* Sun/moon */}
      <div className="absolute top-6 right-12 w-10 h-10 rounded-full opacity-60"
        style={{ background: 'radial-gradient(circle, #fff8d0, #ffe580)', boxShadow: '0 0 30px rgba(255,230,100,0.4)' }} />

      {/* Buildings */}
      <svg className="absolute bottom-0 w-full" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ height: '70%' }}>
        {scene.buildings.map((b, i) => (
          <rect key={i} x={b.x} y={100 - b.h} width={b.w} height={b.h} fill={b.color} opacity="0.9" />
        ))}
        {/* Windows */}
        {scene.buildings.map((b, i) =>
          Array.from({ length: Math.floor(b.h / 12) }, (_, row) =>
            Array.from({ length: Math.floor(b.w / 5) }, (_, col) => (
              <rect
                key={`w_${i}_${row}_${col}`}
                x={b.x + col * 4 + 1}
                y={100 - b.h + row * 10 + 4}
                width={2}
                height={3}
                fill={Math.random() > 0.3 ? '#ffe8a0' : '#1a2a3a'}
                opacity={Math.random() * 0.6 + 0.4}
              />
            ))
          )
        )}
      </svg>

      {/* Trees */}
      {scene.trees.map((x, i) => (
        <div key={i} className="absolute bottom-8"
          style={{ left: `${x}%`, transform: 'translateX(-50%)' }}>
          <div className="w-4 h-8 rounded-full opacity-80"
            style={{ background: 'linear-gradient(180deg, #2d5a3d, #1a3526)' }} />
        </div>
      ))}

      {/* Road */}
      <div className="absolute bottom-0 w-full h-8"
        style={{ background: 'linear-gradient(180deg, #2a3040, #1a2030)' }}>
        <div className="absolute top-1/2 left-0 right-0 h-px border-t border-dashed border-[rgba(255,200,80,0.3)]" />
      </div>

      {/* Street sign */}
      <div className="absolute top-4 left-4 px-3 py-1.5 rounded-lg bg-[rgba(0,0,0,0.7)] border border-[rgba(201,168,76,0.3)] backdrop-blur-sm">
        <p className="text-[11px] text-[#C9A84C] font-mono font-bold">📍 {scene.label}</p>
      </div>

      {/* Address overlay */}
      <div className="absolute bottom-10 left-0 right-0 px-4">
        <div className="px-3 py-2 rounded-lg bg-[rgba(10,14,26,0.8)] backdrop-blur-sm border border-[rgba(201,168,76,0.2)]">
          <p className="text-[10px] text-[#4A5568] mb-0.5 font-mono">Searched Address</p>
          <p className="text-xs text-[#F0EDE6]">{address}</p>
        </div>
      </div>

      {/* Description */}
      <div className="absolute top-4 right-4 max-w-[150px] px-2.5 py-2 rounded-lg bg-[rgba(0,0,0,0.6)] backdrop-blur-sm">
        <p className="text-[10px] text-[#9AA0B0] leading-relaxed">{scene.desc}</p>
      </div>
    </div>
  )
}

export default function MapSimulator({ standalone }) {
  const [address, setAddress] = useState('')
  const [searched, setSearched] = useState('')
  const [scene, setScene] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searchCount, setSearchCount] = useState(0)
  const inputRef = useRef(null)

  // Expose for agent automation (window-level access)
  useEffect(() => {
    window.__mapSimulator = {
      setAddress: (val) => setAddress(val),
      triggerSearch: () => document.getElementById('map-search-btn')?.click(),
    }
    return () => delete window.__mapSimulator
  }, [])

  async function handleSearch() {
    if (!address.trim()) return
    setLoading(true)
    setSearched(address)

    try {
      await notifyMapSearch(address)
    } catch {}

    setTimeout(() => {
      const idx = searchCount % STREET_SCENES.length
      setScene(STREET_SCENES[idx])
      setSearchCount((c) => c + 1)
      setLoading(false)
    }, 1200)
  }

  const containerClass = standalone
    ? 'min-h-screen flex flex-col items-center justify-center p-8'
    : 'flex flex-col h-full'

  return (
    <div className={containerClass}>
      {standalone && (
        <div className="mb-8 text-center">
          <p className="text-[10px] text-[#C9A84C] font-mono tracking-widest mb-2">ESTATE-SCOUT / INSPECTOR NODE</p>
          <h1 className="text-4xl text-[#F0EDE6]" style={{ fontFamily: 'Cormorant Garamond' }}>
            Map Simulator
          </h1>
          <p className="text-sm text-[#9AA0B0] mt-2">This page is navigated by the AI agent for visual verification</p>
        </div>
      )}

      <div className={standalone ? 'w-full max-w-2xl' : 'flex flex-col h-full'}>
        {/* Header (embedded mode) */}
        {!standalone && (
          <div className="px-5 py-4 border-b border-[rgba(201,168,76,0.1)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[#F0EDE6]" style={{ fontFamily: 'Cormorant Garamond', fontSize: '17px' }}>
                  Map Simulator
                </h3>
                <p className="text-[10px] text-[#4A5568] mt-0.5">Agent navigates this page for visual verification</p>
              </div>
              <div className="px-2.5 py-1 rounded-full bg-[rgba(96,165,250,0.1)] border border-[rgba(96,165,250,0.2)]">
                <p className="text-[10px] text-[#60A5FA] font-mono">localhost:3000/map-simulator</p>
              </div>
            </div>
          </div>
        )}

        {/* Search bar — THIS IS WHAT THE AGENT INTERACTS WITH */}
        <div className={standalone ? '' : 'px-4 py-4 border-b border-[rgba(201,168,76,0.08)]'}>
          <div className="flex gap-2">
            <input
              ref={inputRef}
              id="address-input"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Enter property address..."
              className="flex-1 px-4 py-3 rounded-xl bg-[#111827] border border-[rgba(201,168,76,0.2)] text-sm text-[#F0EDE6] placeholder-[#4A5568] focus:border-[rgba(201,168,76,0.5)] transition-colors"
              style={{ outline: 'none' }}
              data-testid="address-input"
            />
            <button
              id="map-search-btn"
              onClick={handleSearch}
              disabled={!address.trim() || loading}
              className="px-5 py-3 rounded-xl text-sm font-medium text-[#0A0E1A] transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #C9A84C, #8A6E2F)', minWidth: '110px' }}
              data-testid="view-street-view"
            >
              {loading ? (
                <span className="flex items-center gap-2 justify-center">
                  <svg className="w-3.5 h-3.5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Loading
                </span>
              ) : 'View Street'}
            </button>
          </div>
          <p className="text-[10px] text-[#2A3452] mt-2 font-mono">
            Selectors: #address-input · #map-search-btn (for Playwright/Selenium)
          </p>
        </div>

        {/* Street view display */}
        <div className={`${standalone ? 'mt-4' : 'flex-1 p-4 overflow-hidden'}`}>
          {!scene && !loading && (
            <div
              className="w-full rounded-xl flex flex-col items-center justify-center gap-3 border border-dashed border-[rgba(201,168,76,0.15)]"
              style={{ minHeight: '280px', background: 'rgba(26,35,64,0.3)' }}
            >
              <div className="w-14 h-14 rounded-full bg-[#1A2340] flex items-center justify-center">
                <svg className="w-7 h-7 text-[#4A5568]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
              </div>
              <p className="text-sm text-[#4A5568]">Street view will appear here</p>
              <p className="text-[11px] text-[#2A3452] text-center max-w-48">
                Enter an address and click "View Street" — or let the agent do it automatically
              </p>
            </div>
          )}

          {loading && (
            <div
              className="w-full rounded-xl flex items-center justify-center shimmer"
              style={{ minHeight: '280px', background: '#1A2340' }}
            >
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-[#C9A84C] border-t-transparent animate-spin" />
                <p className="text-xs text-[#9AA0B0] font-mono">Rendering street view...</p>
              </div>
            </div>
          )}

          {scene && !loading && (
            <div className="pin-drop">
              <StreetViewScene scene={scene} address={searched} />

              {/* Screenshot confirmation banner */}
              <div className="mt-3 px-4 py-3 rounded-xl bg-[rgba(34,201,123,0.08)] border border-[rgba(34,201,123,0.2)] flex items-center gap-3">
                <svg className="w-4 h-4 text-[#22C97B] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <div className="flex-1">
                  <p className="text-xs font-medium text-[#22C97B]">Screenshot captured by agent</p>
                  <p className="text-[10px] text-[#9AA0B0] font-mono mt-0.5">screenshot_property_{searchCount}.png → saved to listing folder</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}