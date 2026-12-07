import { Download, Settings, Zap, ChevronDown, Loader2, CheckCircle2, XCircle, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useResumeStore } from '@/store/useResumeStore'
import { useUIStore } from '@/store/useUIStore'
import { useCompile } from '@/hooks/useCompile'
import { cn } from '@/lib/utils'

export function TopBar() {
  const { templates, activeTemplate, loadTemplate, compiledPdf, compileError, isCompiling, downloadPdf } =
    useResumeStore()
  const { setApiKeyDialogOpen, navigateToLanding } = useUIStore()
  const { compileNow } = useCompile()

  const compileStatus = isCompiling ? 'compiling' : compileError ? 'error' : compiledPdf ? 'success' : 'idle'

  return (
    <header className="flex items-center justify-between h-12 px-4 border-b border-[var(--panel-border)] bg-[var(--editor-bg)] shrink-0">
      {/* Logo */}
      <button
        onClick={navigateToLanding}
        className="flex items-center gap-2.5 hover:opacity-80 transition-opacity cursor-pointer"
      >
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-[#aa3bff] to-[#6366f1]">
          <FileText className="w-4 h-4 text-white" />
        </div>
        <span className="font-semibold text-white tracking-tight">
          Resume<span className="text-gradient">AI</span>
        </span>
        <span className="text-zinc-400 text-xs hidden sm:block">— AI-Powered Resume Creator</span>
      </button>

      {/* Center: Template Picker */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8">
            <FileText className="w-3.5 h-3.5" />
            {activeTemplate?.name ?? 'Select Template'}
            <ChevronDown className="w-3.5 h-3.5 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center">
          <DropdownMenuLabel>Resume Templates</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {templates.map((t) => (
            <DropdownMenuItem
              key={t.filename}
              onClick={() => loadTemplate(t)}
              className={cn(activeTemplate?.filename === t.filename && 'text-[var(--brand)]')}
            >
              {activeTemplate?.filename === t.filename && (
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--brand)]" />
              )}
              {t.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Compile Status */}
        <div className="flex items-center gap-1.5 text-xs">
          {compileStatus === 'compiling' && (
            <span className="flex items-center gap-1 text-yellow-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Compiling...
            </span>
          )}
          {compileStatus === 'success' && (
            <span className="flex items-center gap-1 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> PDF ready
            </span>
          )}
          {compileStatus === 'error' && (
            <span className="flex items-center gap-1 text-red-400">
              <XCircle className="w-3.5 h-3.5" /> Error
            </span>
          )}
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8" onClick={compileNow}>
              <Zap className="w-3.5 h-3.5" />
              Compile
            </Button>
          </TooltipTrigger>
          <TooltipContent>Compile now (Ctrl+Enter)</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="default"
              size="sm"
              className="gap-1.5 text-xs h-8"
              onClick={downloadPdf}
              disabled={!compiledPdf}
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </Button>
          </TooltipTrigger>
          <TooltipContent>Download PDF</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button aria-label="Open settings" data-testid="settings-btn" variant="ghost" size="icon" className="h-8 w-8" onClick={() => setApiKeyDialogOpen(true)}>
              <Settings className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Settings & API Key</TooltipContent>
        </Tooltip>
      </div>
    </header>
  )
}
