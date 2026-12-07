import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useUIStore } from '@/store/useUIStore'
import {
  getLLMConfig,
  setLLMConfig,
  detectProvider,
  PROVIDERS,
  type LLMProvider,
} from '@/lib/llm'
import { Key, ExternalLink, Eye, EyeOff, CheckCircle2, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const PROVIDER_ORDER: LLMProvider[] = ['anthropic', 'openai', 'groq', 'gemini']

export function ApiKeyDialog() {
  const { isApiKeyDialogOpen, setApiKeyDialogOpen } = useUIStore()

  const saved = getLLMConfig()
  const [provider, setProvider] = useState<LLMProvider>(saved?.provider ?? 'anthropic')
  const [key, setKey] = useState(saved?.apiKey ?? '')
  const [show, setShow] = useState(false)
  const [modelOpen, setModelOpen] = useState(false)
  const [selectedModel, setSelectedModel] = useState<string>('')

  // When dialog opens, sync with current saved config
  useEffect(() => {
    if (isApiKeyDialogOpen) {
      const cfg = getLLMConfig()
      setProvider(cfg?.provider ?? 'anthropic')
      setKey(cfg?.apiKey ?? '')
      setSelectedModel(cfg?.model ?? '')
      setShow(false)
    }
  }, [isApiKeyDialogOpen])

  // Auto-detect provider as the user types the key
  const handleKeyChange = (val: string) => {
    setKey(val)
    if (val.length > 6) {
      const detected = detectProvider(val)
      setProvider(detected)
    }
  }

  const meta = PROVIDERS[provider]
  const effectiveModel = selectedModel || meta.defaultModel

  const handleSave = () => {
    const trimmed = key.trim()
    if (!trimmed) return
    setLLMConfig(provider, trimmed)
    // stash chosen model so streamAgentResponse can pick it up
    if (selectedModel) localStorage.setItem('resumeai_llm_model', selectedModel)
    else localStorage.removeItem('resumeai_llm_model')
    setApiKeyDialogOpen(false)
    window.location.reload()
  }

  return (
    <Dialog open={isApiKeyDialogOpen} onOpenChange={setApiKeyDialogOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Key className="w-4 h-4 text-[var(--brand)]" />
            LLM Provider Settings
          </DialogTitle>
          <DialogDescription>
            Your key is stored locally in your browser and sent only to the selected provider.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">

          {/* ── Provider selector ──────────────────────────────────── */}
          <div>
            <p className="text-xs text-zinc-400 mb-2">Provider</p>
            <div className="grid grid-cols-4 gap-1.5">
              {PROVIDER_ORDER.map((p) => {
                const m = PROVIDERS[p]
                const active = provider === p
                return (
                  <button
                    key={p}
                    onClick={() => { setProvider(p); setSelectedModel('') }}
                    className={cn(
                      'flex flex-col items-center gap-1 py-2.5 rounded-xl border text-[11px] font-medium transition-all duration-150',
                      active
                        ? 'text-white border-transparent'
                        : 'text-zinc-400 border-zinc-800 hover:border-zinc-600 hover:text-zinc-300'
                    )}
                    style={active ? {
                      background: `${m.color}22`,
                      borderColor: `${m.color}66`,
                      color: m.color,
                    } : {}}
                  >
                    <ProviderIcon provider={p} size={18} color={active ? m.color : undefined} />
                    {m.label}
                    {active && <CheckCircle2 className="w-3 h-3" style={{ color: m.color }} />}
                  </button>
                )
              })}
            </div>
          </div>

          {/* ── API Key input ──────────────────────────────────────── */}
          <div>
            <p className="text-xs text-zinc-400 mb-2">API Key</p>
            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                value={key}
                onChange={(e) => handleKeyChange(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                placeholder={meta.placeholder}
                className="w-full bg-[var(--editor-bg)] border border-[var(--panel-border)] rounded-lg px-3 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[var(--brand)]/50 pr-10"
              />
              <button
                onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-300 transition-colors"
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <a
              href={meta.keyDocsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 mt-1.5 text-[11px] hover:underline"
              style={{ color: meta.color }}
            >
              <ExternalLink className="w-3 h-3" />
              Get your {meta.label} API key
            </a>
          </div>

          {/* ── Model picker ───────────────────────────────────────── */}
          <div>
            <p className="text-xs text-zinc-400 mb-2">Model</p>
            <div className="relative">
              <button
                onClick={() => setModelOpen(!modelOpen)}
                className="w-full flex items-center justify-between bg-[var(--editor-bg)] border border-[var(--panel-border)] rounded-lg px-3 py-2.5 text-sm text-white hover:border-zinc-600 transition-colors"
              >
                <span className="text-left">{effectiveModel}</span>
                <ChevronDown className={cn('w-3.5 h-3.5 text-zinc-400 transition-transform', modelOpen && 'rotate-180')} />
              </button>

              {modelOpen && (
                <div className="absolute z-50 mt-1 w-full rounded-lg border border-[var(--panel-border)] bg-zinc-900 shadow-xl overflow-hidden">
                  {meta.models.map((m) => (
                    <button
                      key={m}
                      onClick={() => { setSelectedModel(m); setModelOpen(false) }}
                      className={cn(
                        'w-full text-left px-3 py-2 text-sm transition-colors hover:bg-zinc-800',
                        m === effectiveModel ? 'text-white' : 'text-zinc-400'
                      )}
                    >
                      <span className="flex items-center gap-2">
                        {m === effectiveModel && (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: meta.color }} />
                        )}
                        {m !== effectiveModel && <span className="w-3.5" />}
                        {m}
                        {m === meta.defaultModel && (
                          <span className="ml-auto text-[10px] text-zinc-400">default</span>
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Actions ────────────────────────────────────────────── */}
          <div className="flex gap-2 pt-1">
            <Button variant="outline" className="flex-1" onClick={() => setApiKeyDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleSave}
              disabled={!key.trim()}
              style={key.trim() ? { background: meta.color } : {}}
            >
              Save & Reload
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── Simple SVG icons per provider ─────────────────────────────────────────────

function ProviderIcon({ provider, size = 20, color }: { provider: LLMProvider; size?: number; color?: string }) {
  const fill = color ?? '#71717a'
  switch (provider) {
    case 'anthropic':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M13.83 2h-3.66L4 22h3.66l1.22-3.55h6.24L16.34 22H20L13.83 2zm-4 13.09L12 7.5l2.17 7.59H9.83z" fill={fill} />
        </svg>
      )
    case 'openai':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M22.28 9.8a5.86 5.86 0 0 0-.5-4.8 6.08 6.08 0 0 0-6.54-2.9A5.86 5.86 0 0 0 10.8 .5a6.08 6.08 0 0 0-5.8 4.2 5.86 5.86 0 0 0-3.92 2.84 6.08 6.08 0 0 0 .75 7.12 5.86 5.86 0 0 0 .5 4.8 6.08 6.08 0 0 0 6.54 2.9A5.86 5.86 0 0 0 13.2 23.5a6.08 6.08 0 0 0 5.8-4.2 5.86 5.86 0 0 0 3.92-2.84 6.08 6.08 0 0 0-.64-6.66zM13.2 22.1a4.52 4.52 0 0 1-2.9-1.05l.14-.08 4.82-2.78a.8.8 0 0 0 .4-.69v-6.8l2.04 1.18v.04A4.56 4.56 0 0 1 13.2 22.1zM3.63 18.1a4.52 4.52 0 0 1-.54-3.05l.14.08 4.82 2.78a.78.78 0 0 0 .79 0l5.89-3.4v2.35a.07.07 0 0 1-.03.06L9.6 19.7a4.56 4.56 0 0 1-5.97-1.6zM2.67 8.2A4.52 4.52 0 0 1 5.02 6l-.01.16v5.56a.77.77 0 0 0 .39.68l5.88 3.4-2.04 1.18a.07.07 0 0 1-.07 0L4.1 13.9a4.56 4.56 0 0 1-1.43-5.7zm16.73 3.9-5.89-3.4 2.04-1.18a.07.07 0 0 1 .07 0l5.07 2.93a4.55 4.55 0 0 1-.7 8.21v-5.73a.77.77 0 0 0-.39-.68l-.2-.15zm2.03-3.06-.14-.08-4.82-2.78a.79.79 0 0 0-.79 0L9.79 9.6V7.25a.07.07 0 0 1 .03-.06l5.08-2.93a4.55 4.55 0 0 1 6.53 4.72v.06zm-12.77 4.2-2.04-1.18a.07.07 0 0 1-.03-.06V6.6a4.55 4.55 0 0 1 7.46-3.5l-.14.08-4.82 2.78a.8.8 0 0 0-.4.69l-.03 6.79zm1.1-2.38L12 9.56l2.24 1.29v2.58L12 14.73l-2.24-1.3V11z" fill={fill} />
        </svg>
      )
    case 'groq':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z" fill={fill} />
          <path d="M12 6v6l4 2-1 1.73-5-2.73V6z" fill={fill} />
        </svg>
      )
    case 'gemini':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M12 2 9.5 9.5 2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5z" fill={fill} />
        </svg>
      )
  }
}
