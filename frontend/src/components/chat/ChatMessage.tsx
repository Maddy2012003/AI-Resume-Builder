import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { ChatMessage as ChatMessageType } from '@/types/chat'
import { AGENT_MAP, AGENT_COLORS } from '@/constants/agents'
import { StreamingIndicator } from './StreamingIndicator'
import { Bot, User } from 'lucide-react'

interface ChatMessageProps {
  message: ChatMessageType
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user'
  const agent = AGENT_MAP[message.agentId]
  const color = agent ? AGENT_COLORS[agent.color] : '#6366f1'
  const Icon = agent?.icon ?? Bot

  // Simple markdown-like rendering (bold, code)
  const renderContent = (text: string) => {
    // Remove <latex>...</latex> tags from display
    const cleaned = text.replace(/<latex>[\s\S]*?<\/latex>/g, (match) => {
      const lines = match.split('\n').length - 2
      return `\`\`\`\n✅ Applied LaTeX changes (${lines} lines)\n\`\`\``
    })

    return cleaned.split('\n').map((line, i) => {
      // Code blocks
      if (line.startsWith('```')) {
        return (
          <div key={i} className="bg-black/40 rounded-md px-3 py-1.5 text-[11px] font-mono text-zinc-300 my-1">
            {line.replace(/```/g, '').trim() || ''}
          </div>
        )
      }
      // Bold
      const parts = line.split(/(\*\*[^*]+\*\*)/g)
      return (
        <p key={i} className={cn('leading-relaxed', !line.trim() && 'h-3')}>
          {parts.map((part, j) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={j} className="font-semibold text-white">
                {part.slice(2, -2)}
              </strong>
            ) : (
              part
            )
          )}
        </p>
      )
    })
  }

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-end px-3 py-1"
      >
        <div className="flex items-end gap-2 max-w-[85%]">
          <div className="bg-[var(--brand)]/20 border border-[var(--brand)]/30 rounded-2xl rounded-br-sm px-3.5 py-2.5 text-sm text-zinc-100">
            {message.content}
          </div>
          <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center shrink-0 mb-0.5">
            <User className="w-3.5 h-3.5 text-zinc-400" />
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-2.5 px-3 py-1"
    >
      <div
        className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1"
        style={{ background: `${color}22`, border: `1px solid ${color}44` }}
      >
        <Icon size={12} style={{ color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[10px] font-medium mb-1" style={{ color }}>
          {agent?.name ?? 'AI'}
        </div>
        {message.isStreaming && !message.content ? (
          <StreamingIndicator />
        ) : (
          <div className="text-sm text-zinc-300 space-y-0.5">
            {renderContent(message.content)}
            {message.isStreaming && <StreamingIndicator />}
          </div>
        )}
      </div>
    </motion.div>
  )
}
