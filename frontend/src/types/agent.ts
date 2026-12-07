import type { LucideIcon } from 'lucide-react'

export type AgentId =
  | 'resume-architect'
  | 'content-polisher'
  | 'ats-optimizer'
  | 'achievement-quantifier'
  | 'skills-mapper'
  | 'format-stylist'
  | 'keyword-hunter'
  | 'career-storyteller'
  | 'grammar-guardian'
  | 'industry-expert'

export type AgentColor =
  | 'blue' | 'purple' | 'green' | 'orange' | 'cyan'
  | 'pink' | 'yellow' | 'indigo' | 'teal' | 'rose'

export interface Agent {
  id: AgentId
  name: string
  tagline: string
  icon: LucideIcon
  color: AgentColor
  systemPrompt: string
  suggestedPrompts: string[]
}
