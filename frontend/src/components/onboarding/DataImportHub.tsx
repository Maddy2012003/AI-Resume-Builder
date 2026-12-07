import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  FileText, GitBranch, UserCircle, Code2, Trophy, BookOpen,
  Globe, GraduationCap, Award, Upload, Link, CheckCircle2,
  Loader2, AlertCircle, ArrowRight, X
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useOnboardingStore, type DataSource } from '@/store/useOnboardingStore'
import { useProfileStore } from '@/store/useProfileStore'
import { cn } from '@/lib/utils'

interface DataSourceConfig {
  id: DataSource
  name: string
  description: string
  icon: React.ElementType
  color: string
  inputType: 'file' | 'link' | 'text'
  placeholder?: string
  accept?: string
}

const DATA_SOURCES: DataSourceConfig[] = [
  {
    id: 'resume',
    name: 'Upload Current Resume',
    description: 'PDF, DOCX, or plain text',
    icon: FileText,
    color: '#6366f1',
    inputType: 'file',
    accept: '.pdf,.docx,.doc,.txt',
  },
  {
    id: 'github',
    name: 'Connect GitHub',
    description: 'Fetch repos, languages, contributions',
    icon: GitBranch,
    color: '#ffffff',
    inputType: 'link',
    placeholder: 'github.com/username',
  },
  {
    id: 'linkedin',
    name: 'Connect LinkedIn',
    description: 'Import experience, education, skills',
    icon: UserCircle,
    color: '#0a66c2',
    inputType: 'link',
    placeholder: 'linkedin.com/in/username',
  },
  {
    id: 'leetcode',
    name: 'LeetCode Profile',
    description: 'Problems solved, rating, contests',
    icon: Code2,
    color: '#ffa116',
    inputType: 'link',
    placeholder: 'leetcode.com/username',
  },
  {
    id: 'codechef',
    name: 'CodeChef Profile',
    description: 'Rating, stars, competitions',
    icon: Trophy,
    color: '#5b4638',
    inputType: 'link',
    placeholder: 'codechef.com/users/username',
  },
  {
    id: 'gfg',
    name: 'GeeksforGeeks',
    description: 'Coding score, articles written',
    icon: Code2,
    color: '#2f8d46',
    inputType: 'link',
    placeholder: 'geeksforgeeks.org/user/username',
  },
  {
    id: 'medium',
    name: 'Tech Blog / Medium',
    description: 'Articles, publications, followers',
    icon: BookOpen,
    color: '#000000',
    inputType: 'link',
    placeholder: 'medium.com/@username',
  },
  {
    id: 'portfolio',
    name: 'Portfolio Website',
    description: 'Personal site, projects showcase',
    icon: Globe,
    color: '#8b5cf6',
    inputType: 'link',
    placeholder: 'yoursite.com',
  },
  {
    id: 'research',
    name: 'Research Papers',
    description: 'Google Scholar, arXiv, publications',
    icon: GraduationCap,
    color: '#4285f4',
    inputType: 'link',
    placeholder: 'scholar.google.com/citations?user=...',
  },
  {
    id: 'certifications',
    name: 'Certifications',
    description: 'AWS, Google Cloud, Coursera, etc.',
    icon: Award,
    color: '#22c55e',
    inputType: 'text',
    placeholder: 'Paste certification details or verification links...',
  },
]

interface SourceCardProps {
  config: DataSourceConfig
  onConnect: (id: DataSource, value: string | File) => void
}

function SourceCard({ config, onConnect }: SourceCardProps) {
  const { sources } = useOnboardingStore()
  const source = sources[config.id]
  const [inputValue, setInputValue] = useState('')
  const [showInput, setShowInput] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const Icon = config.icon
  const isConnected = source.status === 'done'
  const isLoading = source.status === 'connecting' || source.status === 'parsing'
  const hasError = source.status === 'error'

  const handleSubmit = () => {
    if (inputValue.trim()) {
      onConnect(config.id, inputValue.trim())
      setShowInput(false)
      setInputValue('')
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onConnect(config.id, file)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'relative rounded-xl border p-4 transition-all duration-200',
        isConnected
          ? 'border-green-500/30 bg-green-500/5'
          : hasError
          ? 'border-red-500/30 bg-red-500/5'
          : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-900'
      )}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${config.color}15` }}
        >
          <Icon className="w-5 h-5" style={{ color: config.color }} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium text-white">{config.name}</h3>
            {isConnected && <CheckCircle2 className="w-4 h-4 text-green-500" />}
            {isLoading && <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />}
            {hasError && <AlertCircle className="w-4 h-4 text-red-500" />}
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">{config.description}</p>

          {hasError && source.error && (
            <p className="text-xs text-red-400 mt-1">{source.error}</p>
          )}

          {/* Input area */}
          {showInput && !isConnected && (
            <div className="mt-3 flex gap-2">
              {config.inputType === 'text' ? (
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={config.placeholder}
                  rows={3}
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 resize-none"
                />
              ) : (
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={config.placeholder}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
                />
              )}
              <Button
                size="sm"
                onClick={handleSubmit}
                className="bg-indigo-600 hover:bg-indigo-500 text-xs px-3"
              >
                Add
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowInput(false)}
                className="text-zinc-400 hover:text-white px-2"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>

        {/* Action button */}
        {!showInput && !isLoading && (
          <div className="shrink-0">
            {config.inputType === 'file' ? (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={config.accept}
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  size="sm"
                  variant={isConnected ? 'outline' : 'default'}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    'text-xs',
                    isConnected
                      ? 'border-green-500/30 text-green-500 hover:bg-green-500/10'
                      : 'bg-indigo-600 hover:bg-indigo-500'
                  )}
                >
                  <Upload className="w-3.5 h-3.5 mr-1.5" />
                  {isConnected ? 'Replace' : 'Upload'}
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                variant={isConnected ? 'outline' : 'default'}
                onClick={() => setShowInput(true)}
                className={cn(
                  'text-xs',
                  isConnected
                    ? 'border-green-500/30 text-green-500 hover:bg-green-500/10'
                    : 'bg-indigo-600 hover:bg-indigo-500'
                )}
              >
                <Link className="w-3.5 h-3.5 mr-1.5" />
                {isConnected ? 'Update' : 'Add Link'}
              </Button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}

interface DataImportHubProps {
  onContinue: () => void
  onSkip: () => void
}

export function DataImportHub({ onContinue, onSkip }: DataImportHubProps) {
  const { sources, setSourceStatus, setSourceData, getConnectedCount } = useOnboardingStore()
  const { setProfile } = useProfileStore()

  const connectedCount = getConnectedCount()

  const handleConnect = async (id: DataSource, value: string | File) => {
    setSourceStatus(id, 'connecting')

    try {
      // Simulate API call — in production, this would hit your backend
      await new Promise((resolve) => setTimeout(resolve, 1500))

      // Mock parsed data based on source type
      let parsedData: Record<string, unknown> = {}

      if (id === 'resume' && value instanceof File) {
        // In production: POST to /parse-resume endpoint
        parsedData = {
          extracted: true,
          fileName: value.name,
          // Backend would return structured data
        }
        setProfile({ existingResume: `[Parsed from ${value.name}]` })
      } else if (id === 'github') {
        parsedData = {
          username: value,
          repos: 42,
          languages: ['TypeScript', 'Python', 'Go'],
          contributions: 1247,
        }
        setProfile({ github: String(value) })
      } else if (id === 'linkedin') {
        parsedData = { profile: value }
        setProfile({ linkedin: String(value) })
      } else if (id === 'leetcode') {
        parsedData = {
          username: value,
          problemsSolved: 523,
          rating: 1847,
          contests: 15,
        }
      } else if (id === 'portfolio') {
        parsedData = { url: value }
        setProfile({ website: String(value) })
      }

      setSourceData(id, parsedData)
    } catch (err) {
      setSourceStatus(id, 'error', err instanceof Error ? err.message : 'Failed to connect')
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      {/* Header */}
      <div className="border-b border-zinc-800 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">R</span>
            </div>
            <span className="text-white font-semibold">ResumeAI</span>
          </div>

          {/* Progress steps */}
          <div className="flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 text-indigo-400">
              <span className="w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[10px] font-bold">1</span>
              Import Data
            </span>
            <div className="w-8 h-px bg-zinc-700" />
            <span className="flex items-center gap-1.5 text-zinc-400">
              <span className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-[10px]">2</span>
              Review Profile
            </span>
            <div className="w-8 h-px bg-zinc-700" />
            <span className="flex items-center gap-1.5 text-zinc-400">
              <span className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-[10px]">3</span>
              Build Resume
            </span>
          </div>

          <Button variant="ghost" onClick={onSkip} className="text-zinc-400 text-xs">
            Skip for now
          </Button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto py-8 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Title */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">
              Let's build your profile
            </h1>
            <p className="text-zinc-400 text-sm max-w-lg mx-auto">
              Connect your accounts and upload your data. We'll extract everything to create your perfect resume.
            </p>
          </div>

          {/* Source grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
            {DATA_SOURCES.map((config) => (
              <SourceCard key={config.id} config={config} onConnect={handleConnect} />
            ))}
          </div>

          {/* Continue button */}
          <div className="flex items-center justify-center gap-4">
            <Button
              onClick={onContinue}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6"
            >
              Continue to Profile Review
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            {connectedCount > 0 && (
              <span className="text-xs text-green-500">
                {connectedCount} source{connectedCount !== 1 ? 's' : ''} connected
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
