import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAgentStore } from '@/store/useAgentStore'
import { useUIStore } from '@/store/useUIStore'
import { AGENT_MAP, AGENT_COLORS } from '@/constants/agents'
import { ChatMessage } from './ChatMessage'

export function MessageList() {
  const { activeAgentId, getMessages } = useAgentStore()
  const messages = getMessages(activeAgentId)
  const agent = AGENT_MAP[activeAgentId]
  const color = agent ? AGENT_COLORS[agent.color] : '#6366f1'
  const Icon = agent?.icon
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
        {Icon && (
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${color}22, ${color}11)`,
              border: `1px solid ${color}33`,
            }}
          >
            <Icon size={28} style={{ color }} />
          </div>
        )}
        <div>
          <p className="text-sm font-medium text-white mb-1">{agent?.name}</p>
          <p className="text-xs text-zinc-400 leading-relaxed max-w-[240px]">
            {agent?.tagline}
          </p>
        </div>
        {agent?.suggestedPrompts && (
          <div className="flex flex-col gap-1.5 w-full max-w-[280px]">
            {agent.suggestedPrompts.map((prompt) => (
              <SuggestedPrompt key={prompt} text={prompt} />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto py-2">
      <AnimatePresence initial={false}>
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
      </AnimatePresence>
      <div ref={bottomRef} />
    </div>
  )
}

function SuggestedPrompt({ text }: { text: string }) {
  const { activeAgentId } = useAgentStore()
  const { setSuggestedPrompt } = useUIStore()
  const agent = AGENT_MAP[activeAgentId]
  const color = agent ? AGENT_COLORS[agent.color] : '#6366f1'

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="text-left px-3 py-2 rounded-lg text-xs text-zinc-400 hover:text-white transition-colors"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.07)',
      }}
      onClick={() => setSuggestedPrompt(text)}
    >
      {text}
    </motion.button>
  )
}
