import { useResumeStore } from '@/store/useResumeStore'
import { useAgentStore } from '@/store/useAgentStore'
import { AGENT_MAP, AGENT_COLORS } from '@/constants/agents'

export function StatusBar() {
  const { latexSource, lastCompiledAt } = useResumeStore()
  const { activeAgentId } = useAgentStore()
  const agent = AGENT_MAP[activeAgentId]
  const color = agent ? AGENT_COLORS[agent.color] : '#6366f1'

  const lineCount = latexSource.split('\n').length
  const charCount = latexSource.length

  return (
    <div className="flex items-center justify-between h-6 px-3 border-t border-[var(--panel-border)] bg-[#0a0b0f] shrink-0 text-[10px] text-zinc-400">
      <div className="flex items-center gap-3">
        <span
          className="flex items-center gap-1 font-medium"
          style={{ color }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: color }}
          />
          {agent?.name ?? 'No Agent'}
        </span>
        <span>{lineCount} lines</span>
        <span>{charCount} chars</span>
      </div>
      <div className="flex items-center gap-3">
        {lastCompiledAt && (
          <span>Last compiled {lastCompiledAt.toLocaleTimeString()}</span>
        )}
        <span>LaTeX</span>
        <span>UTF-8</span>
      </div>
    </div>
  )
}
