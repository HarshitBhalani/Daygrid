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
    if (!word.trim()) return;
    startMyYear(name, word.trim(), firstGoal);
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
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.form
            onSubmit={handleSubmit}
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 18, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-white/10 bg-[#141614] p-5 shadow-2xl sm:p-6"
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                  <Sparkles className="h-3.5 w-3.5" /> Start fresh
                </p>
                <h2 className="font-display text-3xl font-black uppercase leading-none text-white">
                  Two answers and you are in
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#9ca29c]">
                  Complete this quick setup to unlock saving &amp; tracking. Everything stays private on this device.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#1d201d] text-white transition hover:bg-white/10"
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
                  One word for {CURRENT_YEAR} <span className="text-[var(--accent)]">*</span>
                </label>
                <input
                  type="text"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                  placeholder="e.g. RISE, FOCUS, BUILD"
                  required
                  autoFocus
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
                Just browse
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
