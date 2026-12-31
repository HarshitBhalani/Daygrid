import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import { CURRENT_YEAR } from '../../utils/date';
import { usePlannerStore } from '../../store/usePlannerStore';

interface OnboardingModalProps {
  open: boolean;
  onClose: () => void;
}

export function OnboardingModal({ open, onClose }: OnboardingModalProps) {
  const startMyYear = usePlannerStore((s) => s.startMyYear);
  const [name, setName] = useState('');
  const [word, setWord] = useState('');
  const [firstGoal, setFirstGoal] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setWord('');
      setFirstGoal('');
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startMyYear(name, word || 'FOCUS', firstGoal);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <motion.form
            onSubmit={handleSubmit}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-3xl border border-white/10 bg-[#141614] p-6 shadow-2xl sm:rounded-3xl"
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                  <Sparkles className="h-3.5 w-3.5" /> Start fresh
                </p>
                <h2 className="font-display text-3xl font-black uppercase leading-none text-white">
                  Two answers and you are in
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#9ca29c]">
                  Your plan stays privately on this device. You can change everything later.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#1d201d] text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#b5bbb5]">
                  Your name (optional)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Your name"
                  className="w-full rounded-xl border border-white/10 bg-[#1e211e] px-3.5 py-3 text-sm text-white placeholder-[#666c66] outline-none transition focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#b5bbb5]">
                  One word for {CURRENT_YEAR}
                </label>
                <input
                  type="text"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                  placeholder="e.g. RISE, FOCUS, BUILD"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#1e211e] px-3.5 py-3 text-sm uppercase text-white placeholder-[#666c66] outline-none transition focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#b5bbb5]">
                  One thing that would make {CURRENT_YEAR} great
                </label>
                <input
                  type="text"
                  value={firstGoal}
                  onChange={(e) => setFirstGoal(e.target.value)}
                  placeholder="e.g. Ship my SaaS app and run a half marathon"
                  className="w-full rounded-xl border border-white/10 bg-[#1e211e] px-3.5 py-3 text-sm text-white placeholder-[#666c66] outline-none transition focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full border border-white/10 bg-[#1e211e] py-3 text-sm font-semibold text-[#c0c5c0] transition hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-[1.6] rounded-full bg-[var(--accent)] py-3 text-sm font-bold text-[var(--accent-text)] transition hover:brightness-110 active:scale-[0.98]"
              >
                Start my year
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
