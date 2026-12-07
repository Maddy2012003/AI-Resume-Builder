import { useState } from 'react'
import { motion } from 'framer-motion'
import { FileText, ArrowRight, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface Template {
  id: string
  name: string
  description: string
  preview: 'classic' | 'modern' | 'minimal'
  badge?: string
}

const TEMPLATES: Template[] = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional & ATS-friendly',
    preview: 'classic',
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Contemporary sidebar layout',
    preview: 'modern',
    badge: 'Popular',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Clean & distraction-free',
    preview: 'minimal',
  },
]

interface TemplateCardProps {
  template: Template
  isSelected: boolean
  onClick: () => void
}

function TemplateCard({ template, isSelected, onClick }: TemplateCardProps) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        'relative flex flex-col rounded-2xl overflow-hidden transition-all duration-200',
        isSelected
          ? 'ring-2 ring-[#aa3bff] ring-offset-2 ring-offset-[#0a0a0f]'
          : 'hover:ring-1 hover:ring-zinc-700'
      )}
    >
      {/* Preview */}
      <div className="bg-white aspect-[8.5/11] w-full p-4 flex items-start justify-center">
        <TemplatePreview type={template.preview} />
      </div>

      {/* Info */}
      <div className="flex items-center justify-between p-4 bg-[#12121a] border-t border-zinc-800">
        <div className="text-left">
          <div className="text-sm font-medium text-white">{template.name}</div>
          <div className="text-xs text-zinc-400">{template.description}</div>
        </div>
        {template.badge && (
          <span className="px-2 py-0.5 rounded-full bg-[#aa3bff]/20 text-[#aa3bff] text-[10px] font-medium">
            {template.badge}
          </span>
        )}
        {isSelected && (
          <div className="w-6 h-6 rounded-full bg-[#aa3bff] flex items-center justify-center">
            <Check className="w-3.5 h-3.5 text-white" />
          </div>
        )}
      </div>
    </motion.button>
  )
}

function TemplatePreview({ type }: { type: 'classic' | 'modern' | 'minimal' }) {
  if (type === 'modern') {
    return (
      <div className="w-full h-full flex">
        {/* Sidebar */}
        <div className="w-1/3 bg-[#6366f1] p-3 flex flex-col items-center">
          <div className="w-10 h-10 rounded-full bg-white/20 mb-3" />
          <div className="w-full h-1.5 bg-white/20 rounded mb-1" />
          <div className="w-3/4 h-1.5 bg-white/20 rounded mb-3" />
          <div className="w-full space-y-1">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-1 bg-white/15 rounded w-full" />
            ))}
          </div>
        </div>
        {/* Content */}
        <div className="flex-1 p-3">
          <div className="text-[8px] font-bold text-gray-800 mb-2">JOHN DOE</div>
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i}>
                <div className="h-1.5 bg-gray-200 rounded w-1/3 mb-1" />
                <div className="h-1 bg-gray-100 rounded w-full mb-0.5" />
                <div className="h-1 bg-gray-100 rounded w-5/6" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (type === 'minimal') {
    return (
      <div className="w-full p-4">
        <div className="text-center mb-4">
          <div className="text-[10px] font-light text-gray-600 tracking-widest">John Doe</div>
          <div className="h-px bg-gray-200 w-16 mx-auto mt-2" />
        </div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i}>
              <div className="h-1 bg-gray-200 rounded w-full mb-1" />
              <div className="h-1 bg-gray-100 rounded w-5/6 mb-0.5" />
              <div className="h-1 bg-gray-100 rounded w-4/5" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Classic
  return (
    <div className="w-full p-3">
      <div className="text-center mb-3">
        <div className="text-[10px] font-bold text-gray-800">JOHN DOE</div>
        <div className="text-[6px] text-gray-500">Software Engineer</div>
      </div>
      <div className="space-y-2">
        {['SUMMARY', 'EXPERIENCE', 'EDUCATION'].map((section) => (
          <div key={section}>
            <div className="text-[5px] font-bold text-gray-600 border-b border-gray-200 pb-0.5 mb-1">
              {section}
            </div>
            <div className="h-1 bg-gray-100 rounded w-full mb-0.5" />
            <div className="h-1 bg-gray-100 rounded w-5/6" />
          </div>
        ))}
      </div>
    </div>
  )
}

interface TemplateSelectionProps {
  onSelect: (templateId: string) => void
  onSkip: () => void
}

export function TemplateSelection({ onSelect, onSkip }: TemplateSelectionProps) {
  const [selectedId, setSelectedId] = useState<string>('modern')

  const handleContinue = () => {
    onSelect(selectedId)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      {/* Header */}
      <nav className="flex items-center justify-between px-12 py-5 border-b border-zinc-800/50">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-[#aa3bff] to-[#6366f1]">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-white tracking-tight text-lg">
            Resume<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#aa3bff] to-[#6366f1]">AI</span>
          </span>
        </div>

        <Button variant="ghost" onClick={onSkip} className="text-zinc-400 text-sm hover:text-white">
          Skip for now
        </Button>
      </nav>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-12 py-12">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-3xl font-bold text-white mb-2">
            Choose a template to get started
          </h1>
          <p className="text-zinc-400">
            Pick a professionally designed template. You can always change it later.
          </p>
        </motion.div>

        {/* Template grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-6 mb-10 max-w-4xl"
        >
          {TEMPLATES.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              isSelected={selectedId === template.id}
              onClick={() => setSelectedId(template.id)}
            />
          ))}
        </motion.div>

        {/* Continue button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Button
            onClick={handleContinue}
            className="bg-gradient-to-r from-[#aa3bff] to-[#6366f1] hover:opacity-90 text-white px-8 py-5 text-sm font-medium rounded-xl"
          >
            Continue with {TEMPLATES.find((t) => t.id === selectedId)?.name}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>
      </div>
    </div>
  )
}
