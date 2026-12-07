import { useProfileStore, type UserProfile } from '@/store/useProfileStore'
import { X, User, Briefcase, GraduationCap, Code2, FolderGit2, Award, Globe, StickyNote, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type ProfileKey = keyof UserProfile

/** Type-safe accessor for profile fields */
function getProfileField(profile: UserProfile, key: ProfileKey): string {
  return profile[key]
}

type Section = { key: ProfileKey; label: string; icon: React.ElementType; placeholder: string; rows: number }

const SECTIONS: Section[] = [
  { key: 'summary',       label: 'Professional Summary',    icon: User,        placeholder: 'A brief 2-3 sentence overview of who you are and what you bring...', rows: 4 },
  { key: 'experience',    label: 'Work Experience',          icon: Briefcase,   placeholder: 'Company · Role · Dates\n- Achievement 1\n- Achievement 2\n\nCompany · Role · Dates\n- ...', rows: 8 },
  { key: 'education',     label: 'Education',                icon: GraduationCap, placeholder: 'Degree · University · Year\nGPA, honors, relevant coursework...', rows: 4 },
  { key: 'skills',        label: 'Skills',                   icon: Code2,       placeholder: 'Languages: Python, TypeScript, Go\nFrameworks: React, FastAPI\nTools: Docker, AWS, Git', rows: 4 },
  { key: 'projects',      label: 'Projects',                 icon: FolderGit2,  placeholder: 'Project Name — Brief description, tech stack, impact\ngithub.com/you/project', rows: 5 },
  { key: 'certifications',label: 'Certifications & Awards',  icon: Award,       placeholder: 'AWS Solutions Architect (2024)\nGoogle Cloud Professional (2023)', rows: 3 },
  { key: 'languages',     label: 'Languages',                icon: Globe,       placeholder: 'English (native), Spanish (conversational)', rows: 2 },
  { key: 'extraNotes',    label: 'Target Role & Notes',      icon: StickyNote,  placeholder: 'Target role: Senior Backend Engineer\nTarget industry: Fintech\nDesired salary: $X\nAnything else the AI should know...', rows: 4 },
]

const CONTACT_FIELDS: { key: ProfileKey; label: string; placeholder: string }[] = [
  { key: 'fullName',  label: 'Full Name',  placeholder: 'John Doe' },
  { key: 'email',     label: 'Email',      placeholder: 'john@email.com' },
  { key: 'phone',     label: 'Phone',      placeholder: '+1 (555) 123-4567' },
  { key: 'location',  label: 'Location',   placeholder: 'San Francisco, CA' },
  { key: 'linkedin',  label: 'LinkedIn',   placeholder: 'linkedin.com/in/johndoe' },
  { key: 'github',    label: 'GitHub',     placeholder: 'github.com/johndoe' },
  { key: 'website',   label: 'Website',    placeholder: 'johndoe.dev' },
]

export function ProfilePanel() {
  const { profile, setProfile, setProfileOpen, hasProfile } = useProfileStore()

  return (
    <div className="flex flex-col h-full bg-[var(--editor-bg)]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--panel-border)] shrink-0">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-[var(--brand)]" />
          <span className="text-sm font-semibold text-white">My Profile</span>
          {hasProfile() && (
            <span className="text-[10px] bg-[var(--brand)]/20 text-[var(--brand)] px-1.5 py-0.5 rounded-full">
              Active
            </span>
          )}
        </div>
        <button
          onClick={() => setProfileOpen(false)}
          aria-label="Close profile panel"
          className="text-zinc-400 hover:text-zinc-300 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Description */}
      <div className="px-4 py-2.5 border-b border-[var(--panel-border)] shrink-0 bg-[var(--brand)]/5">
        <p className="text-[11px] text-zinc-400 leading-relaxed">
          Fill in your background once. Every AI agent will use this as context to build a resume tailored specifically to you.
        </p>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-5">

        {/* Existing resume paste */}
        <div className="rounded-xl border border-[var(--brand)]/20 bg-[var(--brand)]/5 p-3">
          <div className="flex items-center gap-1.5 mb-1.5">
            <FileText className="w-3.5 h-3.5 text-[var(--brand)]" />
            <label className="text-[11px] font-semibold text-[var(--brand)] uppercase tracking-wider">
              Paste Existing Resume
            </label>
          </div>
          <p className="text-[10px] text-zinc-400 mb-2">
            Drop your current resume here — agents will use it as a reference to extract and improve your content.
          </p>
          <textarea
            value={getProfileField(profile, 'existingResume')}
            onChange={(e) => setProfile({ existingResume: e.target.value })}
            placeholder={'Paste the full text of your existing resume here...\n\nJohn Doe | john@email.com | (555) 123-4567\n\nEXPERIENCE\nSoftware Engineer — Google (2020–2024)\n- Built distributed systems serving 1B+ users\n...'}
            rows={8}
            className={cn(
              'w-full bg-zinc-900/60 border border-[var(--brand)]/20 rounded-lg px-3 py-2 text-xs text-white',
              'placeholder-zinc-700 focus:outline-none focus:border-[var(--brand)]/40',
              'resize-none leading-relaxed font-mono'
            )}
          />
        </div>

        {/* Contact info grid */}
        <div>
          <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">Contact Info</p>
          <div className="grid grid-cols-2 gap-2">
            {CONTACT_FIELDS.map((f) => (
              <div key={f.key} className={f.key === 'fullName' ? 'col-span-2' : ''}>
                <label className="block text-[10px] text-zinc-400 mb-1">{f.label}</label>
                <input
                  type="text"
                  value={getProfileField(profile, f.key)}
                  onChange={(e) => setProfile({ [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  className="w-full bg-zinc-900/60 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-[var(--brand)]/40"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Freeform sections */}
        {SECTIONS.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.key}>
              <div className="flex items-center gap-1.5 mb-1.5">
                <Icon className="w-3.5 h-3.5 text-zinc-400" />
                <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                  {s.label}
                </label>
              </div>
              <textarea
                value={getProfileField(profile, s.key)}
                onChange={(e) => setProfile({ [s.key]: e.target.value })}
                placeholder={s.placeholder}
                rows={s.rows}
                className={cn(
                  'w-full bg-zinc-900/60 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white',
                  'placeholder-zinc-700 focus:outline-none focus:border-[var(--brand)]/40',
                  'resize-none leading-relaxed font-mono'
                )}
              />
            </div>
          )
        })}

        {/* Clear button */}
        <div className="pt-1 pb-4">
          <Button
            variant="outline"
            size="sm"
            className="text-xs text-red-500 border-red-500/20 hover:bg-red-500/10"
            onClick={() => {
              if (confirm('Clear all profile data?')) {
                setProfile({
                  fullName: '', email: '', phone: '', location: '',
                  linkedin: '', github: '', website: '',
                  summary: '', experience: '', education: '',
                  skills: '', projects: '', certifications: '',
                  languages: '', extraNotes: '', existingResume: '',
                })
              }
            }}
          >
            Clear Profile
          </Button>
        </div>
      </div>
    </div>
  )
}
