import * as pdfjsLib from 'pdfjs-dist'

// Use local worker copy
pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'

export async function renderPdfToCanvas(
  pdfBytes: Uint8Array,
  canvas: HTMLCanvasElement,
  pageNumber: number,
  zoom: number
): Promise<{ totalPages: number }> {
  const pdf = await pdfjsLib.getDocument({ data: pdfBytes }).promise
  const page = await pdf.getPage(pageNumber)
  const dpr = window.devicePixelRatio || 1
  const viewport = page.getViewport({ scale: zoom * dpr })

  canvas.width = viewport.width
  canvas.height = viewport.height
  canvas.style.width = `${viewport.width / dpr}px`
  canvas.style.height = `${viewport.height / dpr}px`

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('No canvas context')

  await page.render({ canvasContext: ctx as unknown as CanvasRenderingContext2D, viewport, canvas: canvas as unknown as HTMLCanvasElement }).promise
  return { totalPages: pdf.numPages }
}
