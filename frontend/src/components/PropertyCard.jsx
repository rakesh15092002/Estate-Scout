import React, { useEffect, useMemo, useState } from 'react'

const PROPERTY_IMAGES = [
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=220&fit=crop',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400&h=220&fit=crop',
  'https://images.unsplash.com/photo-1494526585095-c41746248156?w=400&h=220&fit=crop',
  'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=220&fit=crop',
  'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&h=220&fit=crop',
  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=400&h=220&fit=crop',
]

/** @param {string} seed */
function titleHash(seed) {
  const s = String(seed || '')
  let h = 0
  for (let i = 0; i < s.length; i += 1) {
    h = (h << 5) - h + s.charCodeAt(i)
    h |= 0
  }
  return Math.abs(h)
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

/** @param {unknown} value */
function normalizeRoomCount(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const n = Number(value.trim())
    if (Number.isFinite(n)) return n
  }
  return null
}

/**
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.address
 * @param {number|string|null|undefined} props.price
 * @param {string} props.description
 * @param {string} [props.folderPath] — MongoDB ``folder_path`` (absolute dir under …/listings/…)
 * @param {string} [props.screenshotPath] — MongoDB ``screenshot_path`` (absolute path to screenshot.png)
 * @param {string} [props.screenshot] — fallback: full image URL, `/public` path, or listing folder slug
 * @param {boolean} [props.petFriendly]
 * @param {number} props.bedrooms
 * @param {number} props.bathrooms
 * @param {() => void} [props.onSelect]
 */
export default function PropertyCard({
  title,
  address,
  price,
  description,
  folderPath: _folderPath,
  screenshotPath: _screenshotPath,
  screenshot: _screenshot,
  petFriendly,
  bedrooms,
  bathrooms,
  onSelect,
}) {
  const [imgFailed, setImgFailed] = useState(false)
  const [resolvedImageSrc, setResolvedImageSrc] = useState(PROPERTY_IMAGES[0])

  const imageSrc = useMemo(() => {
    const index = titleHash(title || address || 'listing') % PROPERTY_IMAGES.length
    return PROPERTY_IMAGES[index]
  }, [title, address])

  useEffect(() => {
    setImgFailed(false)
    setResolvedImageSrc(imageSrc || PROPERTY_IMAGES[0])
  }, [imageSrc])

  const showImage = Boolean(resolvedImageSrc) && !imgFailed

  const priceDisplay = useMemo(() => formatListingPrice(price), [price])
  const shortDescription = useMemo(() => truncateText(description, 150), [description])

  const bedroomsValue = useMemo(() => normalizeRoomCount(bedrooms), [bedrooms])
  const bathroomsValue = useMemo(() => normalizeRoomCount(bathrooms), [bathrooms])
  const bedLabel = bedroomsValue === 0 ? 'Studio' : bedroomsValue === null ? '— bed' : `${bedroomsValue} bed`
  const bathLabel = bathroomsValue === null ? '— bath' : `${bathroomsValue} bath`

  return (
    <button
      type="button"
      onClick={() => onSelect?.()}
      className="group w-full overflow-hidden rounded-xl border border-[rgba(201,168,76,0.12)] bg-gradient-to-br from-[#1A2340] to-[#111827] text-left shadow-[0_4px_24px_rgba(0,0,0,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[rgba(201,168,76,0.28)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]/50"
    >
      <div className="relative w-full overflow-hidden bg-[#1f2937] p-0 m-0">
        {showImage ? (
          <img
            src={resolvedImageSrc}
            alt={title || 'Listing photo'}
            className="block w-full h-[220px] object-cover object-center rounded-t-xl p-0 m-0 transition-transform duration-500 group-hover:scale-[1.03]"
            onLoad={(e) => {
              const img = e.currentTarget
              // Some generated placeholder screenshots are 1x1 and appear as blank blocks.
              if (
                resolvedImageSrc !== PROPERTY_IMAGES[0] &&
                (img.naturalWidth <= 2 || img.naturalHeight <= 2)
              ) {
                setResolvedImageSrc(PROPERTY_IMAGES[0])
              }
            }}
            onError={() => {
              if (resolvedImageSrc !== PROPERTY_IMAGES[0]) {
                setResolvedImageSrc(PROPERTY_IMAGES[0])
                return
              }
              setImgFailed(true)
            }}
          />
        ) : (
          <div className="flex h-[220px] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#374151] to-[#1f2937] p-0 m-0">
            <svg className="h-10 w-10 text-[#6b7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.25} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#9ca3af]">NO PHOTO</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111827]/65 via-transparent to-transparent" />
      </div>

      <div className="space-y-3 p-4">
        <div className="space-y-1">
          <h3 className="font-serif text-lg font-medium leading-snug text-[#F0EDE6]" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            {title}
          </h3>
          <p className="text-xs leading-relaxed text-[#9AA0B0]">{address}</p>
          <p className="text-xl font-bold text-[#C9A84C]" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            {priceDisplay.primary}
            {priceDisplay.showMonthlySuffix ? (
              <span className="ml-1 text-xs font-semibold text-[#9AA0B0]">/mo</span>
            ) : null}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-[rgba(201,168,76,0.15)] bg-[#0A0E1A] px-2.5 py-1 text-[11px] text-[#9AA0B0]">
            {bedLabel}
          </span>
          <span className="inline-flex items-center rounded-full border border-[rgba(201,168,76,0.15)] bg-[#0A0E1A] px-2.5 py-1 text-[11px] text-[#9AA0B0]">
            {bathLabel}
          </span>
          {petFriendly ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(201,168,76,0.25)] bg-[rgba(201,168,76,0.08)] px-2.5 py-1 text-[11px] font-medium text-[#C9A84C]">
              <span aria-hidden>🐾</span>
              Pet friendly
            </span>
          ) : null}
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-[#9AA0B0]">{shortDescription}</p>
      </div>
    </button>
  )
}