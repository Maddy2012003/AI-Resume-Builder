import type { AgentId } from './agent'

export type MessageRole = 'user' | 'assistant'

export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  agentId: AgentId
  timestamp: Date
  isStreaming?: boolean
}
