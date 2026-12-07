import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface UserProfile {
  fullName: string
  email: string
  phone: string
  location: string
  linkedin: string
  github: string
  website: string
  summary: string
  experience: string   // freeform: company, role, dates, bullets
  education: string    // freeform: degrees, institutions
  skills: string       // comma-separated or freeform
  projects: string     // freeform: project name, description, tech
  certifications: string
  languages: string
  extraNotes: string   // anything else — target role, salary, preferences
  existingResume: string  // raw paste of current/old resume
}

const EMPTY: UserProfile = {
  fullName: '', email: '', phone: '', location: '',
  linkedin: '', github: '', website: '',
  summary: '', experience: '', education: '',
  skills: '', projects: '', certifications: '',
  languages: '', extraNotes: '', existingResume: '',
}

interface ProfileStore {
  profile: UserProfile
  isProfileOpen: boolean
  setProfile: (p: Partial<UserProfile>) => void
  setProfileOpen: (v: boolean) => void
  hasProfile: () => boolean
  toContextString: () => string
}

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set, get) => ({
      profile: EMPTY,
      isProfileOpen: false,

      setProfile: (p) =>
        set((s) => ({ profile: { ...s.profile, ...p } })),

      setProfileOpen: (isProfileOpen) => set({ isProfileOpen }),

      hasProfile: () => {
        const p = get().profile
        return Object.values(p).some((v) => v.trim().length > 0)
      },

      toContextString: () => {
        const p = get().profile
        const lines: string[] = []
        if (p.fullName)        lines.push(`Name: ${p.fullName}`)
        if (p.email)           lines.push(`Email: ${p.email}`)
        if (p.phone)           lines.push(`Phone: ${p.phone}`)
        if (p.location)        lines.push(`Location: ${p.location}`)
        if (p.linkedin)        lines.push(`LinkedIn: ${p.linkedin}`)
        if (p.github)          lines.push(`GitHub: ${p.github}`)
        if (p.website)         lines.push(`Website: ${p.website}`)
        if (p.summary)         lines.push(`\nProfessional Summary:\n${p.summary}`)
        if (p.experience)      lines.push(`\nWork Experience:\n${p.experience}`)
        if (p.education)       lines.push(`\nEducation:\n${p.education}`)
        if (p.skills)          lines.push(`\nSkills:\n${p.skills}`)
        if (p.projects)        lines.push(`\nProjects:\n${p.projects}`)
        if (p.certifications)  lines.push(`\nCertifications:\n${p.certifications}`)
        if (p.languages)       lines.push(`\nLanguages:\n${p.languages}`)
        if (p.extraNotes)       lines.push(`\nAdditional Notes / Target Role:\n${p.extraNotes}`)
        if (p.existingResume)  lines.push(`\nEXISTING RESUME (use as reference):\n${p.existingResume}`)
        return lines.join('\n')
      },
    }),
    { name: 'resumeai_profile' }
  )
)
