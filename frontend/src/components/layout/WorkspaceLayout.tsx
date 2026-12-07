import { useState, useMemo, useCallback } from 'react'
import { Panel, Group, Separator } from 'react-resizable-panels'
import { FileText, Target, Search, LayoutTemplate } from 'lucide-react'
import { Sidebar, type SidebarTab } from './Sidebar'
import { TopBar } from './TopBar'
import { StatusBar } from './StatusBar'
import { ChatPanel } from '@/components/chat/ChatPanel'
import { EditorPanel } from '@/components/editor/EditorPanel'
import { PreviewPanel } from '@/components/preview/PreviewPanel'
import { ProfilePanel } from '@/components/profile/ProfilePanel'
import { AgentModal } from '@/components/chat/AgentModal'
import { ExportModal } from '@/components/export/ExportModal'
import { JobDescriptionModal } from '@/components/job/JobDescriptionModal'
import { ResumeScore, type ResumeScoreData } from '@/components/analytics/ResumeScore'
import { ApiKeyDialog } from '@/components/ApiKeyDialog'
import { UndoToastContainer } from '@/components/ui/undo-toast'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { useUIStore } from '@/store/useUIStore'
import { useProfileStore } from '@/store/useProfileStore'
import { useTemplates } from '@/hooks/useTemplates'
import { useCompile } from '@/hooks/useCompile'

export function WorkspaceLayout() {
  const { activeTab, setActiveTab } = useUIStore()
  const { isProfileOpen, setProfileOpen } = useProfileStore()
  const [agentModalOpen, setAgentModalOpen] = useState(false)
  const [exportModalOpen, setExportModalOpen] = useState(false)
  const [jobModalOpen, setJobModalOpen] = useState(false)
  const [showScorePanel, setShowScorePanel] = useState(false)
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('chat')

  // Bootstrap
  useTemplates()
  useCompile()

  // Mock score data - in production, this would come from AI analysis
  const mockScoreData: ResumeScoreData = useMemo(() => ({
    overallScore: 87,
    categories: [
      { id: 'content', label: 'Content Quality', score: 92, icon: FileText, description: 'Strong action verbs and achievements' },
      { id: 'keywords', label: 'Keyword Match', score: 78, icon: Target, description: 'Good but missing some industry terms' },
      { id: 'ats', label: 'ATS Compatibility', score: 95, icon: Search, description: 'Excellent formatting for ATS' },
      { id: 'format', label: 'Format & Layout', score: 85, icon: LayoutTemplate, description: 'Clean structure, minor spacing issues' },
    ],
    keywords: [
      { text: 'TypeScript', found: true },
      { text: 'React', found: true },
      { text: 'Python', found: true },
      { text: 'Machine Learning', found: false },
      { text: 'Leadership', found: true },
      { text: 'Agile', found: false },
    ],
    suggestions: [
      { id: '1', text: 'Add quantifiable metrics to your achievements', priority: 'high' },
      { id: '2', text: 'Include keywords: Machine Learning, Agile', priority: 'high' },
      { id: '3', text: 'Consider adding a skills section', priority: 'medium' },
    ],
  }), [])

  const handleSidebarTabChange = (tab: SidebarTab) => {
    setSidebarTab(tab)

    // Handle special tabs
    if (tab === 'chat' || tab === 'editor') {
      setActiveTab(tab)
      setProfileOpen(false)
      setShowScorePanel(false)
    } else if (tab === 'export') {
      setExportModalOpen(true)
    } else if (tab === 'score') {
      setShowScorePanel(true)
      setProfileOpen(false)
    } else if (tab === 'job') {
      setJobModalOpen(true)
    }
  }

  // Error handler for logging (could be extended to send to error tracking service)
  const handleError = useCallback((error: Error, errorInfo: React.ErrorInfo) => {
    console.error('Panel error:', error, errorInfo)
    // Could integrate with error tracking service here (e.g., Sentry)
  }, [])

  const renderLeftPanel = () => {
    if (showScorePanel) {
      return (
        <ResumeScore
          data={mockScoreData}
          onClose={() => { setShowScorePanel(false); setSidebarTab('chat') }}
          className="h-full"
        />
      )
    }
    if (isProfileOpen) return <ProfilePanel />
    if (activeTab === 'chat') return <ChatPanel />
    return <EditorPanel />
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-base)]">
      {/* Skip to main content link for keyboard navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--brand)] focus:text-white focus:rounded-md focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Sidebar */}
      <Sidebar
        activeTab={sidebarTab}
        onTabChange={handleSidebarTabChange}
        onOpenAgents={() => setAgentModalOpen(true)}
        onOpenProfile={() => setProfileOpen(!isProfileOpen)}
        resumeScore={87}
      />

      {/* Main content */}
      <main id="main-content" className="flex-1 flex flex-col overflow-hidden">
        <TopBar />

        <Group orientation="horizontal" className="flex-1">
          {/* Left panel: Chat/Editor */}
          <Panel id="left-panel" defaultSize="44%" minSize="20%" maxSize="70%">
            <div className="h-full flex flex-col">
              {/* Tab switcher */}
              <div className="flex items-center border-b border-[var(--panel-border)] bg-[var(--editor-bg)] shrink-0 px-1">
                <TabButton
                  label="AI Chat"
                  active={activeTab === 'chat' && !isProfileOpen && !showScorePanel}
                  onClick={() => { setProfileOpen(false); setShowScorePanel(false); setActiveTab('chat'); setSidebarTab('chat') }}
                />
                <TabButton
                  label="LaTeX Editor"
                  active={activeTab === 'editor' && !isProfileOpen && !showScorePanel}
                  onClick={() => { setProfileOpen(false); setShowScorePanel(false); setActiveTab('editor'); setSidebarTab('editor') }}
                />
                {isProfileOpen && (
                  <TabButton
                    label="Profile"
                    active={true}
                    onClick={() => {}}
                  />
                )}
                {showScorePanel && (
                  <TabButton
                    label="Resume Score"
                    active={true}
                    onClick={() => {}}
                  />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 overflow-hidden">
                <ErrorBoundary onError={handleError}>
                  {renderLeftPanel()}
                </ErrorBoundary>
              </div>
            </div>
          </Panel>

          {/* Resize handle */}
          <Separator className="w-2 bg-[var(--panel-border)] hover:bg-[var(--brand)] active:bg-[var(--brand)] transition-colors data-[resize-handle-state=drag]:bg-[var(--brand)] data-[resize-handle-state=hover]:bg-[var(--brand)]/70" />

          {/* Right panel: Preview */}
          <Panel id="right-panel" defaultSize="56%" minSize="20%">
            <ErrorBoundary onError={handleError}>
              <PreviewPanel />
            </ErrorBoundary>
          </Panel>
        </Group>

        <StatusBar />
      </main>

      {/* Modals */}
      <AgentModal open={agentModalOpen} onOpenChange={setAgentModalOpen} />
      <ExportModal open={exportModalOpen} onOpenChange={setExportModalOpen} />
      <JobDescriptionModal open={jobModalOpen} onOpenChange={setJobModalOpen} />
      <ApiKeyDialog />

      {/* Undo toast for AI-applied LaTeX changes */}
      <UndoToastContainer />
    </div>
  )
}

function TabButton({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2.5 text-xs font-medium transition-colors border-b-2 -mb-px ${
        active
          ? 'text-white border-[var(--brand)]'
          : 'text-zinc-400 border-transparent hover:text-zinc-300'
      }`}
    >
      {label}
    </button>
  )
}
