import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ChevronDown,
  Copy,
  Download,
  Upload,
  RotateCcw,
  Bell,
} from 'lucide-react';
import { CURRENT_YEAR } from '../../utils/date';
import { usePlannerStore } from '../../store/usePlannerStore';
import {
  AI_SETUP_PROMPT,
  decodeBackup,
  downloadBackupFile,
  encodeBackup,
} from '../../utils/backup';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const data = usePlannerStore((s) => s.data);
  const notificationsEnabled = usePlannerStore((s) => s.notificationsEnabled);
  const enableNotifications = usePlannerStore((s) => s.enableNotifications);
  const updateSettings = usePlannerStore((s) => s.updateSettings);
  const importData = usePlannerStore((s) => s.importData);
  const resetAllData = usePlannerStore((s) => s.resetAllData);
  const notify = usePlannerStore((s) => s.notify);

  const [name, setName] = useState(data.profile.name);
  const [yearWord, setYearWord] = useState(data.profile.yearWord);
  const [yearLine, setYearLine] = useState(data.profile.yearLine);
  const [habitsText, setHabitsText] = useState('');
  const [areasText, setAreasText] = useState('');
  const [waterTarget, setWaterTarget] = useState(data.profile.waterTarget);
  const [pagesTarget, setPagesTarget] = useState(data.profile.pagesTarget);
  const [trainingTarget, setTrainingTarget] = useState(data.profile.trainingTarget);
  const [backupOpen, setBackupOpen] = useState(false);
  const [pasteCode, setPasteCode] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (open) {
      setName(data.profile.name);
      setYearWord(data.profile.yearWord);
      setYearLine(data.profile.yearLine);
      setHabitsText(data.habits.map((h) => h.title).join('\n'));
      setAreasText(data.profile.lifeAreas.join('\n'));
      setWaterTarget(data.profile.waterTarget);
      setPagesTarget(data.profile.pagesTarget);
      setTrainingTarget(data.profile.trainingTarget);
      setPasteCode('');
      setConfirmReset(false);
    }
  }, [open, data]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = habitsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const usedIds = new Set<string>();
    const parsedHabits = lines.map((title, i) => {
      const existingByTitle = data.habits.find(
        (h) =>
          !usedIds.has(h.id) && h.title.toLowerCase() === title.toLowerCase()
      );
      if (existingByTitle) {
        usedIds.add(existingByTitle.id);
        return { ...existingByTitle, title };
      }
      return {
        id: `h-${Date.now()}-${i}`,
        title,
        cue: 'Daily',
      };
    });

    const parsedAreas = areasText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 8);

    updateSettings({
      name: name.trim(),
      yearWord,
      yearLine,
      habits: parsedHabits,
      lifeAreas: parsedAreas,
      waterTarget,
      pagesTarget,
      trainingTarget,
    });
    onClose();
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(AI_SETUP_PROMPT);
      notify({
        title: 'AI setup prompt copied',
        message: 'Paste it in any AI chat, answer 8 questions, then paste the JSON back here.',
        kind: 'milestone',
      });
    } catch {
      notify({
        title: 'Could not copy',
        message: 'Clipboard access was blocked by the browser.',
        kind: 'reminder',
      });
    }
  };

  const handleCopyBackup = async () => {
    try {
      const code = encodeBackup(data);
      await navigator.clipboard.writeText(code);
      notify({
        title: 'Backup code copied',
        message: 'Save it in your notes so you can restore on any device.',
        kind: 'milestone',
      });
    } catch {
      downloadBackupFile(data);
    }
  };

  const handleLoadBackup = () => {
    const decoded = decodeBackup(pasteCode);
    if (!decoded) {
      notify({
        title: 'Invalid backup code',
        message: 'Paste a valid F27_ backup code or JSON export.',
        kind: 'reminder',
      });
      return;
    }
    importData(decoded);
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
            onSubmit={handleSave}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/10 bg-[#141614] p-5 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Set up your year</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent)]/60 bg-[#1b1e1b] text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[#9ea49e]">
                    Your name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-white/10 bg-[#1f221f] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#9ea49e]">
                    Word for {CURRENT_YEAR}
                  </label>
                  <input
                    type="text"
                    value={yearWord}
                    onChange={(e) => setYearWord(e.target.value)}
                    placeholder="RISE"
                    className="w-full rounded-xl border border-white/10 bg-[#1f221f] px-3.5 py-2.5 text-sm uppercase text-white outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#9ea49e]">
                  Your line for the year
                </label>
                <input
                  type="text"
                  value={yearLine}
                  onChange={(e) => setYearLine(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1f221f] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs text-[#9ea49e]">
                    Daily habits, one per line
                  </label>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                    Tip: start with 3, not 10
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={habitsText}
                  onChange={(e) => setHabitsText(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1f221f] px-3.5 py-2.5 text-sm leading-relaxed text-white outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#9ea49e]">
                  Life areas, one per line (3 to 8)
                </label>
                <textarea
                  rows={3}
                  value={areasText}
                  onChange={(e) => setAreasText(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1f221f] px-3.5 py-2.5 text-sm leading-relaxed text-white outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-[#9ea49e]">
                    Water
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={waterTarget}
                    onChange={(e) => setWaterTarget(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-[#1f221f] px-3 py-2.5 text-sm tabular-nums text-white outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#9ea49e]">
                    Pages
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={pagesTarget}
                    onChange={(e) => setPagesTarget(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-[#1f221f] px-3 py-2.5 text-sm tabular-nums text-white outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#9ea49e]">
                    Training/wk
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={trainingTarget}
                    onChange={(e) => setTrainingTarget(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-[#1f221f] px-3 py-2.5 text-sm tabular-nums text-white outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              {/* Reminders toggle */}
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#1a1d1a] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Bell className="h-4 w-4 text-[var(--accent)]" />
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Browser reminders
                    </p>
                    <p className="text-[11px] text-[#8b918b]">
                      {notificationsEnabled
                        ? 'Enabled with selective soft chimes'
                        : 'Optional gentle alerts for habits'}
                    </p>
                  </div>
                </div>
                {!notificationsEnabled && (
                  <button
                    type="button"
                    onClick={enableNotifications}
                    className="rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)]"
                  >
                    Enable
                  </button>
                )}
              </div>

              {/* Collapsible AI Setup & Backup */}
              <div className="rounded-2xl border border-white/10 bg-[#1a1d1a]">
                <button
                  type="button"
                  onClick={() => setBackupOpen((v) => !v)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-white"
                >
                  <span>AI Setup Prompt &amp; Backup</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#8b918b] transition-transform ${
                      backupOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {backupOpen && (
                  <div className="space-y-3 border-t border-white/[0.06] px-4 pb-4 pt-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleCopyPrompt}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
                      >
                        <Copy className="h-3.5 w-3.5" /> Copy AI prompt
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyBackup}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
                      >
                        <Copy className="h-3.5 w-3.5" /> Copy backup
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadBackupFile(data)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
                      >
                        <Download className="h-3.5 w-3.5" /> Download JSON
                      </button>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-[#9ea49e]">
                        Paste a setup code or backup JSON
                      </label>
                      <textarea
                        rows={2}
                        value={pasteCode}
                        onChange={(e) => setPasteCode(e.target.value)}
                        placeholder="F27_... or JSON"
                        className="w-full rounded-xl border border-white/10 bg-[#141614] px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
                      />
                      <div className="mt-2 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={handleLoadBackup}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent)]"
                        >
                          <Upload className="h-3.5 w-3.5" /> Load it
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!confirmReset) {
                              setConfirmReset(true);
                              return;
                            }
                            resetAllData();
                            setConfirmReset(false);
                            onClose();
                          }}
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-red-400/90 hover:bg-red-500/10 hover:text-red-300"
                        >
                          <RotateCcw className="h-3 w-3" />{' '}
                          {confirmReset ? 'Tap again to confirm' : 'Reset my year'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--accent)] px-7 py-2.5 text-sm font-bold text-[var(--accent-text)] transition hover:brightness-110 active:scale-[0.98]"
              >
                Save
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
