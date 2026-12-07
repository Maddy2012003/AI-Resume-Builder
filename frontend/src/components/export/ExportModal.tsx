import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText,
  FileCode,
  FileType,
  FileType2,
  Download,
  Check,
} from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

type ExportFormat = 'pdf' | 'docx' | 'latex' | 'txt'
type PaperSize = 'a4' | 'letter'

interface ExportOption {
  id: ExportFormat
  name: string
  description: string
  icon: typeof FileText
  color: string
  bgColor: string
}

const EXPORT_OPTIONS: ExportOption[] = [
  {
    id: 'pdf',
    name: 'PDF Document',
    description: 'High-quality PDF ready for submission',
    icon: FileText,
    color: '#6366f1',
    bgColor: '#6366f120',
  },
  {
    id: 'latex',
    name: 'LaTeX Source',
    description: 'Download .tex file for editing',
    icon: FileCode,
    color: '#22c55e',
    bgColor: '#22c55e15',
  },
  {
    id: 'docx',
    name: 'Word Document',
    description: 'Download as .docx file',
    icon: FileType,
    color: '#3b82f6',
    bgColor: '#3b82f615',
  },
  {
    id: 'txt',
    name: 'Plain Text',
    description: 'Simple text format for easy copying',
    icon: FileType2,
    color: '#f59e0b',
    bgColor: '#f59e0b15',
  },
]

interface ExportModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ExportModal({ open, onOpenChange }: ExportModalProps) {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('pdf')
  const [paperSize, setPaperSize] = useState<PaperSize>('a4')
  const [includeCoverLetter, setIncludeCoverLetter] = useState(false)
  const [atsOptimized, setAtsOptimized] = useState(false)
  const [printFriendly, setPrintFriendly] = useState(false)

  const handleDownload = () => {
    // TODO: Implement actual download logic
    console.log('Downloading with options:', {
      format: selectedFormat,
      paperSize,
      includeCoverLetter,
      atsOptimized,
      printFriendly,
    })
    onOpenChange(false)
  }

  const selectedOption = EXPORT_OPTIONS.find((opt) => opt.id === selectedFormat)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[480px] p-0 gap-0 bg-[#12121a] border-[#ffffff10] overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-[#ffffff08]">
          <h2 className="text-[22px] font-bold text-white">Export Resume</h2>
        </div>

        {/* Body */}
        <div className="flex flex-col gap-4 px-8 py-6">
          {/* Export Format Options */}
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-4"
            >
              {EXPORT_OPTIONS.map((option) => {
                const Icon = option.icon
                const isSelected = selectedFormat === option.id

                return (
                  <motion.button
                    key={option.id}
                    onClick={() => setSelectedFormat(option.id)}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={cn(
                      'flex items-center gap-4 p-5 rounded-2xl transition-all duration-200',
                      isSelected
                        ? 'border-2'
                        : 'bg-[#1a1a24] border border-[#ffffff08] hover:border-[#ffffff15]'
                    )}
                    style={
                      isSelected
                        ? {
                            backgroundColor: `${option.color}10`,
                            borderColor: `${option.color}40`,
                          }
                        : {}
                    }
                  >
                    {/* Icon */}
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: option.bgColor }}
                    >
                      <Icon className="w-6 h-6" style={{ color: option.color }} />
                    </div>

                    {/* Info */}
                    <div className="flex-1 text-left">
                      <p className="text-[15px] font-semibold text-white">
                        {option.name}
                      </p>
                      <p className="text-[13px] text-[#64748b]">
                        {option.description}
                      </p>
                    </div>

                    {/* Check indicator */}
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-6 h-6 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: option.color }}
                      >
                        <Check className="w-3.5 h-3.5 text-white" />
                      </motion.div>
                    )}
                  </motion.button>
                )
              })}
            </motion.div>
          </AnimatePresence>

          {/* Paper Size */}
          <div className="mt-2">
            <p className="text-sm text-[#64748b] mb-3">Paper Size</p>
            <div className="flex gap-3">
              {(['a4', 'letter'] as PaperSize[]).map((size) => (
                <button
                  key={size}
                  onClick={() => setPaperSize(size)}
                  className={cn(
                    'flex-1 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                    paperSize === size
                      ? 'bg-[#6366f120] border-2 border-[#6366f140] text-white'
                      : 'bg-[#1a1a24] border border-[#ffffff08] text-[#64748b] hover:text-white hover:border-[#ffffff15]'
                  )}
                >
                  {size === 'a4' ? 'A4' : 'Letter'}
                </button>
              ))}
            </div>
          </div>

          {/* Toggle Options */}
          <div className="mt-2 space-y-3">
            <p className="text-sm text-[#64748b] mb-3">Options</p>

            <ToggleOption
              label="Include cover letter"
              description="Export with attached cover letter"
              checked={includeCoverLetter}
              onChange={setIncludeCoverLetter}
            />

            <ToggleOption
              label="ATS-optimized version"
              description="Simplified formatting for applicant tracking systems"
              checked={atsOptimized}
              onChange={setAtsOptimized}
            />

            <ToggleOption
              label="Print-friendly colors"
              description="Optimized colors for printing"
              checked={printFriendly}
              onChange={setPrintFriendly}
            />
          </div>

          {/* Download Button */}
          <motion.button
            onClick={handleDownload}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-center gap-2.5 w-full py-4 mt-4 rounded-xl text-white font-semibold text-base"
            style={{
              background: 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%)',
            }}
          >
            <Download className="w-5 h-5" />
            Download {selectedOption?.name.split(' ')[0]}
          </motion.button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

interface ToggleOptionProps {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}

function ToggleOption({ label, description, checked, onChange }: ToggleOptionProps) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between w-full p-4 rounded-xl bg-[#1a1a24] border border-[#ffffff08] hover:border-[#ffffff15] transition-all duration-200"
    >
      <div className="text-left">
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="text-xs text-[#64748b]">{description}</p>
      </div>
      <div
        className={cn(
          'w-11 h-6 rounded-full transition-all duration-200 relative',
          checked ? 'bg-[#6366f1]' : 'bg-[#2a2a35]'
        )}
      >
        <motion.div
          className="absolute top-1 w-4 h-4 rounded-full bg-white"
          animate={{ left: checked ? 24 : 4 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </div>
    </button>
  )
}

export default ExportModal
