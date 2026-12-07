import { motion } from 'framer-motion'
import {
  DollarSign,
  TrendingUp,
  MapPin,
  Sparkles,
  FileText,
  Briefcase,
  Target,
  Lightbulb,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react'
import { useOnboardingStore } from '@/store/useOnboardingStore'
import { cn } from '@/lib/utils'

// Design tokens
const colors = {
  background: '#0a0a0f',
  cardBg: '#12121a',
  border: '#1e1f26',
  brandPurple: '#aa3bff',
  successGreen: '#22c55e',
  indigoPrimary: '#6366f1',
  indigoSecondary: '#8b5cf6',
}

interface SkillImpact {
  name: string
  impact: number
}

interface PercentileData {
  label: string
  value: number
  percentile: number
}

// Mock data for demonstration
const DEFAULT_PERCENTILES: PercentileData[] = [
  { label: '25th', value: 85000, percentile: 25 },
  { label: '50th', value: 105000, percentile: 50 },
  { label: '75th', value: 130000, percentile: 75 },
  { label: '90th', value: 165000, percentile: 90 },
]

const DEFAULT_SKILLS_IMPACT: SkillImpact[] = [
  { name: 'Python', impact: 8000 },
  { name: 'AWS', impact: 12000 },
  { name: 'System Design', impact: 15000 },
]

const DEFAULT_SKILLS_TO_LEARN: SkillImpact[] = [
  { name: 'Kubernetes', impact: 18000 },
  { name: 'Go/Rust', impact: 14000 },
  { name: 'ML/AI', impact: 22000 },
]

const LOCATION_COMPARISONS = [
  { city: 'San Francisco', adjustment: '+32%', value: 145000 },
  { city: 'New York', adjustment: '+28%', value: 138000 },
  { city: 'Seattle', adjustment: '+25%', value: 132000 },
  { city: 'Austin', adjustment: '+8%', value: 115000 },
  { city: 'Remote (US)', adjustment: '+5%', value: 110000 },
]

const NEGOTIATION_TIPS = [
  {
    title: 'Research market rates',
    description: 'Use platforms like Levels.fyi, Glassdoor, and Blind to understand compensation ranges.',
  },
  {
    title: 'Quantify your impact',
    description: 'Prepare specific examples of revenue generated, costs saved, or efficiency improvements.',
  },
  {
    title: 'Consider total compensation',
    description: 'Look beyond base salary - evaluate equity, bonuses, benefits, and growth opportunities.',
  },
  {
    title: 'Practice your pitch',
    description: 'Rehearse articulating your value clearly and confidently before negotiations.',
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

function PercentileBar({ data, userPercentile }: { data: PercentileData[]; userPercentile: number }) {
  return (
    <div className="space-y-3">
      <div className="relative h-3 bg-zinc-800 rounded-full overflow-hidden">
        {/* Gradient bar */}
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: '100%',
            background: `linear-gradient(to right, ${colors.indigoPrimary}, ${colors.successGreen})`,
          }}
        />
        {/* User position marker */}
        <motion.div
          initial={{ left: 0 }}
          animate={{ left: `${userPercentile}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border-2 shadow-lg"
          style={{ borderColor: colors.brandPurple }}
        />
      </div>
      <div className="flex justify-between text-xs text-zinc-400">
        {data.map((item) => (
          <div key={item.label} className="text-center">
            <div className="font-medium text-zinc-400">{item.label}</div>
            <div className="text-white font-semibold">{formatCurrency(item.value)}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function SkillImpactCard({
  skill,
  isLearning = false,
}: {
  skill: SkillImpact
  isLearning?: boolean
}) {
  const bgColor = isLearning ? `${colors.indigoPrimary}08` : `${colors.successGreen}08`
  const textColor = isLearning ? colors.indigoPrimary : colors.successGreen

  return (
    <motion.div
      variants={itemVariants}
      className="flex items-center gap-3 p-4 rounded-xl"
      style={{ backgroundColor: bgColor }}
    >
      {!isLearning && (
        <TrendingUp className="w-4 h-4 shrink-0" style={{ color: colors.successGreen }} />
      )}
      <div className={cn('flex-1', isLearning && 'text-center')}>
        <div className="text-sm font-medium text-white">{skill.name}</div>
        <div className="text-xs font-medium" style={{ color: textColor }}>
          +{formatCurrency(skill.impact)}/yr
        </div>
      </div>
    </motion.div>
  )
}

function LocationComparison() {
  return (
    <div className="space-y-2">
      {LOCATION_COMPARISONS.map((loc, idx) => (
        <motion.div
          key={loc.city}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.05 }}
          className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-zinc-800/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-zinc-400" />
            <span className="text-sm text-zinc-300">{loc.city}</span>
          </div>
          <div className="flex items-center gap-3">
            <span
              className="text-xs font-medium"
              style={{ color: loc.adjustment.startsWith('+') ? colors.successGreen : colors.brandPurple }}
            >
              {loc.adjustment}
            </span>
            <span className="text-sm font-semibold text-white">{formatCurrency(loc.value)}</span>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

export function SalaryInsights() {
  const { salary } = useOnboardingStore()

  // Use store data if available, otherwise use defaults
  const currentSalary = salary.currentSalary ?? 95000
  const marketMin = salary.marketMin ?? 120000
  const marketMax = salary.marketMax ?? 145000
  const userPercentile = salary.percentile ?? 45
  const skillsWithImpact = salary.skills.length > 0 ? salary.skills : DEFAULT_SKILLS_IMPACT
  const location = salary.location ?? 'San Francisco Bay Area'

  // Calculate potential increase
  const potentialIncrease = Math.round(((marketMax - currentSalary) / currentSalary) * 100)

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-full p-6 md:p-8 overflow-y-auto"
      style={{ backgroundColor: colors.background }}
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Your Salary Insights</h1>
        <p className="text-zinc-400 text-sm md:text-base">
          Based on your skills, experience, and market data
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Current Salary Card */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl p-6"
            style={{
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.border}`,
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="w-5 h-5 text-zinc-400" />
              <span className="text-sm text-zinc-400">Your Current Salary</span>
            </div>
            <div className="text-4xl font-bold text-white mb-2">
              {formatCurrency(currentSalary)}
            </div>
            <p className="text-sm text-zinc-400">Senior Software Engineer - 5 years exp</p>
          </motion.div>

          {/* Market Rate Card */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl p-6"
            style={{
              backgroundColor: `${colors.successGreen}10`,
              border: `2px solid ${colors.successGreen}30`,
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-zinc-400">Market Rate for Your Profile</span>
              <div
                className="px-3 py-1.5 rounded-md text-xs font-medium"
                style={{ backgroundColor: `${colors.successGreen}20`, color: colors.successGreen }}
              >
                +{potentialIncrease}% potential
              </div>
            </div>
            <div
              className="text-3xl font-bold mb-2"
              style={{ color: colors.successGreen }}
            >
              {formatCurrency(marketMin)} - {formatCurrency(marketMax)}
            </div>
            <p className="text-sm text-zinc-400">
              Based on 2,847 similar profiles in your location
            </p>
          </motion.div>

          {/* Percentile Distribution */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl p-6"
            style={{
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.border}`,
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-5 h-5 text-zinc-400" />
              <span className="text-sm font-medium text-white">Salary Distribution</span>
            </div>
            <PercentileBar data={DEFAULT_PERCENTILES} userPercentile={userPercentile} />
            <p className="text-xs text-zinc-400 mt-3">
              You're at the {userPercentile}th percentile for your role and experience
            </p>
          </motion.div>

          {/* Location Comparison */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl p-6"
            style={{
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.border}`,
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-zinc-400" />
              <span className="text-sm font-medium text-white">Location Comparison</span>
              <span className="text-xs text-zinc-400 ml-auto">{location}</span>
            </div>
            <LocationComparison />
          </motion.div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Skills That Increase Value */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl p-6"
            style={{
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.border}`,
            }}
          >
            <h3 className="text-lg font-semibold text-white mb-4">
              Skills That Increase Your Value
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {skillsWithImpact.slice(0, 3).map((skill) => (
                <SkillImpactCard key={skill.name} skill={skill} />
              ))}
            </div>
          </motion.div>

          {/* Skills to Learn */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl p-6"
            style={{
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.border}`,
            }}
          >
            <h3 className="text-lg font-semibold text-white mb-4">
              Skills to Learn for Higher Pay
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {DEFAULT_SKILLS_TO_LEARN.map((skill) => (
                <SkillImpactCard key={skill.name} skill={skill} isLearning />
              ))}
            </div>
          </motion.div>

          {/* Negotiation Tips */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl p-6"
            style={{
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.border}`,
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <h3 className="text-lg font-semibold text-white">Negotiation Tips</h3>
            </div>
            <div className="space-y-3">
              {NEGOTIATION_TIPS.map((tip, idx) => (
                <motion.div
                  key={tip.title}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex gap-3 p-3 rounded-lg bg-zinc-800/30"
                >
                  <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-white">{tip.title}</div>
                    <div className="text-xs text-zinc-400 mt-0.5">{tip.description}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Action Card */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl p-6"
            style={{
              background: `linear-gradient(135deg, ${colors.indigoPrimary}15, ${colors.indigoSecondary}10)`,
              border: `1px solid ${colors.indigoPrimary}30`,
            }}
          >
            <div className="flex items-center gap-3 mb-3">
              <Sparkles className="w-6 h-6" style={{ color: colors.indigoSecondary }} />
              <h3 className="text-lg font-semibold text-white">
                Ready to increase your earning potential?
              </h3>
            </div>
            <p className="text-sm text-zinc-400 mb-5 leading-relaxed">
              Our AI agents will help you optimize your resume to highlight your most valuable
              skills and target higher-paying roles.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white transition-transform hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  background: `linear-gradient(90deg, ${colors.indigoPrimary}, ${colors.indigoSecondary})`,
                }}
              >
                <FileText className="w-4 h-4" />
                Build Optimized Resume
              </button>
              <button
                className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium text-zinc-300 transition-colors hover:bg-white/10"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <Briefcase className="w-4 h-4" />
                Explore Job Matches
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

export default SalaryInsights
