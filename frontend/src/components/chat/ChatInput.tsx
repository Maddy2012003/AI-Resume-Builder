import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, Loader2 } from 'lucide-react'
import { useAgentStore } from '@/store/useAgentStore'
import { useUIStore } from '@/store/useUIStore'
import { AGENT_MAP, AGENT_COLORS } from '@/constants/agents'
import { cn } from '@/lib/utils'

interface ChatInputProps {
  onSend: (text: string) => void
}

export function ChatInput({ onSend }: ChatInputProps) {
  const [value, setValue] = useState('')
  const { activeAgentId, isStreaming } = useAgentStore()
  const { suggestedPrompt, setSuggestedPrompt } = useUIStore()
  const agent = AGENT_MAP[activeAgentId]
  const color = agent ? AGENT_COLORS[agent.color] : '#6366f1'
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // React to suggested prompt from store (replaces custom event)
  useEffect(() => {
    if (suggestedPrompt) {
      setValue(suggestedPrompt)
      setSuggestedPrompt(null)
      textareaRef.current?.focus()
    }
  }, [suggestedPrompt, setSuggestedPrompt])

  const handleSend = () => {
    const text = value.trim()
    if (!text || isStreaming) return
    onSend(text)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = () => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'
  }

  return (
    <div className="px-3 pb-3 pt-2 shrink-0 border-t border-[var(--panel-border)]">
      <div
        className={cn(
          'flex items-end gap-2 rounded-xl border transition-all duration-200 bg-[var(--surface)]',
          'focus-within:border-[var(--brand)]/50'
        )}
        style={{ borderColor: 'var(--panel-border)' }}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          placeholder={`Ask ${agent?.name ?? 'AI'} anything…`}
          aria-label={`Message to ${agent?.name ?? 'AI'}`}
          rows={1}
          disabled={isStreaming}
          className="flex-1 resize-none bg-transparent text-sm text-white placeholder-zinc-600 px-3 py-2.5 focus:outline-none min-h-[40px] max-h-[120px]"
          style={{ scrollbarWidth: 'none' }}
        />
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleSend}
          disabled={!value.trim() || isStreaming}
          aria-label={isStreaming ? 'Sending message' : 'Send message'}
          className="mb-2 mr-2 w-7 h-7 rounded-lg flex items-center justify-center transition-colors disabled:opacity-30"
          style={{
            background: value.trim() && !isStreaming ? color : 'rgba(255,255,255,0.08)',
          }}
        >
          {isStreaming ? (
            <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
          ) : (
            <Send className="w-3.5 h-3.5 text-white" />
          )}
        </motion.button>
      </div>
      <p className="text-[10px] text-zinc-400 mt-1.5 px-1">
        Enter to send · Shift+Enter for new line
      </p>
    </div>
  )
}
