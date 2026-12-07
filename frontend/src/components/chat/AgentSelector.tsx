import { useRef, useState } from 'react'
import { LayoutGrid } from 'lucide-react'
import { AGENTS, AGENT_COLORS } from '@/constants/agents'
import { useAgentStore } from '@/store/useAgentStore'
import { AgentCard } from './AgentCard'
import { AgentModal } from './AgentModal'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export function AgentSelector() {
  const { activeAgentId, setActiveAgent } = useAgentStore()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const activeAgent = AGENTS.find(a => a.id === activeAgentId)
  const color = activeAgent ? AGENT_COLORS[activeAgent.color] : '#6366f1'

  return (
    <>
      <div className="border-b border-[var(--panel-border)] bg-[var(--editor-bg)] shrink-0">
        {/* Active agent label */}
        <div className="flex items-center gap-2 px-3 pt-2.5 pb-1.5">
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: color }}
          />
          <span className="text-xs font-medium text-white">{activeAgent?.name}</span>
          <span className="text-[10px] text-zinc-400 ml-0.5">— {activeAgent?.tagline}</span>
          <div className="flex-1" />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setModalOpen(true)}
                className="h-6 px-2 text-zinc-400 hover:text-white"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Browse all agents</TooltipContent>
          </Tooltip>
        </div>
        {/* Scrollable agent grid */}
        <div
          ref={scrollRef}
          className="flex gap-1 px-2 pb-2 overflow-x-auto"
          style={{ scrollbarWidth: 'none' }}
        >
          {AGENTS.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              isActive={agent.id === activeAgentId}
              onClick={() => setActiveAgent(agent.id)}
            />
          ))}
        </div>
      </div>

      <AgentModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  )
}
