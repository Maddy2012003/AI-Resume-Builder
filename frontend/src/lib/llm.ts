/**
 * Unified LLM adapter — supports Anthropic, OpenAI, Groq, and Gemini.
 * All providers stream tokens through a single AsyncGenerator interface.
 * Provider is auto-detected from the API key prefix, or set explicitly.
 */
import Anthropic from '@anthropic-ai/sdk'
import type { Agent } from '@/types/agent'
import type { ChatMessage } from '@/types/chat'
import { useProfileStore } from '@/store/useProfileStore'

// ── Types ─────────────────────────────────────────────────────────────────────

export type LLMProvider = 'anthropic' | 'openai' | 'groq' | 'gemini'

/** Get profile context string for LLM prompts (uses store's toContextString) */
export function getProfileContextSection(): string {
  const profileContext = useProfileStore.getState().toContextString()
  return profileContext
    ? `\n---\nUSER PROFILE & BACKGROUND:\n${profileContext}\n`
    : ''
}

export interface LLMConfig {
  provider: LLMProvider
  apiKey: string
  model?: string
}

export interface ProviderMeta {
  label: string
  color: string
  placeholder: string
  docsUrl: string
  keyDocsUrl: string
  defaultModel: string
  models: string[]
}

// ── Provider registry ─────────────────────────────────────────────────────────

export const PROVIDERS: Record<LLMProvider, ProviderMeta> = {
  anthropic: {
    label: 'Anthropic',
    color: '#cc785c',
    placeholder: 'sk-ant-api03-…',
    docsUrl: 'https://console.anthropic.com',
    keyDocsUrl: 'https://console.anthropic.com/keys',
    defaultModel: 'claude-opus-4-5',
    models: ['claude-opus-4-5', 'claude-sonnet-4-5', 'claude-haiku-4-5'],
  },
  openai: {
    label: 'OpenAI',
    color: '#10a37f',
    placeholder: 'sk-proj-…',
    docsUrl: 'https://platform.openai.com',
    keyDocsUrl: 'https://platform.openai.com/api-keys',
    defaultModel: 'gpt-4o',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'],
  },
  groq: {
    label: 'Groq',
    color: '#f55036',
    placeholder: 'gsk_…',
    docsUrl: 'https://console.groq.com',
    keyDocsUrl: 'https://console.groq.com/keys',
    defaultModel: 'llama-3.3-70b-versatile',
    models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768'],
  },
  gemini: {
    label: 'Gemini',
    color: '#4285f4',
    placeholder: 'AIza…',
    docsUrl: 'https://aistudio.google.com',
    keyDocsUrl: 'https://aistudio.google.com/app/apikey',
    defaultModel: 'gemini-2.0-flash',
    models: ['gemini-2.0-flash', 'gemini-1.5-pro', 'gemini-1.5-flash'],
  },
}

// ── Key storage ───────────────────────────────────────────────────────────────

const STORAGE_PROVIDER = 'resumeai_llm_provider'
const STORAGE_KEY = 'resumeai_llm_key'
const STORAGE_GEMINI_KEY_INDEX = 'resumeai_gemini_key_index'

/** Get all available Gemini API keys from environment */
function getGeminiKeys(): string[] {
  const keys: string[] = []
  // Check numbered keys first (VITE_GEMINI_API_KEY_1, _2, _3, etc.)
  for (let i = 1; i <= 10; i++) {
    const key = import.meta.env[`VITE_GEMINI_API_KEY_${i}`]
    if (key && key.startsWith('AIza')) keys.push(key)
  }
  // Also check the primary key
  const primaryKey = import.meta.env.VITE_GEMINI_API_KEY
  if (primaryKey && primaryKey.startsWith('AIza') && !keys.includes(primaryKey)) {
    keys.unshift(primaryKey)
  }
  return keys
}

/** Get current Gemini key index */
function getGeminiKeyIndex(): number {
  const stored = localStorage.getItem(STORAGE_GEMINI_KEY_INDEX)
  return stored ? parseInt(stored, 10) : 0
}

/** Rotate to next Gemini key (call when current key fails) */
export function rotateGeminiKey(): string | null {
  const keys = getGeminiKeys()
  if (keys.length === 0) return null

  const currentIndex = getGeminiKeyIndex()
  const nextIndex = (currentIndex + 1) % keys.length
  localStorage.setItem(STORAGE_GEMINI_KEY_INDEX, String(nextIndex))

  console.log(`[LLM] Rotated to Gemini key ${nextIndex + 1}/${keys.length}`)
  return keys[nextIndex]
}

/** Get current active Gemini key */
function getCurrentGeminiKey(): string | null {
  const keys = getGeminiKeys()
  if (keys.length === 0) return null
  const index = getGeminiKeyIndex() % keys.length
  return keys[index]
}

/** Detect provider from key prefix */
export function detectProvider(key: string): LLMProvider {
  const k = key.trim()
  if (k.startsWith('sk-ant')) return 'anthropic'
  if (k.startsWith('gsk_')) return 'groq'
  if (k.startsWith('AIza')) return 'gemini'
  if (k.startsWith('sk-')) return 'openai'
  return 'anthropic' // fallback
}

export function getLLMConfig(): LLMConfig | null {
  // Check localStorage first
  const storedKey = localStorage.getItem(STORAGE_KEY)
  if (storedKey) {
    const storedProvider = localStorage.getItem(STORAGE_PROVIDER) as LLMProvider | null
    const provider = storedProvider ?? detectProvider(storedKey)
    return { provider, apiKey: storedKey }
  }

  // Try Gemini keys with rotation (FREE!)
  const geminiKey = getCurrentGeminiKey()
  if (geminiKey) {
    return { provider: 'gemini', apiKey: geminiKey }
  }

  // Fallback to other env vars
  const envKey =
    import.meta.env.VITE_ANTHROPIC_API_KEY ||
    import.meta.env.VITE_OPENAI_API_KEY ||
    import.meta.env.VITE_GROQ_API_KEY ||
    ''
  if (!envKey) return null

  return { provider: detectProvider(envKey), apiKey: envKey }
}

export function setLLMConfig(provider: LLMProvider, apiKey: string) {
  localStorage.setItem(STORAGE_PROVIDER, provider)
  localStorage.setItem(STORAGE_KEY, apiKey)
}

export function hasLLMKey(): boolean {
  return !!getLLMConfig()
}

// ── Public streaming entry point ──────────────────────────────────────────────

export async function* streamLLMResponse(
  systemPrompt: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  config: LLMConfig,
  signal?: AbortSignal,
): AsyncGenerator<string> {
  switch (config.provider) {
    case 'anthropic':
      yield* _anthropic(systemPrompt, messages, config, signal)
      break
    case 'openai':
      yield* _openaiCompat(systemPrompt, messages, config, 'https://api.openai.com/v1', signal)
      break
    case 'groq':
      yield* _openaiCompat(systemPrompt, messages, config, 'https://api.groq.com/openai/v1', signal)
      break
    case 'gemini':
      yield* _gemini(systemPrompt, messages, config, signal)
      break
  }
}

/** Agent-aware wrapper used by useAgentChat */
export async function* streamAgentResponse(
  agent: Agent,
  userMessage: string,
  latexSource: string,
  conversationHistory: ChatMessage[],
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const config = getLLMConfig()
  if (!config) throw new Error('No LLM API key configured.')

  // Pick up model override saved by ApiKeyDialog
  const savedModel = localStorage.getItem('resumeai_llm_model')
  if (savedModel) config.model = savedModel

  // Inject user profile context (uses consolidated store method)
  const profileSection = getProfileContextSection()

  const systemPrompt = `${agent.systemPrompt}
${profileSection}
---
CURRENT RESUME LATEX SOURCE:
\`\`\`latex
${latexSource}
\`\`\`

When making changes to the resume, output the COMPLETE modified LaTeX document wrapped in <latex>...</latex> tags.
The editor will automatically detect and apply your changes.`

  const messages = [
    ...conversationHistory
      .filter((m) => !m.isStreaming)
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    { role: 'user' as const, content: userMessage },
  ]

  yield* streamLLMResponse(systemPrompt, messages, config, signal)
}

export function extractLatexFromResponse(text: string): string | null {
  const match = text.match(/<latex>([\s\S]*?)<\/latex>/)
  return match ? match[1].trim() : null
}

// ── Provider implementations ──────────────────────────────────────────────────

async function* _anthropic(
  systemPrompt: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  config: LLMConfig,
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const client = new Anthropic({ apiKey: config.apiKey, dangerouslyAllowBrowser: true })
  const model = config.model ?? PROVIDERS.anthropic.defaultModel

  const stream = client.messages.stream({
    model,
    max_tokens: 4096,
    system: systemPrompt,
    messages,
  })

  // Handle abort signal for Anthropic SDK streams
  if (signal) {
    signal.addEventListener('abort', () => stream.abort(), { once: true })
  }

  try {
    for await (const event of stream) {
      if (signal?.aborted) break
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        yield event.delta.text
      }
    }
  } catch (err) {
    // Rethrow if not an abort error
    if (err instanceof Error && err.name !== 'AbortError') {
      throw err
    }
  }
}

async function* _openaiCompat(
  systemPrompt: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  config: LLMConfig,
  baseUrl: string,
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const model = config.model ?? PROVIDERS[config.provider].defaultModel

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      stream: true,
      max_tokens: 4096,
    }),
    signal,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: res.statusText } }))
    throw new Error(err?.error?.message ?? `${config.provider} error ${res.status}`)
  }

  yield* _readSSE(res, (chunk) => chunk?.choices?.[0]?.delta?.content ?? '', signal)
}

async function* _gemini(
  systemPrompt: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  config: LLMConfig,
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const model = config.model ?? PROVIDERS.gemini.defaultModel
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?key=${config.apiKey}&alt=sse`

  // Gemini uses "user" / "model" roles and requires alternating turns.
  // Merge consecutive same-role messages if they exist.
  const geminiMessages = _normalizeGeminiHistory(messages)

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: geminiMessages,
      generationConfig: { maxOutputTokens: 4096 },
    }),
    signal,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: res.statusText } }))
    const errorMsg = err?.error?.message ?? err?.message ?? `Gemini error ${res.status}`

    // If rate limited or auth error, rotate to next key
    if (res.status === 429 || res.status === 401 || res.status === 403) {
      const nextKey = rotateGeminiKey()
      if (nextKey) {
        console.warn(`[LLM] Gemini key failed (${res.status}), rotated to next key`)
      }
    }

    throw new Error(errorMsg)
  }

  yield* _readSSE(res, (chunk) => chunk?.candidates?.[0]?.content?.parts?.[0]?.text ?? '', signal)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyChunk = any

/** Generic SSE reader — calls extractor on each parsed JSON chunk */
async function* _readSSE(
  res: Response,
  extractor: (chunk: AnyChunk) => string,
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const reader = res.body!.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  // Handle abort signal by canceling the reader
  if (signal) {
    signal.addEventListener('abort', () => reader.cancel(), { once: true })
  }

  try {
    while (true) {
      if (signal?.aborted) break

      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const json = line.slice(6).trim()
        if (json === '[DONE]') return
        try {
          const chunk = JSON.parse(json)
          const text = extractor(chunk)
          if (text) yield text
        } catch {
          // malformed chunk — skip
        }
      }
    }
  } catch (err) {
    // Ignore abort errors
    if (err instanceof Error && err.name !== 'AbortError') {
      throw err
    }
  }
}

/** Gemini requires alternating user/model turns; merge consecutive same-role msgs */
function _normalizeGeminiHistory(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
) {
  const result: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = []

  for (const m of messages) {
    const role = m.role === 'assistant' ? 'model' : 'user'
    const last = result[result.length - 1]
    if (last && last.role === role) {
      // merge into previous turn
      last.parts.push({ text: m.content })
    } else {
      result.push({ role, parts: [{ text: m.content }] })
    }
  }

  // Gemini requires the last message to be from user
  if (result[result.length - 1]?.role !== 'user') {
    result.push({ role: 'user', parts: [{ text: '(continue)' }] })
  }

  return result
}
