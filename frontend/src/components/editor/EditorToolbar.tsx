import { Zap, Plus, Minus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useUIStore } from '@/store/useUIStore'
import { useCompile } from '@/hooks/useCompile'

export function EditorToolbar() {
  const { editorFontSize, setEditorFontSize } = useUIStore()
  const { compileNow } = useCompile()

  return (
    <div className="flex items-center justify-between h-9 px-3 border-b border-[var(--panel-border)] bg-[var(--editor-bg)] shrink-0">
      <div className="flex items-center gap-1">
        <span className="text-xs text-zinc-400 mr-2">LaTeX Editor</span>
      </div>

      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setEditorFontSize(Math.max(10, editorFontSize - 1))}
              aria-label="Decrease font size"
            >
              <Minus className="w-3 h-3" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Decrease font size</TooltipContent>
        </Tooltip>

        <span className="text-xs text-zinc-400 w-6 text-center">{editorFontSize}</span>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setEditorFontSize(Math.min(20, editorFontSize + 1))}
              aria-label="Increase font size"
            >
              <Plus className="w-3 h-3" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Increase font size</TooltipContent>
        </Tooltip>

        <div className="w-px h-4 bg-zinc-800 mx-1" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 text-xs text-zinc-400 hover:text-white"
              onClick={compileNow}
              aria-label="Compile LaTeX document"
            >
              <Zap className="w-3.5 h-3.5" />
              Compile
            </Button>
          </TooltipTrigger>
          <TooltipContent>Compile now (Ctrl+Enter)</TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}
