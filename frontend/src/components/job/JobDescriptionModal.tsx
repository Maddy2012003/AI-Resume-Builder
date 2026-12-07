import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ClipboardPaste,
  Target,
  Sparkles,
  ScanSearch,
  Search,
  TrendingUp,
  FileText,
  CheckCircle2,
  Loader2,
} from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { AGENT_COLORS } from '@/constants/agents'

interface AnalysisAgent {
  id: string
  name: string
  description: string
  icon: React.ElementType
  color: string
}

const ANALYSIS_AGENTS: AnalysisAgent[] = [
  {
    id: 'ats-optimizer',
    name: 'ATS Optimizer',
    description: 'Extracts keywords and checks compatibility',
    icon: ScanSearch,
    color: 'green',
  },
  {
    id: 'keyword-hunter',
    name: 'Keyword Hunter',
    description: 'Identifies missing industry terms',
    icon: Search,
    color: 'yellow',
  },
  {
    id: 'skills-mapper',
    name: 'Skills Mapper',
    description: 'Maps your skills to requirements',
    icon: Target,
    color: 'cyan',
  },
  {
    id: 'achievement-quantifier',
    name: 'Achievement Quantifier',
    description: 'Suggests metrics to add',
    icon: TrendingUp,
    color: 'orange',
  },
]

interface MatchScorePreviewProps {
  score: number
  breakdown: { label: string; value: number }[]
}

function MatchScorePreview({ score, breakdown }: MatchScorePreviewProps) {
  const getScoreColor = (value: number) => {
    if (value >= 80) return '#22c55e'
    if (value >= 60) return '#eab308'
    return '#ef4444'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-6 p-4 rounded-xl bg-[#12121a] border border-[#1e1f26]"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-[#aa3bff]" />
          <span className="text-sm font-medium text-white">Match Score Preview</span>
        </div>
        <div
          className="text-2xl font-bold"
          style={{ color: getScoreColor(score) }}
        >
          {score}%
        </div>
      </div>

      <div className="space-y-3">
        {breakdown.map((item) => (
          <div key={item.label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-zinc-400">{item.label}</span>
              <span className="text-zinc-300">{item.value}%</span>
            </div>
            <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${item.value}%` }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="h-full rounded-full"
                style={{ backgroundColor: getScoreColor(item.value) }}
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export interface JobDescriptionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAnalyze?: (jobDescription: string) => void | Promise<void>
}

type AnalysisState = 'idle' | 'analyzing' | 'complete'

export function JobDescriptionModal({
  open,
  onOpenChange,
  onAnalyze,
}: JobDescriptionModalProps) {
  const [jobDescription, setJobDescription] = useState('')
  const [analysisState, setAnalysisState] = useState<AnalysisState>('idle')
  const [matchScore, setMatchScore] = useState<MatchScorePreviewProps | null>(null)

  const handlePasteFromClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText()
      setJobDescription(text)
    } catch (err) {
      console.error('Failed to read clipboard:', err)
    }
  }, [])

  const handleAnalyze = useCallback(async () => {
    if (!jobDescription.trim()) return

    setAnalysisState('analyzing')

    // Simulate analysis delay for demo purposes
    // In production, this would be handled by the onAnalyze callback
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Mock score data - in production this would come from AI analysis
    setMatchScore({
      score: 72,
      breakdown: [
        { label: 'Keyword Match', value: 68 },
        { label: 'Skills Alignment', value: 85 },
        { label: 'Experience Relevance', value: 75 },
        { label: 'ATS Compatibility', value: 60 },
      ],
    })

    setAnalysisState('complete')

    if (onAnalyze) {
      await onAnalyze(jobDescription)
    }
  }, [jobDescription, onAnalyze])

  const handleCancel = useCallback(() => {
    setJobDescription('')
    setAnalysisState('idle')
    setMatchScore(null)
    onOpenChange(false)
  }, [onOpenChange])

  const handleClose = useCallback(() => {
    // Reset state when closing
    setJobDescription('')
    setAnalysisState('idle')
    setMatchScore(null)
    onOpenChange(false)
  }, [onOpenChange])

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl p-0 gap-0 bg-[#0a0a0f] border-[#1e1f26] overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-[#1e1f26]">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#aa3bff] to-[#6366f1] flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Analyze Job Description</h2>
            <p className="text-xs text-zinc-400">
              Paste a job posting to optimize your resume for the role
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Textarea */}
          <div className="relative">
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              disabled={analysisState === 'analyzing'}
              className={cn(
                'w-full h-48 px-4 py-3 bg-[#12121a] border border-[#1e1f26] rounded-xl',
                'text-sm text-white placeholder-zinc-600 resize-none',
                'focus:outline-none focus:border-[#aa3bff]/50 focus:ring-1 focus:ring-[#aa3bff]/20',
                'transition-colors duration-200',
                analysisState === 'analyzing' && 'opacity-50 cursor-not-allowed'
              )}
            />

            {/* Paste button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handlePasteFromClipboard}
              disabled={analysisState === 'analyzing'}
              className="absolute top-3 right-3 text-zinc-400 hover:text-white hover:bg-zinc-800"
            >
              <ClipboardPaste className="w-4 h-4 mr-1.5" />
              Paste from clipboard
            </Button>
          </div>

          {/* Character count */}
          <div className="flex justify-end mt-2">
            <span className="text-xs text-zinc-400">
              {jobDescription.length.toLocaleString()} characters
            </span>
          </div>

          {/* Agents that will analyze */}
          <div className="mt-6">
            <div className="text-xs uppercase tracking-wider text-zinc-400 font-medium mb-3">
              AI Agents that will analyze
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ANALYSIS_AGENTS.map((agent, index) => {
                const Icon = agent.icon
                const color = AGENT_COLORS[agent.color]
                const isActive = analysisState === 'analyzing'

                return (
                  <motion.div
                    key={agent.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg',
                      'bg-[#12121a] border border-[#1e1f26]',
                      isActive && 'border-[#aa3bff]/30'
                    )}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: `${color}15`,
                        border: `1px solid ${color}30`,
                      }}
                    >
                      {isActive ? (
                        <Loader2
                          className="w-4 h-4 animate-spin"
                          style={{ color }}
                        />
                      ) : (
                        <Icon className="w-4 h-4" style={{ color }} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-white truncate">
                        {agent.name}
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate">
                        {agent.description}
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* Match Score Preview (shown after analysis) */}
          <AnimatePresence>
            {analysisState === 'complete' && matchScore && (
              <MatchScorePreview score={matchScore.score} breakdown={matchScore.breakdown} />
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#1e1f26] bg-[#0a0a0f]">
          <Button
            variant="ghost"
            onClick={handleCancel}
            disabled={analysisState === 'analyzing'}
            className="text-zinc-400 hover:text-white"
          >
            Cancel
          </Button>
          <Button
            onClick={handleAnalyze}
            disabled={!jobDescription.trim() || analysisState === 'analyzing'}
            className="bg-[#aa3bff] hover:bg-[#9333ea] text-white"
          >
            {analysisState === 'analyzing' ? (
              <>
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                Analyzing...
              </>
            ) : analysisState === 'complete' ? (
              <>
                <Sparkles className="w-4 h-4 mr-1.5" />
                Apply Suggestions
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-1.5" />
                Analyze
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default JobDescriptionModal
