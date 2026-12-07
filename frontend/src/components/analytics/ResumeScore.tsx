import { motion } from 'framer-motion'
import {
  TrendingUp,
  TrendingDown,
  Lightbulb,
  Sparkles,
  FileText,
  Target,
  Search,
  LayoutTemplate,
  BarChart3,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Design tokens from Pencil design
const colors = {
  background: '#0a0a0f',
  cardBg: '#12121a',
  border: '#ffffff08',
  borderLight: '#ffffff15',
  brand: '#aa3bff',
  brandSecondary: '#6366f1',
  brandGradientStart: '#6366f1',
  brandGradientEnd: '#8b5cf6',
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  textPrimary: '#ffffff',
  textSecondary: '#e2e8f0',
  textMuted: '#94a3b8',
  textDim: '#64748b',
}

export interface ScoreCategory {
  id: string
  label: string
  score: number
  icon: React.ElementType
  description?: string
}

export interface Keyword {
  text: string
  found: boolean
}

export interface Suggestion {
  id: string
  text: string
  priority: 'high' | 'medium' | 'low'
}

export interface ResumeScoreData {
  overallScore: number
  categories: ScoreCategory[]
  keywords: Keyword[]
  suggestions: Suggestion[]
}

interface ResumeScoreProps {
  data: ResumeScoreData
  onClose?: () => void
  onApplySuggestion?: (suggestionId: string) => void
  onApplyAllSuggestions?: () => void
  className?: string
}

// Helper to get score color
function getScoreColor(score: number): string {
  if (score >= 80) return colors.success
  if (score >= 60) return colors.warning
  return colors.error
}

// Circular progress component
function CircularProgress({ score, size = 160, strokeWidth = 4 }: { score: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (score / 100) * circumference
  const color = getScoreColor(score)

  return (
    <div className="relative" style={{ width: size, height: size }}>
      {/* Background circle */}
      <svg width={size} height={size} className="absolute">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill={`${color}15`}
          stroke={`${color}20`}
          strokeWidth={strokeWidth}
        />
      </svg>
      {/* Progress circle */}
      <svg width={size} height={size} className="absolute -rotate-90">
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={`${color}40`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
          strokeLinecap="round"
        />
      </svg>
      {/* Score text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-[56px] font-bold"
          style={{ color }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          {score}
        </motion.span>
        <span className="text-xl" style={{ color: colors.textDim }}>/100</span>
      </div>
    </div>
  )
}

// Score status badge
function ScoreStatus({ score }: { score: number }) {
  const color = getScoreColor(score)
  const isAboveAverage = score >= 70
  const Icon = isAboveAverage ? TrendingUp : TrendingDown
  const label = score >= 80 ? 'Excellent' : score >= 70 ? 'Above Average' : score >= 50 ? 'Average' : 'Needs Work'

  return (
    <motion.div
      className="flex items-center gap-2 rounded-lg px-4 py-2"
      style={{ backgroundColor: `${color}15` }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      <Icon size={16} style={{ color }} />
      <span className="text-sm font-medium" style={{ color }}>{label}</span>
    </motion.div>
  )
}

// Metric card component
function MetricCard({ category, index }: { category: ScoreCategory; index: number }) {
  const color = getScoreColor(category.score)
  const Icon = category.icon

  return (
    <motion.div
      className="flex flex-col gap-2 rounded-2xl p-5"
      style={{
        backgroundColor: colors.cardBg,
        border: `1px solid ${colors.border}`,
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 * index }}
    >
      <div className="flex items-center gap-2">
        <Icon size={14} style={{ color: colors.textDim }} />
        <span className="text-[13px]" style={{ color: colors.textDim }}>{category.label}</span>
      </div>
      <span className="text-[28px] font-bold" style={{ color }}>{category.score}%</span>
    </motion.div>
  )
}

// Keyword tag component
function KeywordTag({ keyword }: { keyword: Keyword }) {
  const color = keyword.found ? colors.success : colors.error

  return (
    <span
      className="rounded-md px-3 py-1.5 text-xs"
      style={{
        backgroundColor: `${color}15`,
        color,
      }}
    >
      {keyword.text}
    </span>
  )
}

// Suggestion item component
function SuggestionItem({ suggestion, index, onApply }: { suggestion: Suggestion; index: number; onApply?: () => void }) {
  return (
    <motion.div
      className="flex items-start gap-3 rounded-xl p-4 cursor-pointer transition-colors hover:bg-[#6366f115]"
      style={{
        backgroundColor: '#6366f108',
      }}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.1 * index }}
      onClick={onApply}
    >
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
        style={{ backgroundColor: '#6366f120' }}
      >
        <Lightbulb size={16} style={{ color: colors.brandSecondary }} />
      </div>
      <p className="text-[13px] leading-relaxed" style={{ color: colors.textSecondary }}>
        {suggestion.text}
      </p>
    </motion.div>
  )
}

// Main component
export function ResumeScore({
  data,
  onClose,
  onApplySuggestion,
  onApplyAllSuggestions,
  className,
}: ResumeScoreProps) {
  const foundKeywords = data.keywords.filter((k) => k.found)
  const missingKeywords = data.keywords.filter((k) => !k.found)

  return (
    <motion.div
      className={cn('flex h-full w-full flex-col', className)}
      style={{ backgroundColor: colors.background }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Header */}
      <div
        className="flex h-16 shrink-0 items-center justify-between px-6"
        style={{
          backgroundColor: '#0f0f18',
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <span className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
          Resume Analytics
        </span>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-2 transition-colors hover:bg-white/5"
          >
            <X size={18} style={{ color: colors.textDim }} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 gap-8 overflow-auto p-8">
        {/* Left column */}
        <div className="flex w-[400px] shrink-0 flex-col gap-6">
          {/* Main score card */}
          <motion.div
            className="flex flex-col items-center gap-5 rounded-[20px] p-8"
            style={{
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.border}`,
            }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <CircularProgress score={data.overallScore} />
            <ScoreStatus score={data.overallScore} />
            <p
              className="text-center text-sm leading-relaxed"
              style={{ color: colors.textMuted, maxWidth: 280 }}
            >
              Your resume scores higher than {data.overallScore}% of applicants for similar roles
            </p>
          </motion.div>

          {/* Metrics grid */}
          <div className="grid grid-cols-2 gap-4">
            {data.categories.slice(0, 4).map((category, index) => (
              <MetricCard key={category.id} category={category} index={index} />
            ))}
          </div>

          {/* Additional metrics if more than 4 */}
          {data.categories.length > 4 && (
            <div className="grid grid-cols-2 gap-4">
              {data.categories.slice(4).map((category, index) => (
                <MetricCard key={category.id} category={category} index={index + 4} />
              ))}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {/* Keywords card */}
          <motion.div
            className="flex flex-col gap-4 rounded-[20px] p-6"
            style={{
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.border}`,
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <span className="text-base font-semibold" style={{ color: colors.textPrimary }}>
                Keyword Analysis
              </span>
              {missingKeywords.length > 0 && (
                <span
                  className="rounded-md px-2.5 py-1.5 text-xs"
                  style={{
                    backgroundColor: `${colors.warning}15`,
                    color: colors.warning,
                  }}
                >
                  {missingKeywords.length} missing
                </span>
              )}
            </div>

            {/* Found keywords */}
            {foundKeywords.length > 0 && (
              <div className="flex flex-col gap-3">
                <span className="text-[13px]" style={{ color: colors.textDim }}>
                  Found Keywords
                </span>
                <div className="flex flex-wrap gap-2">
                  {foundKeywords.map((keyword) => (
                    <KeywordTag key={keyword.text} keyword={keyword} />
                  ))}
                </div>
              </div>
            )}

            {/* Missing keywords */}
            {missingKeywords.length > 0 && (
              <div className="flex flex-col gap-3">
                <span className="text-[13px]" style={{ color: colors.textDim }}>
                  Missing Keywords
                </span>
                <div className="flex flex-wrap gap-2">
                  {missingKeywords.map((keyword) => (
                    <KeywordTag key={keyword.text} keyword={keyword} />
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Suggestions card */}
          <motion.div
            className="flex flex-1 flex-col gap-4 rounded-[20px] p-6"
            style={{
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.border}`,
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <span className="text-base font-semibold" style={{ color: colors.textPrimary }}>
              AI Suggestions
            </span>

            <div className="flex flex-col gap-3">
              {data.suggestions.map((suggestion, index) => (
                <SuggestionItem
                  key={suggestion.id}
                  suggestion={suggestion}
                  index={index}
                  onApply={() => onApplySuggestion?.(suggestion.id)}
                />
              ))}
            </div>

            {/* Apply all button */}
            {data.suggestions.length > 0 && onApplyAllSuggestions && (
              <motion.button
                className="mt-auto flex items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 font-semibold transition-opacity hover:opacity-90"
                style={{
                  background: `linear-gradient(90deg, ${colors.brandGradientStart}, ${colors.brandGradientEnd})`,
                  color: colors.textPrimary,
                }}
                onClick={onApplyAllSuggestions}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Sparkles size={18} />
                Apply All Suggestions
              </motion.button>
            )}
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

// Default categories for convenience
export const defaultCategories: ScoreCategory[] = [
  { id: 'ats', label: 'ATS Compatibility', score: 92, icon: Target },
  { id: 'keywords', label: 'Keyword Match', score: 78, icon: Search },
  { id: 'content', label: 'Content Quality', score: 85, icon: FileText },
  { id: 'formatting', label: 'Formatting', score: 90, icon: LayoutTemplate },
  { id: 'impact', label: 'Impact Metrics', score: 72, icon: BarChart3 },
]

// Example data for testing
export const exampleScoreData: ResumeScoreData = {
  overallScore: 87,
  categories: defaultCategories,
  keywords: [
    { text: 'Python', found: true },
    { text: 'TypeScript', found: true },
    { text: 'AWS', found: true },
    { text: 'Microservices', found: true },
    { text: 'Kubernetes', found: false },
    { text: 'CI/CD', found: false },
    { text: 'Agile', found: false },
  ],
  suggestions: [
    {
      id: '1',
      text: 'Add quantifiable metrics to your payment processing achievement',
      priority: 'high',
    },
    {
      id: '2',
      text: "Include 'Kubernetes' and 'CI/CD' keywords from the job description",
      priority: 'high',
    },
    {
      id: '3',
      text: 'Strengthen your professional summary with industry-specific terms',
      priority: 'medium',
    },
  ],
}

export default ResumeScore
