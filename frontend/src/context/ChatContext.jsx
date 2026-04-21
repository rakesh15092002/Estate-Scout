import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { getAgentStatus, sendMessage as postChatMessage } from '../services/api'

const SESSION_ID = 'default_user'

const TERMINAL_STEP = new Set(['done', 'complete', 'skipped', 'error'])

function stepsSettled(steps) {
  if (!steps?.length) return false
  return steps.every((s) => TERMINAL_STEP.has(s.status))
}

function errorDetail(err) {
  const d = err?.response?.data?.detail
  if (typeof d === 'string') return d
  if (d && typeof d === 'object' && d.message) return String(d.message)
  if (err?.message) return err.message
  return 'Something went wrong. Check that the API is running on port 8000.'
}

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Welcome to EstateScout. I'm your property agent — share budget, bedrooms, location, and pet needs, and I'll search listings for you.",
  timestamp: Date.now(),
  agent_steps: [],
}

const ChatContext = createContext(null)

export function ChatProvider({ children }) {
  const [messages, setMessages] = useState([WELCOME_MESSAGE])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [listingRefreshKey, setListingRefreshKey] = useState(0)

  const inputRef = useRef('')
  useEffect(() => {
    inputRef.current = input
  }, [input])

  const sendingRef = useRef(false)
  const pollIntervalRef = useRef(null)

  const stopAgentPolling = useCallback(() => {
    if (pollIntervalRef.current != null) {
      clearInterval(pollIntervalRef.current)
      pollIntervalRef.current = null
    }
  }, [])

  useEffect(() => () => stopAgentPolling(), [stopAgentPolling])

  const bumpListingIfSettled = useCallback((steps) => {
    if (steps?.length && stepsSettled(steps)) {
      setListingRefreshKey((n) => n + 1)
    }
  }, [])

  const sendMessage = useCallback(
    async (textOverride) => {
      const content = (textOverride ?? inputRef.current).trim()
      if (!content || sendingRef.current) return
      sendingRef.current = true
      setLoading(true)

      const userMsg = {
        id: `u_${Date.now()}`,
        role: 'user',
        content,
        timestamp: Date.now(),
      }
      setMessages((prev) => [...prev, userMsg])
      setInput('')

      stopAgentPolling()
      pollIntervalRef.current = window.setInterval(() => {
        void (async () => {
          try {
            const s = await getAgentStatus(SESSION_ID)
            if (s.error) {
              stopAgentPolling()
              if (s.steps?.length) bumpListingIfSettled(s.steps)
              return
            }
            const failedStep = (s.steps || []).some((st) => st.status === 'error')
            if (failedStep) {
              stopAgentPolling()
              bumpListingIfSettled(s.steps || [])
              return
            }
            const done =
              !s.running && s.steps?.length && stepsSettled(s.steps) && !s.error
            if (done) {
              stopAgentPolling()
              bumpListingIfSettled(s.steps || [])
            }
          } catch {
            /* offline — keep interval until chat returns or completed */
          }
        })()
      }, 450)

      try {
        const data = await postChatMessage(content)
        stopAgentPolling()
        if (data.agent_steps?.length) bumpListingIfSettled(data.agent_steps)
        if (Array.isArray(data.properties) && data.properties.length > 0) {
          window.dispatchEvent(new Event('properties-updated'))
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            content: data.reply ?? data.message ?? '',
            timestamp: Date.now(),
            agent_steps: data.agent_steps ?? [],
          },
        ])
      } catch (err) {
        stopAgentPolling()
        setMessages((prev) => [
          ...prev,
          {
            id: `err_${Date.now()}`,
            role: 'assistant',
            content: `⚠️ ${errorDetail(err)}`,
            timestamp: Date.now(),
            agent_steps: [],
          },
        ])
      } finally {
        stopAgentPolling()
        sendingRef.current = false
        setLoading(false)
      }
    },
    [stopAgentPolling, bumpListingIfSettled]
  )

  const value = useMemo(
    () => ({
      messages,
      input,
      setInput,
      loading,
      sendMessage,
      listingRefreshKey,
    }),
    [messages, input, loading, sendMessage, listingRefreshKey]
  )

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}

export function useChat() {
  const ctx = useContext(ChatContext)
  if (ctx == null) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return ctx
}
