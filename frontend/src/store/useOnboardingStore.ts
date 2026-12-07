import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type DataSource =
  | 'resume'
  | 'github'
  | 'linkedin'
  | 'leetcode'
  | 'codechef'
  | 'gfg'
  | 'medium'
  | 'portfolio'
  | 'research'
  | 'certifications'

export type SourceStatus = 'idle' | 'connecting' | 'parsing' | 'done' | 'error'

export interface DataSourceState {
  status: SourceStatus
  data: Record<string, unknown> | null
  error: string | null
  connectedAt: Date | null
}

export interface SalaryData {
  currentSalary: number | null
  currency: string
  marketMin: number | null
  marketMax: number | null
  percentile: number | null
  skills: Array<{ name: string; impact: number }> // impact in $
  location: string | null
}

interface OnboardingStore {
  // Onboarding state
  hasCompletedOnboarding: boolean
  currentStep: number // 0: welcome, 1: import, 2: review, 3: salary, 4: template

  // Data sources
  sources: Record<DataSource, DataSourceState>

  // Salary
  salary: SalaryData

  // Actions
  setStep: (step: number) => void
  completeOnboarding: () => void
  resetOnboarding: () => void

  // Source actions
  setSourceStatus: (source: DataSource, status: SourceStatus, error?: string) => void
  setSourceData: (source: DataSource, data: Record<string, unknown>) => void
  getConnectedCount: () => number

  // Salary actions
  setSalary: (data: Partial<SalaryData>) => void
}

const EMPTY_SOURCE: DataSourceState = {
  status: 'idle',
  data: null,
  error: null,
  connectedAt: null,
}

const INITIAL_SALARY: SalaryData = {
  currentSalary: null,
  currency: 'USD',
  marketMin: null,
  marketMax: null,
  percentile: null,
  skills: [],
  location: null,
}

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set, get) => ({
      hasCompletedOnboarding: false,
      currentStep: 0,

      sources: {
        resume: EMPTY_SOURCE,
        github: EMPTY_SOURCE,
        linkedin: EMPTY_SOURCE,
        leetcode: EMPTY_SOURCE,
        codechef: EMPTY_SOURCE,
        gfg: EMPTY_SOURCE,
        medium: EMPTY_SOURCE,
        portfolio: EMPTY_SOURCE,
        research: EMPTY_SOURCE,
        certifications: EMPTY_SOURCE,
      },

      salary: INITIAL_SALARY,

      setStep: (currentStep) => set({ currentStep }),

      completeOnboarding: () => set({ hasCompletedOnboarding: true }),

      resetOnboarding: () => set({
        hasCompletedOnboarding: false,
        currentStep: 0,
        sources: {
          resume: EMPTY_SOURCE,
          github: EMPTY_SOURCE,
          linkedin: EMPTY_SOURCE,
          leetcode: EMPTY_SOURCE,
          codechef: EMPTY_SOURCE,
          gfg: EMPTY_SOURCE,
          medium: EMPTY_SOURCE,
          portfolio: EMPTY_SOURCE,
          research: EMPTY_SOURCE,
          certifications: EMPTY_SOURCE,
        },
        salary: INITIAL_SALARY,
      }),

      setSourceStatus: (source, status, error) => set((s) => ({
        sources: {
          ...s.sources,
          [source]: {
            ...s.sources[source],
            status,
            error: error ?? null,
            connectedAt: status === 'done' ? new Date() : s.sources[source].connectedAt,
          },
        },
      })),

      setSourceData: (source, data) => set((s) => ({
        sources: {
          ...s.sources,
          [source]: {
            ...s.sources[source],
            status: 'done',
            data,
            connectedAt: new Date(),
          },
        },
      })),

      getConnectedCount: () => {
        const sources = get().sources
        return Object.values(sources).filter((s) => s.status === 'done').length
      },

      setSalary: (data) => set((s) => ({
        salary: { ...s.salary, ...data },
      })),
    }),
    { name: 'resumeai_onboarding' }
  )
)
