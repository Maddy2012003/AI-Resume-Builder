import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { Agent } from '@/types/agent'
import { AGENT_COLORS } from '@/constants/agents'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

interface AgentCardProps {
  agent: Agent
  isActive: boolean
  onClick: () => void
}

export function AgentCard({ agent, isActive, onClick }: AgentCardProps) {
  const Icon = agent.icon
  const color = AGENT_COLORS[agent.color]

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <motion.button
          onClick={onClick}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          className={cn(
            'flex flex-col items-center gap-1.5 p-2.5 rounded-xl transition-all duration-200 cursor-pointer shrink-0 w-[72px]',
            isActive
              ? 'bg-[var(--surface-hover)]'
              : 'bg-transparent hover:bg-[var(--surface)]'
          )}
          style={
            isActive
              ? { boxShadow: `0 0 0 1.5px ${color}`, outline: 'none' }
              : undefined
          }
        >
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{
              background: isActive
                ? `linear-gradient(135deg, ${color}33, ${color}1a)`
                : 'rgba(255,255,255,0.04)',
              border: `1px solid ${isActive ? `${color}44` : 'rgba(255,255,255,0.06)'}`,
            }}
          >
            <Icon
              className="w-4.5 h-4.5"
              style={{ color: isActive ? color : '#6b7280' }}
              size={18}
            />
          </div>
          <span
            className={cn(
              'text-[9px] font-medium leading-tight text-center line-clamp-2',
              isActive ? 'text-white' : 'text-zinc-400'
            )}
          >
            {agent.name.replace(/([A-Z])/g, ' $1').trim()}
          </span>
        </motion.button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="max-w-[180px] text-center">
        <p className="font-medium">{agent.name}</p>
        <p className="text-zinc-400 text-[10px]">{agent.tagline}</p>
      </TooltipContent>
    </Tooltip>
  )
}
