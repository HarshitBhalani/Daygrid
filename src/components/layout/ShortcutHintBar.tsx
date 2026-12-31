import { AnimatePresence, motion } from 'framer-motion';

interface ShortcutHintBarProps {
  visible: boolean;
}

const HINTS: { keys: string; label: string }[] = [
  { keys: 'Ctrl+K', label: 'Palette' },
  { keys: 'T', label: 'Today' },
  { keys: 'W', label: 'Week' },
  { keys: 'V', label: 'Vision' },
  { keys: 'Y', label: 'Year' },
  { keys: 'N', label: 'New' },
  { keys: 'Alt+T', label: 'Real today' },
  { keys: 'Alt+S', label: 'Sky' },
  { keys: 'Alt+M', label: 'Chimes' },
  { keys: 'Alt+,', label: 'Settings' },
  { keys: 'Alt+Z', label: 'Undo' },
];

/**
 * Compact bottom floating shortcut hint popup.
 * Appears for ~2.5s when Ctrl/Cmd is pressed on desktop.
 */
export function ShortcutHintBar({ visible }: ShortcutHintBarProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center px-4 sm:flex">
      <AnimatePresence mode="wait">
        {visible && (
          <motion.div
            key="shortcut-hint"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-2xl border border-[var(--accent)]/35 bg-[#131613]/95 px-4 py-2.5 shadow-2xl shadow-black/70 backdrop-blur-xl"
          >
            {HINTS.map((h) => (
              <span
                key={h.keys}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#c8cec8]"
              >
                <kbd className="rounded-md border border-white/15 bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                  {h.keys}
                </kbd>
                <span>{h.label}</span>
              </span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
