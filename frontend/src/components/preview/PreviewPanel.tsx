import { PreviewToolbar } from './PreviewToolbar'
import { PDFViewer } from './PDFViewer'

export function PreviewPanel() {
  return (
    <div className="flex flex-col h-full overflow-hidden bg-[var(--preview-bg)]">
      <PreviewToolbar />
      <div className="flex-1 overflow-hidden">
        <PDFViewer />
      </div>
    </div>
  )
}
