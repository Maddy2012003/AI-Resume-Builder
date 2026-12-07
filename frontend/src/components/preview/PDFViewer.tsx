import { useEffect, useRef } from 'react'
import { useResumeStore } from '@/store/useResumeStore'
import { useUIStore } from '@/store/useUIStore'
import { renderPdfToCanvas } from '@/lib/pdfRenderer'
import { CompilingSkeleton } from './CompilingSkeleton'
import { FileText } from 'lucide-react'

export function PDFViewer() {
  const { compiledPdf, isCompiling } = useResumeStore()
  const { pdfZoom, pdfPage, setPdfTotalPages } = useUIStore()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!compiledPdf || !canvasRef.current) return

    renderPdfToCanvas(compiledPdf, canvasRef.current, pdfPage, pdfZoom)
      .then(({ totalPages }) => {
        setPdfTotalPages(totalPages)
      })
      .catch(console.error)
  }, [compiledPdf, pdfPage, pdfZoom])

  if (isCompiling) {
    return <CompilingSkeleton />
  }

  if (!compiledPdf) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6">
        <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
          <FileText className="w-6 h-6 text-zinc-400" />
        </div>
        <div>
          <p className="text-sm text-zinc-400 mb-1">No preview yet</p>
          <p className="text-xs text-zinc-400">
            Edit the LaTeX source or ask an AI agent to get started.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-auto flex justify-center py-4 px-2">
      <canvas
        ref={canvasRef}
        className="rounded-sm shadow-2xl ring-1 ring-white/5"
        style={{ display: 'block' }}
      />
    </div>
  )
}
