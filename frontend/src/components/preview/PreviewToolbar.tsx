import { ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useUIStore } from '@/store/useUIStore'

export function PreviewToolbar() {
  const { pdfZoom, pdfPage, pdfTotalPages, setPdfZoom, setPdfPage } = useUIStore()

  return (
    <div className="flex items-center justify-between h-9 px-3 border-b border-[var(--panel-border)] bg-[var(--preview-bg)] shrink-0">
      <span className="text-xs text-zinc-400">PDF Preview</span>

      <div className="flex items-center gap-1">
        {/* Page Navigation */}
        {pdfTotalPages > 1 && (
          <>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setPdfPage(Math.max(1, pdfPage - 1))}
                  disabled={pdfPage <= 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Previous page</TooltipContent>
            </Tooltip>

            <span className="text-xs text-zinc-400 w-14 text-center">
              {pdfPage} / {pdfTotalPages}
            </span>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setPdfPage(Math.min(pdfTotalPages, pdfPage + 1))}
                  disabled={pdfPage >= pdfTotalPages}
                  aria-label="Next page"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Next page</TooltipContent>
            </Tooltip>

            <div className="w-px h-4 bg-zinc-800 mx-1" />
          </>
        )}

        {/* Zoom Controls */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setPdfZoom(Math.max(0.5, pdfZoom - 0.2))}
              aria-label="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Zoom out</TooltipContent>
        </Tooltip>

        <span className="text-xs text-zinc-400 w-10 text-center">
          {Math.round(pdfZoom * 100)}%
        </span>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setPdfZoom(Math.min(3, pdfZoom + 0.2))}
              aria-label="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Zoom in</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setPdfZoom(1.2)}
              aria-label="Reset zoom"
            >
              <Maximize2 className="w-3 h-3" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Reset zoom</TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}
