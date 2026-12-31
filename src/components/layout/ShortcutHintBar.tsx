import { AnimatePresence, motion } from 'framer-motion';

export type ArmedChord = 'alt' | 'mod' | null;

interface ShortcutHintBarProps {
  chord: ArmedChord;
  chordSeq: number;
}

const ALT_KEYS: { key: string; label: string }[] = [
  { key: 'T', label: 'Today' },
  { key: 'S', label: 'Sky' },
  { key: 'M', label: 'Chimes' },
  { key: ',', label: 'Settings' },
  { key: 'Z', label: 'Undo' },
];

const MOD_KEYS: { key: string; label: string }[] = [
  { key: 'K', label: 'Palette' },
];

/**
 * VS Code-style chord waiting popup.
 * Appears for 2 seconds when Alt or Ctrl/Cmd is tapped, waiting for the
 * next key without requiring simultaneous press timing.
 */
export function ShortcutHintBar({ chord, chordSeq }: ShortcutHintBarProps) {
  const isMac =
    typeof navigator !== 'undefined' && /mac/i.test(navigator.platform);
  const leaderLabel = chord === 'alt' ? (isMac ? 'Option' : 'Alt') : isMac ? 'Cmd' : 'Ctrl';
  const keys = chord === 'alt' ? ALT_KEYS : MOD_KEYS;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center px-4 sm:flex">
      <AnimatePresence mode="wait">
        {chord && (
          <motion.div
            key={`${chord}-${chordSeq}`}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="overflow-hidden rounded-2xl border border-[var(--accent)]/40 bg-[#131613]/95 shadow-2xl shadow-black/70 backdrop-blur-xl"
          >
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 px-4 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white">
                <kbd className="rounded-md bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--accent-text)]">
                  {leaderLabel}
                </kbd>
                <span className="text-[#a6aca6]">waiting for next key...</span>
              </span>

              <span className="h-3.5 w-px bg-white/15" />

              {keys.map((k) => (
                <span
                  key={k.key}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#d2d7d2]"
                >
                  <kbd className="rounded-md border border-white/15 bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                    {k.key}
                  </kbd>
                  <span>{k.label}</span>
                </span>
              ))}
            </div>

            {/* 2-second visual countdown bar */}
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 2, ease: 'linear' }}
              style={{ transformOrigin: 'left center' }}
              className="h-[2px] w-full bg-[var(--accent)]"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
