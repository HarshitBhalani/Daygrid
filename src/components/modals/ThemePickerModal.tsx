import { AnimatePresence, motion } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { SKY_THEMES } from '../../data/themes';
import { usePlannerStore } from '../../store/usePlannerStore';
import { SkyLandscape } from '../layout/SkyLandscape';

interface ThemePickerModalProps {
  open: boolean;
  onClose: () => void;
}

export function ThemePickerModal({ open, onClose }: ThemePickerModalProps) {
  const themeId = usePlannerStore((s) => s.themeId);
  const autoMonthlySky = usePlannerStore((s) => s.autoMonthlySky);
  const setTheme = usePlannerStore((s) => s.setTheme);
  const setAutoMonthlySky = usePlannerStore((s) => s.setAutoMonthlySky);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 360 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/10 bg-[#141614] p-5 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">Pick your sky</h2>
                <p className="text-xs text-[#8f958f]">
                  Ten moods — switch anytime. Starts in Lime.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close theme picker"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent)]/60 bg-[#1b1e1b] text-white transition hover:bg-[var(--accent-soft)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setAutoMonthlySky(!autoMonthlySky)}
              className={`mb-4 flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                autoMonthlySky
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-white/10 bg-[#1c1f1c] hover:border-white/25'
              }`}
            >
              <div>
                <p className="text-sm font-bold text-white">Auto wallpaper by month</p>
                <p className="text-[11px] text-[#9ea49e]">
                  Changes the Today sky automatically every month (Jan–Dec)
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  autoMonthlySky
                    ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'bg-white/10 text-[#b5bbb5]'
                }`}
              >
                {autoMonthlySky ? 'ON' : 'OFF'}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              {SKY_THEMES.map((theme, idx) => {
                const selected = theme.id === themeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setTheme(theme.id)}
                    className={`group overflow-hidden rounded-2xl border text-left transition active:scale-[0.98] ${
                      selected
                        ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/35'
                        : 'border-white/10 hover:border-white/25'
                    } ${idx === 0 ? 'col-span-2' : ''}`}
                  >
                    <div
                      className={`relative w-full overflow-hidden ${
                        idx === 0 ? 'h-28' : 'h-20'
                      }`}
                    >
                      <SkyLandscape theme={theme} compact={idx !== 0} />
                      {selected && (
                        <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-text)] shadow">
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between bg-[#1c1f1c] px-3 py-2">
                      <span className="flex items-center gap-2 text-xs font-semibold text-white">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: theme.swatch }}
                        />
                        {theme.name}
                      </span>
                      {selected && (
                        <span className="text-[11px] font-semibold text-[var(--accent)]">
                          Active
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
