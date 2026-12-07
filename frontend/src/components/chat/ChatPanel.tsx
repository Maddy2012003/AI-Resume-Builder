import { AgentSelector } from './AgentSelector'
import { MessageList } from './MessageList'
import { ChatInput } from './ChatInput'
import { useAgentChat } from '@/hooks/useAgentChat'
import { hasLLMKey, getLLMConfig, PROVIDERS } from '@/lib/llm'
import { useUIStore } from '@/store/useUIStore'
import { Key } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ChatPanel() {
  const { sendMessage } = useAgentChat()
  const { setApiKeyDialogOpen } = useUIStore()

  const cfg = getLLMConfig()

  if (!hasLLMKey()) {
    return (
      <div className="flex flex-col h-full bg-[var(--editor-bg)]">
        <AgentSelector />
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-[var(--brand)]/10 border border-[var(--brand)]/20 flex items-center justify-center">
            <Key className="w-6 h-6 text-[var(--brand)]" />
          </div>
          <div>
            <p className="text-sm font-medium text-white mb-1.5">API Key Required</p>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-[240px]">
              Add an API key for Anthropic, OpenAI, Groq, or Gemini to enable AI-powered resume editing.
            </p>
          </div>
          <Button size="sm" onClick={() => setApiKeyDialogOpen(true)}>
            Add API Key
          </Button>
        </div>
      </div>
    )
  }

  const providerMeta = cfg ? PROVIDERS[cfg.provider] : null

  return (
    <div className="flex flex-col h-full bg-[var(--editor-bg)]">
      <AgentSelector />
      {providerMeta && (
        <div className="flex items-center gap-1.5 px-3 py-1 border-b border-[var(--panel-border)]">
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: providerMeta.color }}
          />
          <span className="text-[10px] text-zinc-400">
            {providerMeta.label} · {localStorage.getItem('resumeai_llm_model') || providerMeta.defaultModel}
          </span>
        </div>
      )}
      <MessageList />
      <ChatInput onSend={sendMessage} />
    </div>
  )
}
