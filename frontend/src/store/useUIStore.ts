import { create } from 'zustand'

type ActiveTab = 'chat' | 'editor'
export type AppScreen = 'landing' | 'template' | 'import' | 'workspace'

interface UIStore {
  activeTab: ActiveTab
  isAgentPaletteOpen: boolean
  isApiKeyDialogOpen: boolean
  editorFontSize: number
  pdfZoom: number
  pdfPage: number
  pdfTotalPages: number
  suggestedPrompt: string | null  // For passing suggested prompts to ChatInput
  currentScreen: AppScreen

  setActiveTab: (tab: ActiveTab) => void
  toggleAgentPalette: () => void
  setApiKeyDialogOpen: (v: boolean) => void
  setEditorFontSize: (size: number) => void
  setPdfZoom: (zoom: number) => void
  setPdfPage: (page: number) => void
  setPdfTotalPages: (total: number) => void
  setSuggestedPrompt: (prompt: string | null) => void
  setCurrentScreen: (screen: AppScreen) => void
  navigateToLanding: () => void
}

const getInitialScreen = (): AppScreen => {
  const hasVisited = localStorage.getItem('resumeai_visited')
  if (hasVisited) {
    return 'workspace'
  }
  return 'landing'
}

export const useUIStore = create<UIStore>((set) => ({
  activeTab: 'chat',
  isAgentPaletteOpen: false,
  isApiKeyDialogOpen: false,
  editorFontSize: 13,
  pdfZoom: 1.2,
  pdfPage: 1,
  pdfTotalPages: 1,
  suggestedPrompt: null,
  currentScreen: getInitialScreen(),

  setActiveTab: (activeTab) => set({ activeTab }),
  toggleAgentPalette: () =>
    set((s) => ({ isAgentPaletteOpen: !s.isAgentPaletteOpen })),
  setApiKeyDialogOpen: (isApiKeyDialogOpen) => set({ isApiKeyDialogOpen }),
  setEditorFontSize: (editorFontSize) => set({ editorFontSize }),
  setPdfZoom: (pdfZoom) => set({ pdfZoom }),
  setPdfPage: (pdfPage) => set({ pdfPage }),
  setPdfTotalPages: (pdfTotalPages) => set({ pdfTotalPages }),
  setSuggestedPrompt: (suggestedPrompt) => set({ suggestedPrompt }),
  setCurrentScreen: (currentScreen) => set({ currentScreen }),
  navigateToLanding: () => set({ currentScreen: 'landing' }),
}))
