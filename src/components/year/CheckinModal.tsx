import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Copy } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { MONTH_LONG, parseISODate } from '../../utils/date';

interface CheckinModalProps {
  open: boolean;
  month: number; // 0..11
  onClose: () => void;
}

export function CheckinModal({ open, month, onClose }: CheckinModalProps) {
  const data = usePlannerStore((s) => s.data);
  const selectedDate = usePlannerStore((s) => s.selectedDate);
  const activeYear = parseISODate(selectedDate).getFullYear();
  const saveMonthlyCheckin = usePlannerStore((s) => s.saveMonthlyCheckin);
  const notify = usePlannerStore((s) => s.notify);

  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  const [wentWell, setWentWell] = useState('');
  const [gotInTheWay, setGotInTheWay] = useState('');
  const [changesNext, setChangesNext] = useState('');

  useEffect(() => {
    if (open) {
      const map: Record<string, number> = {};
      data.goals.forEach((g) => {
        map[g.id] = g.progress;
      });
      setProgressMap(map);
      const existing = data.checkins[month];
      setWentWell(existing?.wentWell ?? '');
      setGotInTheWay(existing?.gotInTheWay ?? '');
      setChangesNext(existing?.changesNext ?? '');
    }
  }, [open, month, data.goals, data.checkins]);

  const handleCopySummary = async () => {
    const goalLines = data.goals
      .map(
        (g) =>
          `- ${g.title}: ${progressMap[g.id] ?? g.progress}% (was ${g.lastProgress}%)`
      )
      .join('\n');
    const summary = `My ${MONTH_LONG[month]} ${activeYear} Check-in:\n\nGoals:\n${goalLines || '- (none yet)'}\n\nWhat went well: ${wentWell || '-'}\nWhat got in the way: ${gotInTheWay || '-'}\nWhat changes next: ${changesNext || '-'}\n\nHelp me reflect honestly and pick 3 realistic moves for next month.`;

    try {
      await navigator.clipboard.writeText(summary);
      notify({
        title: 'Reflection summary copied',
        message: 'Paste it into any chat to talk through next month.',
        kind: 'milestone',
      });
    } catch {
      notify({
        title: 'Copy unavailable',
        message: 'Clipboard permission was denied.',
        kind: 'reminder',
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMonthlyCheckin(
      {
        month,
        wentWell: wentWell.trim(),
        gotInTheWay: gotInTheWay.trim(),
        changesNext: changesNext.trim(),
        updatedAt: new Date().toISOString().slice(0, 10),
      },
      progressMap
    );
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
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/10 bg-[#141614] p-5 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {MONTH_LONG[month]} check-in
                </h2>
                <p className="text-xs text-[#8f958f]">
                  How far along is each goal? A guess is fine.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent)]/60 bg-[#1b1e1b] text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {data.goals.length > 0 && (
              <div className="mb-5 space-y-4">
                {data.goals.map((g) => {
                  const val = progressMap[g.id] ?? g.progress;
                  return (
                    <div key={g.id}>
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-white">
                          {g.title}
                        </span>
                        <span className="tabular-nums text-sm font-bold text-[var(--accent)]">
                          {val}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={val}
                        onChange={(e) =>
                          setProgressMap((prev) => ({
                            ...prev,
                            [g.id]: Number(e.target.value),
                          }))
                        }
                        className="accent-slider w-full"
                      />
                      <p className="mt-1 text-[11px] text-[#7c837c]">
                        {g.lastProgress}% last time
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-3 border-t border-white/[0.08] pt-4">
              <div>
                <label className="mb-1 block text-xs text-[#a6aca6]">
                  What went well?
                </label>
                <textarea
                  rows={2}
                  value={wentWell}
                  onChange={(e) => setWentWell(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1f221f] px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#a6aca6]">
                  What got in the way?
                </label>
                <textarea
                  rows={2}
                  value={gotInTheWay}
                  onChange={(e) => setGotInTheWay(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1f221f] px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#a6aca6]">
                  What changes next month?
                </label>
                <textarea
                  rows={2}
                  value={changesNext}
                  onChange={(e) => setChangesNext(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1f221f] px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#1f221f] px-4 py-2.5 text-xs font-semibold text-white hover:border-white/25"
              >
                <Copy className="h-3.5 w-3.5" /> Copy reflection summary
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--accent)] px-6 py-2.5 text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110"
              >
                Save check-in
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
