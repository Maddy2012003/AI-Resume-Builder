import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  MessageSquare, Code2, BarChart3, Target, Download, Settings,
  Sparkles, FileText, User, HelpCircle
} from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

export type SidebarTab = 'chat' | 'editor' | 'score' | 'job' | 'export' | 'settings'

interface SidebarItemProps {
  icon: React.ElementType
  label: string
  isActive?: boolean
  onClick: () => void
  badge?: string
  color?: string
}

function SidebarItem({ icon: Icon, label, isActive, onClick, badge, color }: SidebarItemProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <motion.button
          onClick={onClick}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={cn(
            'relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200',
            isActive
              ? 'bg-[var(--brand)]/15 text-[var(--brand)]'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
          )}
          style={isActive && color ? { backgroundColor: `${color}15`, color } : undefined}
        >
          <Icon className="w-5 h-5" />
          {badge && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[var(--brand)] text-[9px] font-bold text-white flex items-center justify-center">
              {badge}
            </span>
          )}
        </motion.button>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

interface SidebarProps {
  activeTab: SidebarTab
  onTabChange: (tab: SidebarTab) => void
  onOpenAgents?: () => void
  onOpenProfile?: () => void
  resumeScore?: number
}

export function Sidebar({
  activeTab,
  onTabChange,
  onOpenAgents,
  onOpenProfile,
  resumeScore,
}: SidebarProps) {
  return (
    <div
      className="flex flex-col items-center py-4 gap-2 border-r border-[var(--panel-border)] bg-[var(--sidebar-bg)]"
      style={{ width: 'var(--sidebar-width, 72px)' }}
    >
      {/* Logo */}
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#aa3bff] to-[#6366f1] flex items-center justify-center mb-4">
        <FileText className="w-5 h-5 text-white" />
      </div>

      {/* Main navigation */}
      <div className="flex flex-col items-center gap-1.5">
        <SidebarItem
          icon={MessageSquare}
          label="AI Chat"
          isActive={activeTab === 'chat'}
          onClick={() => onTabChange('chat')}
        />
        <SidebarItem
          icon={Code2}
          label="LaTeX Editor"
          isActive={activeTab === 'editor'}
          onClick={() => onTabChange('editor')}
        />
        <SidebarItem
          icon={BarChart3}
          label="Resume Score"
          isActive={activeTab === 'score'}
          onClick={() => onTabChange('score')}
          badge={resumeScore ? String(resumeScore) : undefined}
          color="#22c55e"
        />
        <SidebarItem
          icon={Target}
          label="Job Match"
          isActive={activeTab === 'job'}
          onClick={() => onTabChange('job')}
        />
      </div>

      {/* Divider */}
      <div className="w-6 h-px bg-zinc-800 my-2" />

      {/* Agent selector */}
      {onOpenAgents && (
        <SidebarItem
          icon={Sparkles}
          label="AI Agents"
          onClick={onOpenAgents}
          color="#aa3bff"
        />
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom actions */}
      <div className="flex flex-col items-center gap-1.5">
        <SidebarItem
          icon={Download}
          label="Export"
          isActive={activeTab === 'export'}
          onClick={() => onTabChange('export')}
        />
        {onOpenProfile && (
          <SidebarItem
            icon={User}
            label="Profile"
            onClick={onOpenProfile}
          />
        )}
        <SidebarItem
          icon={Settings}
          label="Settings"
          isActive={activeTab === 'settings'}
          onClick={() => onTabChange('settings')}
        />
        <SidebarItem
          icon={HelpCircle}
          label="Help"
          onClick={() => window.open('https://github.com/anthropics/claude-code/issues', '_blank')}
        />
      </div>
    </div>
  )
}
