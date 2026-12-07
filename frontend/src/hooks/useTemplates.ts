import { useEffect } from 'react'
import { useResumeStore } from '@/store/useResumeStore'
import { useUIStore } from '@/store/useUIStore'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function isValidLatex(source: string): boolean {
  if (!source || source.trim().length < 50) return false
  return source.includes('\\documentclass') && source.includes('\\begin{document}')
}

// Track initialization globally to survive re-renders and StrictMode double-mount
let templatesLoaded = false
let fetchInProgress = false

export function useTemplates(): void {
  const setTemplates = useResumeStore((s) => s.setTemplates)
  const loadTemplate = useResumeStore((s) => s.loadTemplate)
  const latexSource = useResumeStore((s) => s.latexSource)
  const templates = useResumeStore((s) => s.templates)

  // Load templates on mount
  useEffect(() => {
    if (templatesLoaded && templates.length > 0) return
    if (fetchInProgress) return // Prevent duplicate fetches from StrictMode

    fetchInProgress = true
    fetch(`${API_BASE}/templates`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((data) => {
        fetchInProgress = false
        if (!data || data.length === 0) {
          console.error('[useTemplates] No templates returned from backend')
          return
        }
        templatesLoaded = true
        setTemplates(data)
      })
      .catch((err) => {
        fetchInProgress = false
        console.error('[useTemplates] Failed to load templates:', err)
      })
  }, [setTemplates, templates.length])

  // Load default template if latexSource is empty/invalid, or show editor if valid
  useEffect(() => {
    if (templates.length === 0) return

    if (isValidLatex(latexSource)) {
      // Valid LaTeX exists - show the editor
      useUIStore.getState().setActiveTab('editor')
      return
    }

    // No valid LaTeX - load default template
    const classic = templates.find((t) => t.filename === 'classic.tex') ?? templates[0]
    if (classic) {
      console.log('[useTemplates] Loading default template:', classic.filename)
      loadTemplate(classic)
      // Switch to editor tab to show the loaded template
      useUIStore.getState().setActiveTab('editor')
    }
  }, [templates, latexSource, loadTemplate])
}
