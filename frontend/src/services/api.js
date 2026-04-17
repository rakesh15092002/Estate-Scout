const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// ─── Helper ──────────────────────────────────────────────────────────────────

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`
  const defaults = {
    headers: { 'Content-Type': 'application/json' },
  }
  const config = { ...defaults, ...options }

  try {
    const res = await fetch(url, config)
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }))
      throw new Error(err.detail || `HTTP ${res.status}`)
    }
    return await res.json()
  } catch (err) {
    console.error(`[API] ${options.method || 'GET'} ${path} failed:`, err.message)
    throw err
  }
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

/**
 * Send a message to the agent.
 * @param {string} message
 * @param {string|null} sessionId
 * @returns {Promise<{ reply: string, session_id: string, agent_steps?: object[] }>}
 */
export async function sendMessage(message, sessionId = null) {
  return request('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ message, session_id: sessionId }),
  })
}

/**
 * Stream agent responses (SSE).
 * @param {string} message
 * @param {string|null} sessionId
 * @param {function} onChunk  - called with each streamed chunk
 * @param {function} onDone   - called when stream ends
 */
export async function streamMessage(message, sessionId = null, onChunk, onDone) {
  const res = await fetch(`${BASE_URL}/api/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, session_id: sessionId }),
  })

  const reader = res.body.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    const text = decoder.decode(value)
    const lines = text.split('\n').filter((l) => l.startsWith('data: '))
    for (const line of lines) {
      try {
        const data = JSON.parse(line.replace('data: ', ''))
        onChunk(data)
      } catch {}
    }
  }
  onDone?.()
}

// ─── Properties ──────────────────────────────────────────────────────────────

/**
 * Fetch all saved properties from DB.
 * @param {object} filters  - { maxPrice, minBedrooms, petFriendly, city }
 */
export async function getProperties(filters = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.append(k, v)
  })
  const query = params.toString() ? `?${params.toString()}` : ''
  return request(`/api/properties${query}`)
}

/**
 * Get a single property by ID.
 */
export async function getProperty(id) {
  return request(`/api/properties/${id}`)
}

// ─── Agent Status ─────────────────────────────────────────────────────────────

/**
 * Poll agent progress for a given session.
 * Returns current node, completed steps, and any errors.
 */
export async function getAgentStatus(sessionId) {
  return request(`/api/agent/status/${sessionId}`)
}

// ─── User Profile ─────────────────────────────────────────────────────────────

/**
 * Get saved user preferences from DB.
 */
export async function getUserProfile(userId = 'user_demo') {
  return request(`/api/profile/${userId}`)
}

/**
 * Update user preferences.
 */
export async function updateUserProfile(userId, data) {
  return request(`/api/profile/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

// ─── Map Simulator ────────────────────────────────────────────────────────────

/**
 * Notify backend that map simulator search was triggered (for agent verification).
 */
export async function notifyMapSearch(address) {
  return request('/api/map/search', {
    method: 'POST',
    body: JSON.stringify({ address }),
  })
}

// ─── Health ───────────────────────────────────────────────────────────────────

export async function healthCheck() {
  return request('/health')
}