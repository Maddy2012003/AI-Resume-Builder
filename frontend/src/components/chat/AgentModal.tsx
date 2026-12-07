import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Search } from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { AGENTS, AGENT_COLORS } from '@/constants/agents'
import { useAgentStore } from '@/store/useAgentStore'
import { cn } from '@/lib/utils'
import type { Agent, AgentId } from '@/types/agent'

type AgentCategory = 'all' | 'writing' | 'technical' | 'career' | 'interview' | 'branding'

interface CategoryConfig {
  id: AgentCategory
  label: string
  description: string
}

const CATEGORIES: CategoryConfig[] = [
  { id: 'all', label: 'All Agents', description: 'Browse all available AI agents' },
  { id: 'writing', label: 'Writing & Content', description: 'Polish and improve your resume content' },
  { id: 'technical', label: 'Technical & ATS', description: 'Optimize for applicant tracking systems' },
  { id: 'career', label: 'Career Strategy', description: 'Strategic positioning and transitions' },
  { id: 'interview', label: 'Interview & Salary', description: 'Prepare for interviews and negotiate' },
  { id: 'branding', label: 'Personal Branding', description: 'LinkedIn and personal brand optimization' },
]

// Map agents to categories based on their characteristics
function getAgentCategory(agentId: AgentId): AgentCategory[] {
  const categoryMap: Record<string, AgentCategory[]> = {
    'resume-architect': ['technical', 'writing'],
    'ats-optimizer': ['technical'],
    'content-polisher': ['writing'],
    'grammar-guardian': ['writing'],
    'achievement-quantifier': ['writing', 'career'],
    'skills-mapper': ['technical', 'career'],
    'keyword-hunter': ['technical'],
    'format-stylist': ['writing'],
    'career-storyteller': ['writing', 'branding'],
    'industry-expert': ['career'],
    'career-transition-guide': ['career'],
    'interview-coach': ['interview'],
    'salary-negotiator': ['interview'],
    'linkedin-optimizer': ['branding'],
    'cover-letter-writer': ['writing'],
    'job-match-analyst': ['technical', 'career'],
  }
  return categoryMap[agentId] || ['all']
}

interface AgentCardGridProps {
  agent: Agent
  isActive: boolean
  onClick: () => void
}

function AgentCardGrid({ agent, isActive, onClick }: AgentCardGridProps) {
  const Icon = agent.icon
  const color = AGENT_COLORS[agent.color]

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        'relative flex items-start gap-3 p-4 rounded-xl text-left transition-all duration-200',
        'bg-zinc-900/50 border hover:bg-zinc-800/50',
        isActive ? 'border-[var(--brand)]/50 bg-[var(--brand)]/5' : 'border-zinc-800'
      )}
    >
      {/* Icon */}
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
        style={{
          backgroundColor: `${color}15`,
          border: `1px solid ${color}30`,
        }}
      >
        <Icon className="w-5 h-5" style={{ color }} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-sm font-medium text-white truncate">{agent.name}</span>
          {isActive && (
            <span className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-[var(--brand)]/20 text-[var(--brand)]">
              Active
            </span>
          )}
        </div>
        <p className="text-xs text-zinc-400 line-clamp-2">{agent.tagline}</p>
      </div>

      {/* Hover indicator */}
      <div
        className={cn(
          'absolute inset-0 rounded-xl transition-opacity duration-200 pointer-events-none',
          'bg-gradient-to-r from-transparent via-transparent to-transparent',
          'opacity-0 group-hover:opacity-100'
        )}
        style={{
          boxShadow: isActive ? `0 0 20px ${color}20` : 'none',
        }}
      />
    </motion.button>
  )
}

interface AgentModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AgentModal({ open, onOpenChange }: AgentModalProps) {
  const { activeAgentId, setActiveAgent } = useAgentStore()
  const [selectedCategory, setSelectedCategory] = useState<AgentCategory>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredAgents = useMemo(() => {
    return AGENTS.filter((agent) => {
      // Category filter
      if (selectedCategory !== 'all') {
        const categories = getAgentCategory(agent.id as AgentId)
        if (!categories.includes(selectedCategory)) return false
      }

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          agent.name.toLowerCase().includes(query) ||
          agent.tagline.toLowerCase().includes(query)
        )
      }

      return true
    })
  }, [selectedCategory, searchQuery])

  const handleSelectAgent = (agentId: AgentId) => {
    setActiveAgent(agentId)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[80vh] p-0 gap-0 bg-[#0a0a0f] border-zinc-800 overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-zinc-800">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#aa3bff] to-[#6366f1] flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Choose Your AI Team</h2>
            <p className="text-xs text-zinc-400">Agents collaborate and suggest each other when needed</p>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar: Categories */}
          <div className="w-56 border-r border-zinc-800 p-4 flex flex-col gap-1">
            <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-medium px-3 mb-2">
              Categories
            </div>
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors',
                  selectedCategory === category.id
                    ? 'bg-[var(--brand)]/10 text-[var(--brand)]'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                )}
              >
                <span className="text-sm font-medium">{category.label}</span>
              </button>
            ))}
          </div>

          {/* Main: Agent grid */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Search */}
            <div className="px-6 py-4 border-b border-zinc-800">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search agents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[var(--brand)]/50"
                />
              </div>
            </div>

            {/* Grid */}
            <div className="flex-1 overflow-y-auto p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedCategory + searchQuery}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-2 gap-3"
                >
                  {filteredAgents.map((agent) => (
                    <AgentCardGrid
                      key={agent.id}
                      agent={agent}
                      isActive={agent.id === activeAgentId}
                      onClick={() => handleSelectAgent(agent.id as AgentId)}
                    />
                  ))}
                </motion.div>
              </AnimatePresence>

              {filteredAgents.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mb-3">
                    <Search className="w-5 h-5 text-zinc-400" />
                  </div>
                  <p className="text-zinc-400 text-sm">No agents found</p>
                  <p className="text-zinc-400 text-xs">Try a different search or category</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
