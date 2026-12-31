import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Trash2,
  ExternalLink,
  Link2,
  Pencil,
  Clock,
  Calendar,
  FileText,
} from 'lucide-react';
import type { BlockCategory, BlockCategoryDef, TimeBlock } from '../../types/planner';
import {
  formatDurationHours,
  formatHourLabel,
  getCategoryDef,
  sanitizeUrl,
} from '../../utils/week';
import { DAY_SHORT, MONTH_SHORT, parseISODate } from '../../utils/date';

interface BlockModalProps {
  open: boolean;
  onClose: () => void;
  weekDays: string[];
  categories: BlockCategoryDef[];
  initialBlock?: TimeBlock | null;
  defaultDate: string;
  defaultHour: number;
  onSave: (block: Omit<TimeBlock, 'id'>, existingId?: string) => void;
  onDelete?: (id: string) => void;
}

const HOUR_OPTIONS: number[] = [];
for (let h = 0; h <= 23.75; h += 0.25) {
  HOUR_OPTIONS.push(h);
}

const DURATION_OPTIONS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];

export function BlockModal({
  open,
  onClose,
  weekDays,
  categories,
  initialBlock,
  defaultDate,
  defaultHour,
  onSave,
  onDelete,
}: BlockModalProps) {
  const [mode, setMode] = useState<'preview' | 'edit'>('edit');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<BlockCategory>(categories[0]?.id ?? 'work');
  const [date, setDate] = useState(defaultDate);
  const [startHour, setStartHour] = useState(defaultHour);
  const [duration, setDuration] = useState(1);
  const [link, setLink] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (open) {
      if (initialBlock) {
        setMode('preview');
        setTitle(initialBlock.title);
        setCategory(initialBlock.category);
        setDate(initialBlock.date);
        setStartHour(initialBlock.startHour);
        setDuration(initialBlock.duration);
        setLink(initialBlock.link ?? '');
        setNotes(initialBlock.notes ?? '');
      } else {
        setMode('edit');
        setTitle('');
        setCategory(categories[0]?.id ?? 'work');
        setDate(defaultDate);
        setStartHour(defaultHour);
        setDuration(1);
        setLink('');
        setNotes('');
      }
    }
  }, [open, initialBlock, defaultDate, defaultHour, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const safeLink = sanitizeUrl(link);
    onSave(
      {
        title: title.trim(),
        category,
        date,
        startHour,
        duration,
        link: safeLink ?? undefined,
        notes: notes.trim() || undefined,
        source: initialBlock?.source ?? 'manual',
      },
      initialBlock?.id
    );
    onClose();
  };

  const catMeta = getCategoryDef(categories, category);
  const previewLink = sanitizeUrl(link);
  const dateObj = parseISODate(date);
  const dayOptions = weekDays.includes(date) ? weekDays : [date, ...weekDays];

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
          {mode === 'preview' && initialBlock ? (
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-3xl border border-white/10 bg-[#141614] p-5 shadow-2xl sm:rounded-3xl sm:p-6"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span
                    style={{ backgroundColor: catMeta.bg, color: catMeta.text }}
                    className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  >
                    {catMeta.label}
                  </span>
                  <h2 className="mt-2 break-words text-xl font-extrabold text-white">
                    {initialBlock.title}
                  </h2>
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

              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#1e211e] px-3 py-2 text-xs font-semibold text-[#e0e5e0]">
                    <Calendar className="h-3.5 w-3.5 text-[var(--accent)]" />
                    {DAY_SHORT[dateObj.getDay()]} {dateObj.getDate()} {MONTH_SHORT[dateObj.getMonth()]}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#1e211e] px-3 py-2 text-xs font-semibold text-[#e0e5e0]">
                    <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
                    {formatHourLabel(startHour)} · {formatDurationHours(duration)}
                  </span>
                </div>

                {previewLink && (
                  <a
                    href={previewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3 text-xs font-semibold text-[var(--accent)] transition hover:brightness-110"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <Link2 className="h-4 w-4 shrink-0" />
                      <span className="truncate">{previewLink}</span>
                    </span>
                    <ExternalLink className="h-4 w-4 shrink-0" />
                  </a>
                )}

                {notes.trim() && (
                  <div className="rounded-2xl border border-white/[0.06] bg-[#1b1e1b] p-3.5">
                    <p className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8d948d]">
                      <FileText className="h-3 w-3" /> Notes
                    </p>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#dfe4df]">
                      {notes}
                    </p>
                  </div>
                )}

                {!previewLink && !notes.trim() && (
                  <p className="rounded-2xl border border-dashed border-white/10 px-4 py-3 text-xs text-[#7c827c]">
                    No link or notes attached. Tap Edit to add one.
                  </p>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                {onDelete ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(initialBlock.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => setMode('edit')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-6 py-2.5 text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110 active:scale-95"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.form
              onSubmit={handleSubmit}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-[#141614] p-5 shadow-2xl sm:rounded-3xl sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">
                  {initialBlock ? 'Edit block' : 'Add time block'}
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#1d201d] text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs text-[#9ea49e]">Title</label>
                  <input
                    type="text"
                    autoFocus
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Deep work sprint, Stand-up call"
                    className="w-full rounded-xl border border-white/10 bg-[#1e211e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-[#9ea49e]">Type</label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const active = category === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setCategory(cat.id)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? 'border-[var(--accent)] bg-white/[0.12] text-white'
                              : 'border-white/10 bg-[#1d201d] text-[#9ea49e] hover:text-white'
                          }`}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: cat.dot }}
                          />
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs text-[#9ea49e]">Day</label>
                    <select
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#1e211e] px-2.5 py-2.5 text-xs text-white outline-none focus:border-[var(--accent)]"
                    >
                      {dayOptions.map((dIso) => {
                        const d = parseISODate(dIso);
                        return (
                          <option key={dIso} value={dIso}>
                            {DAY_SHORT[d.getDay()]} {d.getDate()} {MONTH_SHORT[d.getMonth()]}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[#9ea49e]">Start</label>
                    <select
                      value={startHour}
                      onChange={(e) => setStartHour(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/10 bg-[#1e211e] px-2.5 py-2.5 text-xs text-white outline-none focus:border-[var(--accent)]"
                    >
                      {HOUR_OPTIONS.map((h) => (
                        <option key={h} value={h}>
                          {formatHourLabel(h)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[#9ea49e]">Length</label>
                    <select
                      value={duration}
                      onChange={(e) => setDuration(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/10 bg-[#1e211e] px-2.5 py-2.5 text-xs text-white outline-none focus:border-[var(--accent)]"
                    >
                      {DURATION_OPTIONS.map((len) => (
                        <option key={len} value={len}>
                          {len < 1 ? `${len * 60} min` : `${len} h`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Optional Link */}
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs text-[#9ea49e]">
                    <Link2 className="h-3.5 w-3.5" /> Link (optional)
                  </label>
                  <input
                    type="text"
                    inputMode="url"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="https://meet.google.com/... or any URL"
                    className="w-full rounded-xl border border-white/10 bg-[#1e211e] px-3.5 py-2.5 text-xs text-white placeholder-[#696f69] outline-none focus:border-[var(--accent)]"
                  />
                </div>

                {/* Optional Notes */}
                <div>
                  <label className="mb-1 block text-xs text-[#9ea49e]">
                    Notes (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Agenda, checklist, or quick reminder..."
                    className="w-full rounded-xl border border-white/10 bg-[#1e211e] px-3.5 py-2 text-xs text-white placeholder-[#696f69] outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                {initialBlock && onDelete ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(initialBlock.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => (initialBlock ? setMode('preview') : onClose())}
                    className="rounded-full px-4 py-2.5 text-xs font-semibold text-[#b8beb8] hover:text-white"
                  >
                    {initialBlock ? 'Preview' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-[var(--accent)] px-6 py-2.5 text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110 active:scale-95"
                  >
                    {initialBlock ? 'Update' : 'Add block'}
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
