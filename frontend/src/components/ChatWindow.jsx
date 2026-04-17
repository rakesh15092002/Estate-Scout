import React, { useState, useRef, useEffect } from 'react'
import { sendMessage } from '../services/api'
import { dummyUserProfile } from '../data/dummyData'

const QUICK_PROMPTS = [
  'Find a studio in Austin under $2k',
  '2BD apartment, pet friendly, Brooklyn',
  'Show me listings near downtown',
  'I have a dog, find pet-friendly places',
]

const BOT_AVATAR = (
  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
    style={{ background: 'linear-gradient(135deg, #C9A84C, #8A6E2F)', boxShadow: '0 0 12px rgba(201,168,76,0.3)' }}>
    <span className="text-xs font-bold text-[#0A0E1A]" style={{ fontFamily: 'DM Mono' }}>ES</span>
  </div>
)

const USER_AVATAR = (
  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-[#2A3452] border border-[#4A5568]">
    <svg className="w-4 h-4 text-[#9AA0B0]" fill="currentColor" viewBox="0 0 20 20">
      <path d="M10 10a4 4 0 100-8 4 4 0 000 8zm-7 9a7 7 0 1114 0H3z" />
    </svg>
  </div>
)

function TypingDots() {
  return (
    <div className="flex gap-1 items-center px-1 py-1">
      {[0, 1, 2].map((i) => (
        <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#C9A84C] opacity-60"
          style={{ animation: `blink 1.2s ${i * 0.2}s ease-in-out infinite` }} />
      ))}
    </div>
  )
}

function Message({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse message-slide-right' : 'message-slide'}`}>
      {isUser ? USER_AVATAR : BOT_AVATAR}
      <div className={`max-w-[75%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? 'bg-[#C9A84C] text-[#0A0E1A] font-medium rounded-tr-sm'
            : 'bg-[#1A2340] border border-[rgba(201,168,76,0.12)] text-[#F0EDE6] rounded-tl-sm'
        }`}>
          {msg.content}
        </div>
        <span className="text-[10px] text-[#4A5568] px-1">
          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  )
}

export default function ChatWindow({ onAgentUpdate, sessionId, setSessionId }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Welcome to Estate-Scout. I'm your autonomous property agent. Tell me what you're looking for — bedrooms, budget, location, pet preferences — and I'll handle the rest.",
      timestamp: Date.now(),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend(text) {
    const content = (text || input).trim()
    if (!content || loading) return

    const userMsg = { id: `u_${Date.now()}`, role: 'user', content, timestamp: Date.now() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    const thinkingId = `thinking_${Date.now()}`
    setMessages((prev) => [...prev, { id: thinkingId, role: 'assistant', content: '__typing__', timestamp: Date.now() }])

    try {
      const data = await sendMessage(content, sessionId)
      if (data.session_id) setSessionId?.(data.session_id)
      if (data.agent_steps) onAgentUpdate?.(data.agent_steps)

      setMessages((prev) =>
        prev
          .filter((m) => m.id !== thinkingId)
          .concat({ id: `a_${Date.now()}`, role: 'assistant', content: data.reply || data.message, timestamp: Date.now() })
      )
    } catch (err) {
      setMessages((prev) =>
        prev
          .filter((m) => m.id !== thinkingId)
          .concat({
            id: `err_${Date.now()}`,
            role: 'assistant',
            content: '⚠️ Agent offline. Running in demo mode — check backend connection.',
            timestamp: Date.now(),
          })
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[rgba(201,168,76,0.1)]">
        <div className="flex items-center gap-3">
          <div className="relative">
            {BOT_AVATAR}
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#22C97B] border-2 border-[#111827]" />
          </div>
          <div>
            <p className="text-sm font-medium text-[#F0EDE6]" style={{ fontFamily: 'Cormorant Garamond', fontSize: '16px' }}>
              Estate-Scout Agent
            </p>
            <p className="text-[10px] text-[#22C97B] font-mono tracking-wider">● ONLINE</p>
          </div>
        </div>
        {dummyUserProfile.pets.length > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#2A3452] border border-[rgba(201,168,76,0.15)]">
            <span className="text-xs">🐱</span>
            <span className="text-[10px] text-[#9AA0B0]">Pet profile active</span>
          </div>
        )}
      </div>

      {/* Messages Section - Added 'no-scrollbar' here */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0 no-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id}>
            {msg.content === '__typing__'
              ? (
                <div className="flex gap-3 message-slide">
                  {BOT_AVATAR}
                  <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-[#1A2340] border border-[rgba(201,168,76,0.12)]">
                    <TypingDots />
                  </div>
                </div>
              )
              : <Message msg={msg} />}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-4 pb-3 flex gap-2 overflow-x-auto no-scrollbar">
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => handleSend(p)}
            disabled={loading}
            className="flex-shrink-0 text-[11px] px-3 py-1.5 rounded-full border border-[rgba(201,168,76,0.2)] text-[#9AA0B0] hover:border-[#C9A84C] hover:text-[#C9A84C] transition-all duration-200 bg-[#111827] whitespace-nowrap"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="px-4 pb-4">
        <div className="flex items-end gap-2 p-3 rounded-xl bg-[#111827] border border-[rgba(201,168,76,0.15)] focus-within:border-[rgba(201,168,76,0.4)] transition-colors">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            placeholder="Describe your ideal property..."
            rows={1}
            className="flex-1 bg-transparent text-sm text-[#F0EDE6] placeholder-[#4A5568] resize-none leading-relaxed max-h-32 overflow-y-auto"
            style={{ outline: 'none', border: 'none' }}
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 disabled:opacity-30"
            style={{
              background: input.trim() && !loading ? 'linear-gradient(135deg, #C9A84C, #8A6E2F)' : '#2A3452',
            }}
          >
            <svg className="w-3.5 h-3.5 text-[#0A0E1A]" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5L12 3m0 0l7.5 7.5M12 3v18" />
            </svg>
          </button>
        </div>
        <p className="text-[10px] text-[#2A3452] text-center mt-2">
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}