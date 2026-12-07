import { create } from 'zustand'
import type { AgentId } from '@/types/agent'
import type { ChatMessage } from '@/types/chat'

interface AgentStore {
  activeAgentId: AgentId
  conversations: Partial<Record<AgentId, ChatMessage[]>>
  isStreaming: boolean
  streamingAgentId: AgentId | null

  setActiveAgent: (id: AgentId) => void
  addMessage: (agentId: AgentId, msg: ChatMessage) => void
  appendToLastMessage: (agentId: AgentId, delta: string) => void
  finalizeLastMessage: (agentId: AgentId) => void
  clearConversation: (agentId: AgentId) => void
  setStreaming: (v: boolean, agentId?: AgentId) => void
  getMessages: (agentId: AgentId) => ChatMessage[]
}

export const useAgentStore = create<AgentStore>((set, get) => ({
  activeAgentId: 'resume-architect',
  conversations: {},
  isStreaming: false,
  streamingAgentId: null,

  setActiveAgent: (id) => set({ activeAgentId: id }),

  addMessage: (agentId, msg) =>
    set((state) => ({
      conversations: {
        ...state.conversations,
        [agentId]: [...(state.conversations[agentId] ?? []), msg],
      },
    })),

  appendToLastMessage: (agentId, delta) =>
    set((state) => {
      const msgs = state.conversations[agentId] ?? []
      if (msgs.length === 0) return state
      const last = msgs[msgs.length - 1]
      return {
        conversations: {
          ...state.conversations,
          [agentId]: [
            ...msgs.slice(0, -1),
            { ...last, content: last.content + delta },
          ],
        },
      }
    }),

  finalizeLastMessage: (agentId) =>
    set((state) => {
      const msgs = state.conversations[agentId] ?? []
      if (msgs.length === 0) return state
      const last = msgs[msgs.length - 1]
      return {
        conversations: {
          ...state.conversations,
          [agentId]: [...msgs.slice(0, -1), { ...last, isStreaming: false }],
        },
      }
    }),

  clearConversation: (agentId) =>
    set((state) => ({
      conversations: { ...state.conversations, [agentId]: [] },
    })),

  setStreaming: (v, agentId) =>
    set({ isStreaming: v, streamingAgentId: agentId ?? null }),

  getMessages: (agentId) => get().conversations[agentId] ?? [],
}))
