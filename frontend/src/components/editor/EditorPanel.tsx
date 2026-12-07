import { EditorToolbar } from './EditorToolbar'
import { LaTeXEditor } from './LaTeXEditor'
import { CompileError } from './CompileError'

export function EditorPanel() {
  return (
    <div className="flex flex-col h-full bg-[var(--editor-bg)]">
      <EditorToolbar />
      <div className="flex-1 overflow-hidden">
        <LaTeXEditor />
      </div>
      <CompileError />
    </div>
  )
}
