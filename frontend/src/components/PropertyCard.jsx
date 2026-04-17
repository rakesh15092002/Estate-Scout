import React, { useState } from 'react'

const STATUS_CONFIG = {
  available: { label: 'Available', color: '#22C97B', bg: 'rgba(34,201,123,0.1)' },
  pending: { label: 'Pending', color: '#C9A84C', bg: 'rgba(201,168,76,0.1)' },
  taken: { label: 'Taken', color: '#E85454', bg: 'rgba(232,84,84,0.1)' },
}

const SOURCE_ICONS = {
  zillow: '🏠',
  'apartments.com': '🏢',
  trulia: '🔑',
  default: '📍',
}

function AmenityBadge({ label }) {
  return (
    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#1A2340] border border-[rgba(201,168,76,0.15)] text-[#9AA0B0]">
      {label}
    </span>
  )
}

export default function PropertyCard({ property, onSelect }) {
  const [imgError, setImgError] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const status = STATUS_CONFIG[property.status] || STATUS_CONFIG.available
  const sourceIcon = SOURCE_ICONS[property.source] || SOURCE_ICONS.default

  return (
    <div
      className="group relative rounded-xl overflow-hidden transition-all duration-300 cursor-pointer hover:-translate-y-0.5"
      style={{
        background: 'linear-gradient(145deg, #1A2340, #111827)',
        border: '1px solid rgba(201,168,76,0.12)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.border = '1px solid rgba(201,168,76,0.35)'
        e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.4), 0 0 16px rgba(201,168,76,0.08)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.border = '1px solid rgba(201,168,76,0.12)'
        e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.3)'
      }}
      onClick={() => onSelect?.(property)}
    >
      {/* Screenshot / Image */}
      <div className="relative h-40 overflow-hidden bg-[#0A0E1A]">
        {!imgError && property.screenshot ? (
          <img
            src={property.screenshot}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1A2340] to-[#0A0E1A]">
            <div className="w-12 h-12 rounded-full bg-[#2A3452] flex items-center justify-center">
              <svg className="w-6 h-6 text-[#4A5568]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <polyline strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <p className="text-[10px] text-[#4A5568] font-mono">Agent screenshot pending</p>
          </div>
        )}

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-transparent to-transparent opacity-80" />

        {/* Status badge */}
        <div
          className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium"
          style={{ background: status.bg, color: status.color, border: `1px solid ${status.color}33` }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: status.color }} />
          {status.label}
        </div>

        {/* Pet friendly */}
        {property.petFriendly && (
          <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[rgba(0,0,0,0.6)] backdrop-blur-sm flex items-center justify-center text-sm border border-[rgba(201,168,76,0.2)]">
            🐾
          </div>
        )}

        {/* Price overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <div>
            <p className="text-[10px] text-[#9AA0B0] mb-0.5">Monthly Rent</p>
            <p className="text-xl font-bold" style={{ fontFamily: 'Cormorant Garamond', color: '#C9A84C' }}>
              ${property.price.toLocaleString()}
              <span className="text-xs text-[#9AA0B0] font-normal ml-1">/mo</span>
            </p>
          </div>
          <div className="text-xs px-2 py-0.5 rounded bg-[rgba(0,0,0,0.5)] text-[#9AA0B0]">
            {sourceIcon} {property.source}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3
          className="text-base font-medium text-[#F0EDE6] leading-tight mb-1"
          style={{ fontFamily: 'Cormorant Garamond' }}
        >
          {property.title}
        </h3>
        <p className="text-[11px] text-[#9AA0B0] flex items-center gap-1 mb-3">
          <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          </svg>
          {property.address}
        </p>

        {/* Stats row */}
        <div className="flex items-center gap-4 mb-3 pb-3 border-b border-[rgba(201,168,76,0.08)]">
          <div className="flex items-center gap-1.5 text-[11px] text-[#9AA0B0]">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span>{property.bedrooms === 0 ? 'Studio' : `${property.bedrooms} BD`}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#9AA0B0]">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
            </svg>
            <span>{property.bathrooms} BA</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#9AA0B0]">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{property.sqft.toLocaleString()} sqft</span>
          </div>
        </div>

        {/* Amenities */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {property.amenities.slice(0, 3).map((a) => (
            <AmenityBadge key={a} label={a} />
          ))}
          {property.amenities.length > 3 && (
            <span className="text-[10px] px-2 py-0.5 text-[#C9A84C]">
              +{property.amenities.length - 3} more
            </span>
          )}
        </div>

        {/* Agent notes */}
        {property.agentNotes && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-[rgba(201,168,76,0.05)] border border-[rgba(201,168,76,0.1)]">
            <p className="text-[10px] text-[#C9A84C] font-mono mb-0.5">AGENT NOTE</p>
            <p className="text-[11px] text-[#9AA0B0]">{property.agentNotes}</p>
          </div>
        )}

        {/* Folder path */}
        <div className="flex items-center gap-1.5 text-[10px] text-[#4A5568] font-mono">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <span className="truncate">{property.leaseFolder}</span>
        </div>
      </div>
    </div>
  )
}