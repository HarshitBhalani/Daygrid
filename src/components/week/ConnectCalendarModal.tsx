import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Upload, Download, Calendar, Info } from 'lucide-react';
import type { TimeBlock } from '../../types/planner';
import { exportBlocksToICS, parseICSFile } from '../../utils/icsParser';
import { usePlannerStore } from '../../store/usePlannerStore';

interface ConnectCalendarModalProps {
  open: boolean;
  onClose: () => void;
  weekBlocks: TimeBlock[];
  allBlocks: TimeBlock[];
}

export function ConnectCalendarModal({
  open,
  onClose,
  weekBlocks,
  allBlocks,
}: ConnectCalendarModalProps) {
  const importBlocks = usePlannerStore((s) => s.importBlocks);
  const notify = usePlannerStore((s) => s.notify);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseICSFile(text);
      if (parsed.length === 0) {
        notify({
          title: 'No events found',
          message: 'Make sure you picked a valid .ics calendar file.',
          kind: 'reminder',
        });
      } else {
        importBlocks(parsed);
        onClose();
      }
    } catch {
      notify({
        title: 'Could not read file',
        message: 'Please try exporting your calendar as .ics again.',
        kind: 'reminder',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleExport = (scope: 'week' | 'all') => {
    const source = scope === 'week' ? weekBlocks : allBlocks;
    if (source.length === 0) {
      notify({
        title: 'No blocks to export',
        message: 'Add a time block first, then export it to your calendar.',
        kind: 'reminder',
      });
      return;
    }
    exportBlocksToICS(source);
    notify(
      {
        title: `Exported ${source.length} block${source.length > 1 ? 's' : ''}`,
        message: 'Open the .ics file to add events to Google, Apple, or Outlook.',
        kind: 'milestone',
      },
      'notification'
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
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-3xl border border-white/10 bg-[#141614] p-5 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Connect calendar</h2>
                  <p className="text-xs text-[#8b918b]">
                    Works with Google, Apple &amp; Outlook — 100% private
                  </p>
                </div>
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

            <input
              ref={fileInputRef}
              type="file"
              accept=".ics,text/calendar"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="space-y-3">
              {/* Import into Focus 2027 */}
              <div className="rounded-2xl border border-white/10 bg-[#1c1f1c] p-4">
                <p className="text-sm font-bold text-white">
                  1. Import into Focus 2027
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#9ea49e]">
                  Brings a read-only copy of your events onto the Week grid.
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] py-2.5 text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110 active:scale-[0.98]"
                >
                  <Upload className="h-3.5 w-3.5 stroke-[2.5]" />
                  Choose .ics file
                </button>
                <div className="mt-3 space-y-1 text-[11px] text-[#8b918b]">
                  <p>
                    <strong className="text-[#c5cbc5]">Google:</strong> Settings → Import &amp; export → Export
                  </p>
                  <p>
                    <strong className="text-[#c5cbc5]">Apple:</strong> Calendar → File → Export
                  </p>
                  <p>
                    <strong className="text-[#c5cbc5]">Outlook:</strong> Settings → Calendar → Shared calendars
                  </p>
                </div>
              </div>

              {/* Export out to system calendar */}
              <div className="rounded-2xl border border-white/10 bg-[#1c1f1c] p-4">
                <p className="text-sm font-bold text-white">
                  2. Send blocks to your system calendar
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#9ea49e]">
                  Download a standard .ics file (includes notes &amp; links) to open in Google, Apple, or Outlook.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleExport('week')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#151715] py-2.5 text-xs font-semibold text-white hover:border-[var(--accent)]/60"
                  >
                    <Download className="h-3.5 w-3.5" />
                    This week ({weekBlocks.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport('all')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#151715] py-2.5 text-xs font-semibold text-white hover:border-[var(--accent)]/60"
                  >
                    <Download className="h-3.5 w-3.5" />
                    All ({allBlocks.length})
                  </button>
                </div>
              </div>

              {/* Honest privacy / live sync note */}
              <div className="flex items-start gap-2 rounded-xl bg-white/[0.04] px-3 py-2.5 text-[11px] leading-snug text-[#8f958f]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span>
                  No Google login required — your calendar stays completely private on this device.
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
