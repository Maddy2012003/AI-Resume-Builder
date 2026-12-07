import { useEffect, useRef, useCallback } from 'react'
import { useResumeStore } from '@/store/useResumeStore'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const DEBOUNCE_MS = 1200

// Global state to ensure single auto-compile subscription
let autoCompileInitialized = false
let globalTimerRef: ReturnType<typeof setTimeout> | null = null
let globalAbortControllerRef: AbortController | null = null
let lastCompiledSource: string | null = null

async function compileSource(source: string): Promise<void> {
  const { setCompileResult, setIsCompiling } = useResumeStore.getState()

  if (!source.trim()) return

  // Skip if source unchanged
  if (source === lastCompiledSource) return
  lastCompiledSource = source

  // Cancel any pending request
  if (globalAbortControllerRef) {
    globalAbortControllerRef.abort()
  }

  const abortController = new AbortController()
  globalAbortControllerRef = abortController

  setIsCompiling(true)
  try {
    const res = await fetch(`${API_BASE}/compile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ latex_source: source }),
      signal: abortController.signal,
    })
    if (res.ok) {
      const buffer = await res.arrayBuffer()
      setCompileResult(new Uint8Array(buffer), null)
    } else {
      const err = await res.json()
      setCompileResult(null, err.detail || 'Compilation failed')
    }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return
    }
    setCompileResult(null, 'Cannot connect to backend. Is the server running?')
  } finally {
    if (!abortController.signal.aborted) {
      setIsCompiling(false)
    }
  }
}

interface UseCompileReturn {
  compileNow: () => void
}

/**
 * Hook for LaTeX compilation.
 * - Auto-compile subscription is global (only one debounce timer across all components)
 * - compileNow() can be called from any component for manual compile
 */
export function useCompile(): UseCompileReturn {
  const latexSource = useResumeStore((s) => s.latexSource)

  // Set up global auto-compile subscription (runs once across all hook instances)
  useEffect(() => {
    if (autoCompileInitialized) return
    autoCompileInitialized = true

    let prevSource = useResumeStore.getState().latexSource

    // Subscribe to store changes for auto-compile
    const unsubscribe = useResumeStore.subscribe((state) => {
      if (state.latexSource !== prevSource) {
        prevSource = state.latexSource
        if (globalTimerRef) clearTimeout(globalTimerRef)
        globalTimerRef = setTimeout(() => compileSource(state.latexSource), DEBOUNCE_MS)
      }
    })

    // Initial compile if there's content
    if (prevSource.trim()) {
      globalTimerRef = setTimeout(() => compileSource(prevSource), DEBOUNCE_MS)
    }

    return () => {
      unsubscribe()
      autoCompileInitialized = false
      if (globalTimerRef) clearTimeout(globalTimerRef)
      if (globalAbortControllerRef) globalAbortControllerRef.abort()
    }
  }, [])

  // Manual compile (bypasses debounce)
  const compileNow = useCallback(() => {
    if (globalTimerRef) clearTimeout(globalTimerRef)
    lastCompiledSource = null // Force recompile
    compileSource(latexSource)
  }, [latexSource])

  return { compileNow }
}
