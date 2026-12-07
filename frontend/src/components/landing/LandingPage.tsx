import { motion } from 'framer-motion'
import { FileText, Play, ArrowRight, Sparkles, Target, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface LandingPageProps {
  onGetStarted: () => void
  onWatchDemo?: () => void
}

export function LandingPage({ onGetStarted, onWatchDemo }: LandingPageProps) {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: 'linear-gradient(135deg, #0a0a0f 0%, #12121a 50%, #0f0f18 100%)',
      }}
    >
      {/* Navigation */}
      <nav className="flex items-center justify-between px-12 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-[#aa3bff] to-[#6366f1]">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-white tracking-tight text-lg">
            Resume<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#aa3bff] to-[#6366f1]">AI</span>
          </span>
        </div>

        <div className="flex items-center gap-8">
          <a href="#features" className="text-sm text-zinc-400 hover:text-white transition-colors">Features</a>
          <a href="#templates" className="text-sm text-zinc-400 hover:text-white transition-colors">Templates</a>
          <a href="#pricing" className="text-sm text-zinc-400 hover:text-white transition-colors">Pricing</a>
          <Button variant="outline" size="sm" className="text-sm border-zinc-700 hover:bg-zinc-800">
            Sign In
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="flex-1 flex items-center px-12 py-12">
        <div className="flex items-center gap-16 w-full max-w-7xl mx-auto">
          {/* Left: Content */}
          <div className="flex-1 max-w-xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#aa3bff]/10 border border-[#aa3bff]/20 mb-6">
                <Sparkles className="w-3.5 h-3.5 text-[#aa3bff]" />
                <span className="text-xs font-medium text-[#aa3bff]">AI-Powered Resume Builder</span>
              </div>

              {/* Headline */}
              <h1 className="text-5xl font-bold text-white leading-tight mb-4">
                Build resumes that{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#aa3bff] via-[#6366f1] to-[#38bdf8]">
                  get you hired.
                </span>
              </h1>

              {/* Subheadline */}
              <p className="text-lg text-zinc-400 mb-8 leading-relaxed">
                10 specialized AI agents work together to craft, optimize, and perfect your resume.
                Real-time LaTeX editing with instant PDF preview.
              </p>

              {/* CTA Buttons */}
              <div className="flex items-center gap-4">
                <Button
                  onClick={onGetStarted}
                  className="bg-gradient-to-r from-[#aa3bff] to-[#6366f1] hover:opacity-90 text-white px-6 py-5 text-sm font-medium rounded-xl"
                >
                  Start Building Free
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <Button
                  variant="outline"
                  onClick={onWatchDemo}
                  className="border-zinc-700 hover:bg-zinc-800 text-white px-6 py-5 text-sm font-medium rounded-xl"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Watch Demo
                </Button>
              </div>
            </motion.div>
          </div>

          {/* Right: App Preview */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex-1"
          >
            <div
              className="rounded-2xl overflow-hidden border border-zinc-800/50"
              style={{
                boxShadow: '0 0 80px rgba(99, 102, 241, 0.15), 0 0 40px rgba(170, 59, 255, 0.1)',
              }}
            >
              {/* Window chrome */}
              <div className="flex items-center gap-2 px-4 py-3 bg-[#12121a] border-b border-zinc-800">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                  <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                  <div className="w-3 h-3 rounded-full bg-[#27ca3f]" />
                </div>
                <div className="flex-1 flex items-center justify-center">
                  <span className="text-xs text-zinc-400">ResumeAI Editor</span>
                </div>
              </div>

              {/* Preview content */}
              <div className="flex bg-[#0a0a0f]">
                {/* Left: Agent list */}
                <div className="w-48 p-3 border-r border-zinc-800/50">
                  <div className="text-[10px] text-zinc-400 mb-2">AI Agents</div>
                  {[
                    { name: 'ATS Optimizer', color: '#22c55e', active: true },
                    { name: 'Content Polisher', color: '#f97316', active: false },
                    { name: 'Quantifier', color: '#6366f1', active: false },
                  ].map((agent) => (
                    <div
                      key={agent.name}
                      className={`flex items-center gap-2 px-2 py-1.5 rounded-lg mb-1 ${
                        agent.active ? 'bg-[#aa3bff]/10 border border-[#aa3bff]/30' : 'hover:bg-zinc-800/50'
                      }`}
                    >
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: agent.color }}
                      />
                      <span className={`text-[10px] ${agent.active ? 'text-white' : 'text-zinc-400'}`}>
                        {agent.name}
                      </span>
                    </div>
                  ))}

                  {/* Chat bubble */}
                  <div className="mt-3 p-2 rounded-lg bg-[#aa3bff]/10 border border-[#aa3bff]/20">
                    <p className="text-[9px] text-zinc-300 leading-relaxed">
                      "I'll optimize your resume for fintech roles, adding quantifiable metrics..."
                    </p>
                  </div>
                </div>

                {/* Right: Resume preview */}
                <div className="flex-1 p-4 flex items-center justify-center">
                  <div className="w-full max-w-[200px] bg-white rounded-lg shadow-xl p-4">
                    <div className="text-center mb-3">
                      <div className="text-sm font-bold text-gray-900">JOHN DOE</div>
                      <div className="text-[8px] text-gray-500">Senior Software Engineer</div>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <div className="text-[7px] font-bold text-gray-700 border-b border-gray-200 pb-0.5 mb-1">
                          PROFESSIONAL SUMMARY
                        </div>
                        <div className="h-2 bg-gray-100 rounded w-full mb-0.5" />
                        <div className="h-2 bg-gray-100 rounded w-4/5" />
                      </div>
                      <div>
                        <div className="text-[7px] font-bold text-gray-700 border-b border-gray-200 pb-0.5 mb-1">
                          EXPERIENCE
                        </div>
                        <div className="h-2 bg-gray-100 rounded w-full mb-0.5" />
                        <div className="h-2 bg-gray-100 rounded w-5/6 mb-0.5" />
                        <div className="h-2 bg-gray-100 rounded w-4/5" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Feature highlights */}
      <div className="px-12 py-8 border-t border-zinc-800/50">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-16">
          {[
            { icon: Sparkles, label: '10+ AI Agents', desc: 'Specialized for every aspect' },
            { icon: Zap, label: 'Real-time Preview', desc: 'Instant PDF compilation' },
            { icon: Target, label: 'ATS Optimized', desc: 'Beat applicant tracking' },
          ].map((feature) => (
            <div key={feature.label} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-zinc-800/50 flex items-center justify-center">
                <feature.icon className="w-5 h-5 text-[#aa3bff]" />
              </div>
              <div>
                <div className="text-sm font-medium text-white">{feature.label}</div>
                <div className="text-xs text-zinc-400">{feature.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
