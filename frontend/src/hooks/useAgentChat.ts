import { useCallback, useRef, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useAgentStore } from '@/store/useAgentStore'
import { useResumeStore } from '@/store/useResumeStore'
import { useUIStore } from '@/store/useUIStore'
import { streamAgentResponse, extractLatexFromResponse } from '@/lib/llm'
import { AGENT_MAP } from '@/constants/agents'
import { showUndoToast } from '@/components/ui/undo-toast'
import type { ChatMessage } from '@/types/chat'

interface UseAgentChatReturn {
  sendMessage: (text: string) => Promise<void>
  cancelStream: () => void
}

export function useAgentChat(): UseAgentChatReturn {
  const { activeAgentId, addMessage, appendToLastMessage, finalizeLastMessage, setStreaming, getMessages } =
    useAgentStore()
  const { latexSource, setLatexSource } = useResumeStore()
  const { setActiveTab } = useUIStore()

  // Use ref to avoid stale closure issues with latexSource
  const latexSourceRef = useRef(latexSource)
  useEffect(() => {
    latexSourceRef.current = latexSource
  }, [latexSource])

  // Track active AbortController for cancellation
  const abortControllerRef = useRef<AbortController | null>(null)

  // Cleanup on unmount: cancel any pending stream
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  const cancelStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
      // Finalize the message state when cancelled
      finalizeLastMessage(activeAgentId)
      setStreaming(false)
    }
  }, [activeAgentId, finalizeLastMessage, setStreaming])

  const sendMessage = useCallback(
    async (text: string) => {
      const agent = AGENT_MAP[activeAgentId]
      if (!agent || !text.trim()) return

      // Cancel any pending stream before starting a new one
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }

      // Create new AbortController for this request
      const abortController = new AbortController()
      abortControllerRef.current = abortController

      const userMsg: ChatMessage = {
        id: uuidv4(),
        role: 'user',
        content: text.trim(),
        agentId: activeAgentId,
        timestamp: new Date(),
      }
      addMessage(activeAgentId, userMsg)

      const assistantMsg: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        content: '',
        agentId: activeAgentId,
        timestamp: new Date(),
        isStreaming: true,
      }
      addMessage(activeAgentId, assistantMsg)
      setStreaming(true, activeAgentId)

      try {
        const history = getMessages(activeAgentId).slice(0, -1) // exclude the empty assistant msg
        // Use ref to get current latexSource value (avoids stale closure)
        const gen = streamAgentResponse(
          agent,
          text.trim(),
          latexSourceRef.current,
          history,
          abortController.signal
        )

        let fullResponse = ''
        for await (const delta of gen) {
          // Check if aborted during iteration
          if (abortController.signal.aborted) break

          fullResponse += delta
          appendToLastMessage(activeAgentId, delta)
        }

        // Only process response if not aborted
        if (!abortController.signal.aborted) {
          // Extract and apply LaTeX if present
          const newLatex = extractLatexFromResponse(fullResponse)
          if (newLatex) {
            setLatexSource(newLatex)
            setActiveTab('editor')
            // Show undo toast with agent name
            showUndoToast(agent.name)
          }
        }
      } catch (err) {
        // Don't show error if request was aborted
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        const errMsg = err instanceof Error ? err.message : 'Unknown error'
        appendToLastMessage(activeAgentId, `\n\nError: ${errMsg}`)
      } finally {
        // Only finalize if this request wasn't aborted
        if (!abortController.signal.aborted) {
          finalizeLastMessage(activeAgentId)
          setStreaming(false)
        }
      }
    },
    [activeAgentId, addMessage, appendToLastMessage, finalizeLastMessage, getMessages, setActiveTab, setLatexSource, setStreaming]
  )

  return { sendMessage, cancelStream }
}
