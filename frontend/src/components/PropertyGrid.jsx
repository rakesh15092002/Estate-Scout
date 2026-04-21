import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import PropertyCard from './PropertyCard'
import { getProperties } from '../services/api'

const MODAL_FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=960&h=400&fit=crop',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=960&h=400&fit=crop',
  'https://images.unsplash.com/photo-1494526585095-c41746248156?w=960&h=400&fit=crop',
  'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=960&h=400&fit=crop',
  'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=960&h=400&fit=crop',
  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=960&h=400&fit=crop',
]

/** @param {string} seed */
function modalTitleHash(seed) {
  const s = String(seed || '')
  let h = 0
  for (let i = 0; i < s.length; i += 1) {
    h = (h << 5) - h + s.charCodeAt(i)
    h |= 0
  }
  return Math.abs(h)
}

/** @param {Record<string, unknown> | null | undefined} property */
function listingHeroImageSrc(property) {
  if (!property) return MODAL_FALLBACK_IMAGES[0]
  const raw = String(property.screenshot || property.image || '').trim()
  if (raw && (raw.startsWith('http') || raw.startsWith('/'))) return raw
  const seed = String(property.title || property.address || 'listing')
  const i = modalTitleHash(seed) % MODAL_FALLBACK_IMAGES.length
  return MODAL_FALLBACK_IMAGES[i]
}

/** @param {unknown} price */
function formatListingPrice(price) {
  if (price === null || price === undefined) {
    return { primary: 'Price on request', showMonthlySuffix: false }
  }
  if (typeof price === 'string') {
    const t = price.trim()
    if (t === '') return { primary: 'Price on request', showMonthlySuffix: false }
    if (t.startsWith('$')) return { primary: t, showMonthlySuffix: true }
    const n = Number(t.replace(/,/g, ''))
    if (Number.isFinite(n) && !Number.isNaN(n)) {
      return { primary: `$${n.toLocaleString()}`, showMonthlySuffix: true }
    }
    return { primary: 'Price on request', showMonthlySuffix: false }
  }
  if (typeof price === 'number') {
    if (!Number.isFinite(price) || Number.isNaN(price)) {
      return { primary: 'Price on request', showMonthlySuffix: false }
    }
    return { primary: `$${price.toLocaleString()}`, showMonthlySuffix: true }
  }
  return { primary: 'Price on request', showMonthlySuffix: false }
}

/**
 * Trim/normalize scraped text and limit visual length.
 * @param {unknown} value
 * @param {number} maxLen
 */
function truncateText(value, maxLen) {
  if (typeof value !== 'string') return ''
  const clean = value.replace(/\s+/g, ' ').trim()
  if (!clean) return ''
  if (clean.length <= maxLen) return clean
  return `${clean.slice(0, maxLen)}...`
}

function PropertyModal({ property, onClose }) {
  const closeBtnRef = useRef(null)
  const [heroFailed, setHeroFailed] = useState(false)
  const [heroSrc, setHeroSrc] = useState(() => listingHeroImageSrc(property))

  useEffect(() => {
    setHeroFailed(false)
    setHeroSrc(listingHeroImageSrc(property))
  }, [property])

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    closeBtnRef.current?.focus()
  }, [])

  if (!property) return null

  const sqft = property.sqft ?? '—'
  const amenities = Array.isArray(property.amenities) ? property.amenities : []
  const priceDisplay = formatListingPrice(property.price)
  const modalDescription = truncateText(property.description, 520)
  const petFriendly = Boolean(property.petFriendly)
  const source = typeof property.source === 'string' && property.source.trim() ? property.source.trim() : null
  const typeLabel = typeof property.type === 'string' && property.type.trim() ? property.type.trim() : null

  const bedDisplay = property.bedrooms === 0 ? 'Studio' : property.bedrooms
  const areaDisplay = typeof sqft === 'number' ? `${sqft.toLocaleString()} sqft` : sqft

  return (
    <div
      className="es-modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-[rgba(6,8,14,0.88)] p-0 pb-[max(1rem,env(safe-area-inset-bottom))] pt-8 backdrop-blur-md sm:items-center sm:p-4 sm:pb-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="es-modal-panel flex max-h-[min(92dvh,820px)] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.35rem] border border-[rgba(201,168,76,0.28)] bg-[#0f141f] shadow-[0_-8px_48px_rgba(0,0,0,0.45),0_24px_80px_rgba(0,0,0,0.55)] sm:max-h-[min(88dvh,760px)] sm:rounded-2xl sm:border-[rgba(201,168,76,0.22)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="property-modal-title"
        aria-describedby="property-modal-desc"
      >
        <div className="relative h-[min(42vw,220px)] max-h-60 min-h-[180px] shrink-0 bg-[#0A0E1A] sm:h-56 sm:max-h-none">
          {!heroFailed ? (
            <img
              src={heroSrc}
              alt={property.title ? `${property.title} — photo` : 'Listing photo'}
              className="absolute inset-0 h-full w-full object-cover object-center"
              onError={() => {
                const fallback = MODAL_FALLBACK_IMAGES[0]
                if (heroSrc !== fallback) {
                  setHeroSrc(fallback)
                  return
                }
                setHeroFailed(true)
              }}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#1A2340] to-[#0A0E1A]">
              <svg className="h-14 w-14 text-[#2A3452]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.8} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              </svg>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0f141f] via-[#0f141f]/55 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/35 to-transparent" />

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[rgba(255,255,255,0.12)] bg-[rgba(10,14,26,0.72)] text-[#F0EDE6] shadow-lg backdrop-blur-sm transition-colors hover:border-[rgba(201,168,76,0.45)] hover:bg-[rgba(201,168,76,0.15)] sm:right-4 sm:top-4"
            aria-label="Close listing details"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="absolute bottom-0 left-0 right-0 px-4 pb-4 pt-10 sm:px-5 sm:pb-5">
            <div className="flex flex-wrap items-end gap-2">
              <p className="text-3xl font-semibold leading-none text-[#C9A84C] drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] sm:text-4xl" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                {priceDisplay.primary}
                {priceDisplay.showMonthlySuffix ? (
                  <span className="ml-1 text-base font-normal text-[#E8DCC8]/90 sm:text-lg">/mo</span>
                ) : null}
              </p>
              {petFriendly ? (
                <span className="mb-1 inline-flex items-center gap-1 rounded-full border border-[rgba(201,168,76,0.35)] bg-[rgba(201,168,76,0.12)] px-2.5 py-1 text-[11px] font-medium text-[#F0EDE6] backdrop-blur-sm">
                  <span aria-hidden>🐾</span>
                  Pet friendly
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="no-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:px-6 sm:pb-6">
          <div className="space-y-2 border-b border-[rgba(201,168,76,0.1)] pb-5">
            <h2 id="property-modal-title" className="pr-10 text-2xl leading-snug text-[#F0EDE6] sm:pr-0 sm:text-[1.65rem]" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              {property.title}
            </h2>
            <p className="flex items-start gap-2 text-sm leading-relaxed text-[#9AA0B0]">
              <svg className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A84C]/80" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{property.address}</span>
            </p>
            {(source || typeLabel) && (
              <div className="flex flex-wrap gap-2 pt-1">
                {typeLabel ? (
                  <span className="rounded-md bg-[rgba(201,168,76,0.08)] px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-[#C9A84C]">
                    {typeLabel}
                  </span>
                ) : null}
                {source ? (
                  <span className="rounded-md border border-[rgba(74,85,104,0.45)] px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-[#6B7280]">
                    Source · {source}
                  </span>
                ) : null}
              </div>
            )}
          </div>

          <p id="property-modal-desc" className="text-sm leading-relaxed text-[#B8C0D0]">
            {modalDescription || 'No description available for this listing.'}
          </p>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              {
                label: 'Bedrooms',
                value: bedDisplay,
                icon: (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12h18M3 6h18M6 6v12M18 6v12" />
                ),
              },
              {
                label: 'Bathrooms',
                value: property.bathrooms ?? '—',
                icon: (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 14v3M12 14v3M16 14v3M5 21h14a2 2 0 002-2v-5H3v5a2 2 0 002 2zM7 10V7a5 5 0 0110 0v3" />
                ),
              },
              {
                label: 'Area',
                value: areaDisplay,
                icon: (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8V4h4M16 4h4v4M4 16v4h4M16 20h4v-4" />
                ),
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-[rgba(201,168,76,0.12)] bg-gradient-to-b from-[#161d30] to-[#0f141f] px-2 py-3 text-center shadow-inner sm:px-3 sm:py-4"
              >
                <svg className="mx-auto mb-1.5 h-5 w-5 text-[#C9A84C]/70" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                  {stat.icon}
                </svg>
                <p className="text-sm font-semibold text-[#F0EDE6]">{stat.value}</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-wide text-[#5c6578]">{stat.label}</p>
              </div>
            ))}
          </div>

          {amenities.length > 0 && (
            <div>
              <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#5c6578]">Amenities</p>
              <div className="flex flex-wrap gap-2">
                {amenities.map((a) => (
                  <span
                    key={a}
                    className="rounded-full border border-[rgba(201,168,76,0.18)] bg-[rgba(22,29,48,0.9)] px-3 py-1.5 text-xs text-[#C9C9D4]"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="sticky bottom-0 -mx-4 flex gap-2 border-t border-[rgba(201,168,76,0.12)] bg-[#0f141f]/95 px-4 py-4 backdrop-blur-md sm:-mx-6 sm:px-6">
            <button
              type="button"
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-[#0A0E1A] shadow-[0_4px_20px_rgba(201,168,76,0.25)] transition-transform active:scale-[0.98]"
              style={{ background: 'linear-gradient(135deg, #D4B76A, #C9A84C 40%, #8A6E2F)' }}
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Schedule tour
            </button>
            <button
              type="button"
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-[rgba(201,168,76,0.35)] bg-[rgba(201,168,76,0.06)] py-3 text-sm font-medium text-[#E8DCC8] transition-colors hover:bg-[rgba(201,168,76,0.12)] active:scale-[0.98]"
            >
              <svg className="h-4 w-4 text-[#C9A84C]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Lease draft
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function buildQuery(filters) {
  const q = {}
  if (filters == null) return q
  const { maxPrice, city, petFriendly } = filters
  if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') q.maxPrice = maxPrice
  if (city !== undefined && city !== null && String(city).trim() !== '') q.city = String(city).trim()
  if (petFriendly === true || petFriendly === false) q.petFriendly = petFriendly
  return q
}

/**
 * @param {{ refreshTrigger?: number, filters?: { maxPrice?: number, city?: string, petFriendly?: boolean } | undefined }} props
 */
export default function PropertyGrid({ refreshTrigger = 0, filters = undefined }) {
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const [selected, setSelected] = useState(null)
  const closeModal = useCallback(() => setSelected(null), [])

  const maxPrice = filters?.maxPrice
  const city = filters?.city
  const petFriendly = filters?.petFriendly

  const query = useMemo(() => buildQuery({ maxPrice, city, petFriendly }), [maxPrice, city, petFriendly])

  const fetchProperties = useCallback(async () => {
    setLoading(true)
    setFetchError(false)
    try {
      const data = await getProperties(query)
      const list = data?.properties ?? (Array.isArray(data) ? data : [])
      setProperties(Array.isArray(list) ? list : [])
    } catch {
      setProperties([])
      setFetchError(true)
    } finally {
      setLoading(false)
    }
  }, [query])

  useEffect(() => {
    fetchProperties()
  }, [refreshTrigger, fetchProperties])

  useEffect(() => {
    const onPropertiesUpdated = () => {
      void fetchProperties()
    }
    window.addEventListener('properties-updated', onPropertiesUpdated)
    return () => {
      window.removeEventListener('properties-updated', onPropertiesUpdated)
    }
  }, [fetchProperties])

  return (
    <>
      {selected && <PropertyModal property={selected} onClose={closeModal} />}

      <div className="flex h-full min-h-0 flex-col border-[rgba(201,168,76,0.08)]">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[rgba(201,168,76,0.1)] px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <h2 className="text-lg text-[#F0EDE6]" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Listings
            </h2>
            {!loading && (
              <span className="rounded-full bg-[rgba(201,168,76,0.1)] px-2 py-0.5 font-mono text-[11px] text-[#C9A84C]">
                {properties.length}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={fetchProperties}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-[rgba(201,168,76,0.2)] bg-[#1A2340] px-3 py-2 text-xs font-medium text-[#9AA0B0] transition-colors hover:border-[rgba(201,168,76,0.35)] hover:text-[#C9A84C] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <svg
              className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Refresh
          </button>
        </header>

        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
          {loading ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-xl border border-[rgba(201,168,76,0.08)] bg-[#1A2340]"
                />
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1A2340]">
                <svg className="h-7 w-7 text-[#4A5568]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
              </div>
              <p className="text-sm font-medium text-[#9AA0B0]">No properties found</p>
              {fetchError ? (
                <p className="max-w-xs text-xs text-[#4A5568]">Could not reach the API. Confirm the backend is running.</p>
              ) : (
                <p className="max-w-xs text-xs text-[#4A5568]">Try adjusting filters or ask the agent to search listings.</p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {properties.map((p) => (
                <PropertyCard
                  key={p.id || p._id}
                  title={p.title}
                  address={p.address}
                  price={p.price}
                  description={p.description ?? ''}
                  folderPath={p.folder_path}
                  screenshotPath={p.screenshot_path}
                  screenshot={p.screenshot || p.leaseFolder || p.folder}
                  petFriendly={p.petFriendly}
                  bedrooms={p.bedrooms}
                  bathrooms={p.bathrooms}
                  onSelect={() => setSelected(p)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
