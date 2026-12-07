import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Template } from '@/types/resume'

const MAX_HISTORY_SIZE = 50

interface HistoryEntry {
  latexSource: string
  timestamp: Date
}

interface ResumeStore {
  templates: Template[]
  activeTemplate: Template | null
  latexSource: string
  isDirty: boolean
  compiledPdf: Uint8Array | null
  compileError: string | null
  isCompiling: boolean
  lastCompiledAt: Date | null

  // History state
  history: HistoryEntry[]
  historyIndex: number

  // Computed selectors
  canUndo: () => boolean
  canRedo: () => boolean

  setTemplates: (templates: Template[]) => void
  loadTemplate: (template: Template) => void
  setLatexSource: (src: string, skipHistory?: boolean) => void
  setCompileResult: (pdf: Uint8Array | null, error: string | null) => void
  setIsCompiling: (v: boolean) => void
  downloadPdf: () => void

  // History actions
  undo: () => void
  redo: () => void
  pushHistory: (src: string) => void
}

export const useResumeStore = create<ResumeStore>()(
  persist(
    (set, get) => ({
      templates: [],
      activeTemplate: null,
      latexSource: '',
      isDirty: false,
      compiledPdf: null,
      compileError: null,
      isCompiling: false,
      lastCompiledAt: null,

      // History state
      history: [],
      historyIndex: -1,

      // Computed selectors
      canUndo: () => {
        const { historyIndex } = get()
        return historyIndex > 0
      },

      canRedo: () => {
        const { history, historyIndex } = get()
        return historyIndex < history.length - 1
      },

      setTemplates: (templates) => set({ templates }),

      loadTemplate: (template) =>
        set({
          activeTemplate: template,
          latexSource: template.content,
          isDirty: false,
          compiledPdf: null,
          compileError: null,
          // Reset history when loading a new template
          history: [{ latexSource: template.content, timestamp: new Date() }],
          historyIndex: 0,
        }),

      pushHistory: (src: string) => {
        const { history, historyIndex } = get()
        // Truncate any future history when adding new entry
        const newHistory = history.slice(0, historyIndex + 1)
        newHistory.push({ latexSource: src, timestamp: new Date() })
        // Limit history size
        if (newHistory.length > MAX_HISTORY_SIZE) {
          newHistory.shift()
        }
        set({
          history: newHistory,
          historyIndex: newHistory.length - 1,
        })
      },

      setLatexSource: (latexSource, skipHistory = false) => {
        const { pushHistory, history } = get()
        // Initialize history if empty
        if (!skipHistory && history.length === 0) {
          set({
            latexSource,
            isDirty: true,
            history: [{ latexSource, timestamp: new Date() }],
            historyIndex: 0,
          })
          return
        }
        if (!skipHistory) {
          pushHistory(latexSource)
        }
        set({ latexSource, isDirty: true })
      },

      undo: () => {
        const { history, historyIndex, canUndo } = get()
        if (!canUndo()) return
        const newIndex = historyIndex - 1
        const entry = history[newIndex]
        set({
          latexSource: entry.latexSource,
          historyIndex: newIndex,
          isDirty: true,
        })
      },

      redo: () => {
        const { history, historyIndex, canRedo } = get()
        if (!canRedo()) return
        const newIndex = historyIndex + 1
        const entry = history[newIndex]
        set({
          latexSource: entry.latexSource,
          historyIndex: newIndex,
          isDirty: true,
        })
      },

      setCompileResult: (pdf, error) =>
        set({
          compiledPdf: pdf,
          compileError: error,
          isCompiling: false,
          lastCompiledAt: pdf ? new Date() : null,
        }),

      setIsCompiling: (isCompiling) => set({ isCompiling }),

      downloadPdf: () => {
        const { compiledPdf } = get()
        if (!compiledPdf) return
        const blob = new Blob([compiledPdf.buffer as ArrayBuffer], { type: 'application/pdf' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'resume.pdf'
        a.click()
        URL.revokeObjectURL(url)
      },
    }),
    {
      name: 'resume-creator-storage',
      partialize: (state) => ({ latexSource: state.latexSource }),
      onRehydrateStorage: () => (state) => {
        // Validate rehydrated latexSource - clear if corrupted
        if (state && state.latexSource) {
          const src = state.latexSource
          const isValid = src.includes('\\documentclass') && src.includes('\\begin{document}')
          if (!isValid) {
            // Clear corrupted data
            state.latexSource = ''
            state.history = []
            state.historyIndex = -1
          }
        }
      },
    }
  )
)
