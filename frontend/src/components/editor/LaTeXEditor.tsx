import { useRef, useEffect } from 'react'
import MonacoEditor from '@monaco-editor/react'
import type * as Monaco from 'monaco-editor'
import { useResumeStore } from '@/store/useResumeStore'
import { useUIStore } from '@/store/useUIStore'
import { useCompile } from '@/hooks/useCompile'

export function LaTeXEditor() {
  const { latexSource, setLatexSource, undo, redo, canUndo, canRedo } = useResumeStore()
  const { editorFontSize } = useUIStore()
  const { compileNow } = useCompile()
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null)

  const handleMount = (editor: Monaco.editor.IStandaloneCodeEditor, monaco: typeof Monaco) => {
    editorRef.current = editor

    // Ctrl+Enter to compile
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      compileNow()
    })

    // Ctrl+Z for undo (override Monaco's built-in undo to use our history)
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyZ, () => {
      if (canUndo()) {
        undo()
      }
    })

    // Ctrl+Shift+Z for redo
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyZ, () => {
      if (canRedo()) {
        redo()
      }
    })

    // Ctrl+Y for redo (alternative)
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyY, () => {
      if (canRedo()) {
        redo()
      }
    })

    // Define custom dark theme
    monaco.editor.defineTheme('resumeai-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword.control.latex', foreground: 'aa3bff', fontStyle: 'bold' },
        { token: 'keyword.latex', foreground: 'aa3bff' },
        { token: 'support.function.latex', foreground: '6366f1' },
        { token: 'string.quoted.latex', foreground: '34d399' },
        { token: 'comment.line.percentage.latex', foreground: '4b5563', fontStyle: 'italic' },
        { token: 'variable.parameter.latex', foreground: 'f97316' },
        { token: 'constant.numeric.latex', foreground: '38bdf8' },
      ],
      colors: {
        'editor.background': '#0d0e12',
        'editor.foreground': '#e2e8f0',
        'editor.lineHighlightBackground': '#13141a',
        'editor.selectionBackground': '#aa3bff33',
        'editor.inactiveSelectionBackground': '#aa3bff1a',
        'editorLineNumber.foreground': '#374151',
        'editorLineNumber.activeForeground': '#6b7280',
        'editorCursor.foreground': '#aa3bff',
        'editorBracketMatch.background': '#aa3bff22',
        'editorBracketMatch.border': '#aa3bff66',
        'scrollbarSlider.background': '#1e1f2666',
        'scrollbarSlider.hoverBackground': '#1e1f2699',
        'editor.findMatchBackground': '#aa3bff33',
        'editor.findMatchHighlightBackground': '#aa3bff1a',
      },
    })
    monaco.editor.setTheme('resumeai-dark')
  }

  return (
    <div className="flex-1 overflow-hidden">
      <MonacoEditor
        height="100%"
        language="latex"
        value={latexSource}
        onChange={(val) => setLatexSource(val ?? '')}
        onMount={handleMount}
        options={{
          fontSize: editorFontSize,
          lineNumbers: 'on',
          wordWrap: 'on',
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          renderWhitespace: 'none',
          quickSuggestions: true,
          folding: true,
          renderLineHighlight: 'line',
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          lineDecorationsWidth: 0,
          lineNumbersMinChars: 3,
          padding: { top: 12, bottom: 12 },
          fontFamily: "'JetBrains Mono', 'Cascadia Code', 'Fira Code', Menlo, monospace",
          fontLigatures: true,
          overviewRulerLanes: 0,
          hideCursorInOverviewRuler: true,
          renderLineHighlightOnlyWhenFocus: false,
          scrollbar: {
            verticalScrollbarSize: 6,
            horizontalScrollbarSize: 6,
          },
        }}
      />
    </div>
  )
}
