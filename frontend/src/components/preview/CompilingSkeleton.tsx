import { motion } from 'framer-motion'

export function CompilingSkeleton() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4">
      <div className="relative w-[160px] h-[200px] rounded-lg overflow-hidden bg-[var(--surface)] border border-[var(--panel-border)]">
        {/* Shimmer */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        />
        {/* Fake lines */}
        <div className="p-4 space-y-2">
          {[80, 60, 70, 50, 65, 55, 70, 45].map((w, i) => (
            <div
              key={i}
              className="h-1.5 rounded-full bg-white/5"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
      </div>
      <p className="text-xs text-zinc-400">Compiling LaTeX…</p>
    </div>
  )
}
