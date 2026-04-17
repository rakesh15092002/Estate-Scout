import React, { useState, useEffect } from 'react'
import PropertyCard from './PropertyCard'
import { getProperties } from '../services/api'
import { dummyProperties } from '../data/dummyData'

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Studio', value: 'studio' },
  { label: '1 Bedroom', value: '1bd' },
  { label: '2+ Bedroom', value: '2bd' },
  { label: 'Pet Friendly', value: 'pet' },
]

const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price ↑', value: 'price_asc' },
  { label: 'Price ↓', value: 'price_desc' },
]

// Property detail modal
function PropertyModal({ property, onClose }) {
  if (!property) return null
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(10,14,26,0.85)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl overflow-hidden"
        style={{
          background: 'linear-gradient(145deg, #1A2340, #111827)',
          border: '1px solid rgba(201,168,76,0.25)',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6), 0 0 40px rgba(201,168,76,0.08)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header image */}
        <div className="relative h-48 bg-[#0A0E1A]">
          <div className="absolute inset-0 bg-gradient-to-br from-[#1A2340] to-[#0A0E1A] flex items-center justify-center">
            <svg className="w-16 h-16 text-[#2A3452]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.8} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#111827] to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[rgba(0,0,0,0.5)] flex items-center justify-center hover:bg-[rgba(201,168,76,0.2)] transition-colors"
          >
            <svg className="w-4 h-4 text-[#9AA0B0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="absolute bottom-4 left-4">
            <p className="text-2xl font-bold" style={{ fontFamily: 'Cormorant Garamond', color: '#C9A84C' }}>
              ${property.price.toLocaleString()}<span className="text-sm text-[#9AA0B0] font-normal">/mo</span>
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div>
            <h2 className="text-xl text-[#F0EDE6]" style={{ fontFamily: 'Cormorant Garamond' }}>{property.title}</h2>
            <p className="text-xs text-[#9AA0B0] mt-1">{property.address}</p>
          </div>
          <p className="text-sm text-[#9AA0B0] leading-relaxed">{property.description}</p>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Bedrooms', value: property.bedrooms === 0 ? 'Studio' : property.bedrooms },
              { label: 'Bathrooms', value: property.bathrooms },
              { label: 'Area', value: `${property.sqft} sqft` },
            ].map((stat) => (
              <div key={stat.label} className="p-3 rounded-lg bg-[#0A0E1A] border border-[rgba(201,168,76,0.08)] text-center">
                <p className="text-xs text-[#C9A84C] font-bold">{stat.value}</p>
                <p className="text-[10px] text-[#4A5568] mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>

          <div>
            <p className="text-[10px] text-[#4A5568] font-mono mb-2 tracking-widest uppercase">Amenities</p>
            <div className="flex flex-wrap gap-1.5">
              {property.amenities.map((a) => (
                <span key={a} className="text-[11px] px-2.5 py-1 rounded-full bg-[#1A2340] border border-[rgba(201,168,76,0.15)] text-[#9AA0B0]">{a}</span>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button className="flex-1 py-2.5 rounded-lg text-sm font-medium text-[#0A0E1A] transition-all hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #C9A84C, #8A6E2F)' }}>
              Schedule Tour
            </button>
            <button className="flex-1 py-2.5 rounded-lg text-sm border border-[rgba(201,168,76,0.3)] text-[#C9A84C] hover:bg-[rgba(201,168,76,0.08)] transition-all">
              View Lease Draft
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function PropertyGrid({ refreshTrigger }) {
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState(null)

  async function fetchProperties() {
    setLoading(true)
    setError(null)
    try {
      const data = await getProperties()
      setProperties(data?.properties || data || [])
    } catch {
      // Fall back to dummy data
      setProperties(dummyProperties)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProperties()
  }, [refreshTrigger])

  // Filter
  const filtered = properties.filter((p) => {
    if (filter === 'all') return true
    if (filter === 'studio') return p.bedrooms === 0
    if (filter === '1bd') return p.bedrooms === 1
    if (filter === '2bd') return p.bedrooms >= 2
    if (filter === 'pet') return p.petFriendly
    return true
  })

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'price_asc') return a.price - b.price
    if (sort === 'price_desc') return b.price - a.price
    return new Date(b.addedAt) - new Date(a.addedAt)
  })

  return (
    <>
      {selected && <PropertyModal property={selected} onClose={() => setSelected(null)} />}

      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[rgba(201,168,76,0.1)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-[#F0EDE6]" style={{ fontFamily: 'Cormorant Garamond', fontSize: '18px' }}>
              Properties
            </h2>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[rgba(201,168,76,0.1)] text-[#C9A84C] font-mono">
              {sorted.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {/* Sort */}
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="text-[11px] bg-[#1A2340] border border-[rgba(201,168,76,0.15)] text-[#9AA0B0] rounded-lg px-3 py-1.5 pr-6 cursor-pointer hover:border-[rgba(201,168,76,0.3)] transition-colors"
              >
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            {/* Refresh */}
            <button
              onClick={fetchProperties}
              disabled={loading}
              className="w-7 h-7 rounded-lg bg-[#1A2340] border border-[rgba(201,168,76,0.15)] flex items-center justify-center hover:border-[rgba(201,168,76,0.3)] transition-colors disabled:opacity-40"
            >
              <svg className={`w-3.5 h-3.5 text-[#9AA0B0] ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="px-5 py-3 flex gap-2 overflow-x-auto no-scrollbar border-b border-[rgba(201,168,76,0.08)]">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`flex-shrink-0 text-[11px] px-3 py-1.5 rounded-full transition-all duration-200 font-medium ${
                filter === f.value
                  ? 'text-[#0A0E1A]'
                  : 'bg-transparent border border-[rgba(201,168,76,0.15)] text-[#9AA0B0] hover:border-[rgba(201,168,76,0.3)] hover:text-[#C9A84C]'
              }`}
              style={filter === f.value ? { background: 'linear-gradient(135deg, #C9A84C, #8A6E2F)' } : {}}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-4 min-h-0 no-scrollbar">
          {loading ? (
            <div className="grid grid-cols-1 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 rounded-xl shimmer bg-[#1A2340]" />
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-3">
              <div className="w-12 h-12 rounded-full bg-[#1A2340] flex items-center justify-center">
                <svg className="w-6 h-6 text-[#4A5568]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <p className="text-sm text-[#4A5568]">No properties found</p>
              <p className="text-xs text-[#2A3452]">Ask the agent to find listings</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 stagger">
              {sorted.map((p) => (
                <PropertyCard key={p.id || p._id} property={p} onSelect={setSelected} />
              ))}
            </div>
          )}
        </div>

        {/* Footer stats */}
        <div className="px-5 py-3 border-t border-[rgba(201,168,76,0.08)] flex items-center justify-between">
          <p className="text-[10px] text-[#4A5568] font-mono">
            MongoDB · listings collection
          </p>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22C97B]" />
            <p className="text-[10px] text-[#4A5568]">Live sync</p>
          </div>
        </div>
      </div>
    </>
  )
}