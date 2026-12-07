import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Undo2, X } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/lib/utils'

interface UndoToastProps {
  agentName: string
  onUndo: () => void
  onDismiss: () => void
  duration?: number
}

export function UndoToast({
  agentName,
  onUndo,
  onDismiss,
  duration = 5000,
}: UndoToastProps) {
  const [progress, setProgress] = useState(100)

  useEffect(() => {
    const startTime = Date.now()
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100)
      setProgress(remaining)

      if (remaining <= 0) {
        clearInterval(interval)
        onDismiss()
      }
    }, 50)

    return () => clearInterval(interval)
  }, [duration, onDismiss])

  const handleUndo = () => {
    onUndo()
    onDismiss()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className={cn(
        'fixed bottom-6 left-1/2 -translate-x-1/2 z-50',
        'flex items-center gap-3 px-4 py-3 pr-3',
        'bg-[var(--surface)] border border-[var(--panel-border)]',
        'rounded-lg shadow-xl shadow-black/20',
        'min-w-[280px] max-w-[400px]'
      )}
    >
      {/* Progress bar at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--panel-border)] rounded-b-lg overflow-hidden">
        <motion.div
          className="h-full bg-[var(--brand)]"
          initial={{ width: '100%' }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.05, ease: 'linear' }}
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-zinc-200 truncate">
          LaTeX updated by <span className="font-medium text-white">{agentName}</span>
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleUndo}
          className="text-[var(--brand)] hover:text-white hover:bg-[var(--brand)]/20 gap-1.5"
        >
          <Undo2 className="w-3.5 h-3.5" />
          Undo
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onDismiss}
          className="h-7 w-7 text-zinc-500 hover:text-zinc-300"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    </motion.div>
  )
}

// Container component to manage toast state
interface UndoToastState {
  isVisible: boolean
  agentName: string
}

let toastState: UndoToastState = { isVisible: false, agentName: '' }
let toastSetters: ((state: UndoToastState) => void)[] = []

export function showUndoToast(agentName: string) {
  toastState = { isVisible: true, agentName }
  toastSetters.forEach((setter) => setter({ ...toastState }))
}

export function hideUndoToast() {
  toastState = { isVisible: false, agentName: '' }
  toastSetters.forEach((setter) => setter({ ...toastState }))
}

export function UndoToastContainer() {
  const [state, setState] = useState<UndoToastState>(toastState)
  const { undo } = useResumeStoreUndo()

  useEffect(() => {
    toastSetters.push(setState)
    return () => {
      toastSetters = toastSetters.filter((s) => s !== setState)
    }
  }, [])

  return (
    <AnimatePresence>
      {state.isVisible && (
        <UndoToast
          agentName={state.agentName}
          onUndo={undo}
          onDismiss={hideUndoToast}
        />
      )}
    </AnimatePresence>
  )
}

// Import within the file to avoid circular dependencies
import { useResumeStore } from '@/store/useResumeStore'

function useResumeStoreUndo() {
  const undo = useResumeStore((state) => state.undo)
  return { undo }
}
