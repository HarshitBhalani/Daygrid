import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Sparkles, Sun, X } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';

export function NotificationToast() {
  const toast = usePlannerStore((s) => s.toast);
  const dismissToast = usePlannerStore((s) => s.dismissToast);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 sm:bottom-6">
      <AnimatePresence mode="wait" initial={false}>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-[var(--accent)]/35 bg-[#161916]/95 px-4 py-3.5 shadow-2xl shadow-black/60 backdrop-blur-xl"
          >
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
              {toast.kind === 'celebration' ? (
                <Sparkles className="h-4 w-4" />
              ) : toast.kind === 'sunrise' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Bell className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">{toast.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#a7ada7]">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="rounded-full p-1 text-[#7d847d] transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
