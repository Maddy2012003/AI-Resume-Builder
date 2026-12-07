import { AnimatePresence, motion } from 'framer-motion'
import { LandingPage } from '@/components/landing/LandingPage'
import { TemplateSelection } from '@/components/onboarding/TemplateSelection'
import { DataImportHub } from '@/components/onboarding/DataImportHub'
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout'
import { useOnboardingStore } from '@/store/useOnboardingStore'
import { useResumeStore } from '@/store/useResumeStore'
import { useUIStore } from '@/store/useUIStore'

const pageVariants = {
  initial: { opacity: 0, x: 20 },
  enter: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
}

export function AppRouter() {
  const { completeOnboarding } = useOnboardingStore()
  const { loadTemplate, templates } = useResumeStore()
  const { currentScreen, setCurrentScreen } = useUIStore()

  // Handle template selection
  const handleTemplateSelect = (templateId: string) => {
    // Find and load the selected template
    const template = templates.find((t) => t.filename.toLowerCase().includes(templateId))
    if (template) {
      loadTemplate(template)
    }
    setCurrentScreen('import')
  }

  // Handle import completion
  const handleImportComplete = () => {
    completeOnboarding()
    localStorage.setItem('resumeai_visited', 'true')
    setCurrentScreen('workspace')
  }

  // Handle skip actions
  const handleSkipToWorkspace = () => {
    completeOnboarding()
    localStorage.setItem('resumeai_visited', 'true')
    setCurrentScreen('workspace')
  }

  return (
    <AnimatePresence mode="wait">
      {currentScreen === 'landing' && (
        <motion.div
          key="landing"
          variants={pageVariants}
          initial="initial"
          animate="enter"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          <LandingPage
            onGetStarted={() => setCurrentScreen('template')}
            onWatchDemo={() => {
              // Could open a demo video modal
              console.log('Watch demo clicked')
            }}
          />
        </motion.div>
      )}

      {currentScreen === 'template' && (
        <motion.div
          key="template"
          variants={pageVariants}
          initial="initial"
          animate="enter"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          <TemplateSelection
            onSelect={handleTemplateSelect}
            onSkip={handleSkipToWorkspace}
          />
        </motion.div>
      )}

      {currentScreen === 'import' && (
        <motion.div
          key="import"
          variants={pageVariants}
          initial="initial"
          animate="enter"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          <DataImportHub
            onContinue={handleImportComplete}
            onSkip={handleSkipToWorkspace}
          />
        </motion.div>
      )}

      {currentScreen === 'workspace' && (
        <motion.div
          key="workspace"
          variants={pageVariants}
          initial="initial"
          animate="enter"
          exit="exit"
          transition={{ duration: 0.3 }}
          className="h-screen"
        >
          <WorkspaceLayout />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
