import { XCircle, X } from 'lucide-react'
import { useResumeStore } from '@/store/useResumeStore'

export function CompileError() {
  const { compileError, setCompileResult } = useResumeStore()
  if (!compileError) return null

  return (
    <div role="alert" className="border-t border-red-900/50 bg-red-950/30 flex-shrink-0 max-h-36 overflow-y-auto">
      <div className="flex items-start gap-2 p-3">
        <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-red-400 mb-1">Compilation Error</p>
          <pre className="text-xs text-red-300/80 whitespace-pre-wrap font-mono leading-relaxed">
            {compileError}
          </pre>
        </div>
        <button
          onClick={() => setCompileResult(null, null)}
          aria-label="Dismiss error"
          className="text-red-500 hover:text-red-300 transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
