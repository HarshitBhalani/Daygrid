import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Trash2, Search, Plus, Check, ChevronDown } from 'lucide-react';
import type { Goal, GoalArtKind } from '../../types/planner';
import { CURRENT_YEAR } from '../../utils/date';
import { usePlannerStore } from '../../store/usePlannerStore';

interface GoalModalProps {
  open: boolean;
  onClose: () => void;
  initialGoal?: Goal | null;
  onSave: (goal: Omit<Goal, 'id'>, existingId?: string) => void;
  onDelete?: (id: string) => void;
}

const ART_OPTIONS: { id: GoalArtKind; label: string }[] = [
  { id: 'launch', label: 'Rocket' },
  { id: 'growth', label: 'Growth' },
  { id: 'mountains', label: 'Travel' },
  { id: 'stage', label: 'Stage' },
  { id: 'fitness', label: 'Run' },
  { id: 'car', label: 'Drive' },
  { id: 'books', label: 'Books' },
  { id: 'calm', label: 'Horizon' },
];

export function GoalModal({
  open,
  onClose,
  initialGoal,
  onSave,
  onDelete,
}: GoalModalProps) {
  const areas = usePlannerStore((s) => s.data.profile.lifeAreas);
  const addLifeArea = usePlannerStore((s) => s.addLifeArea);

  const [title, setTitle] = useState('');
  const [area, setArea] = useState(areas[0] || 'Work');
  const [areaQuery, setAreaQuery] = useState(areas[0] || 'Work');
  const [areaDropdownOpen, setAreaDropdownOpen] = useState(false);
  const areaBoxRef = useRef<HTMLDivElement>(null);
  const [doneDefinition, setDoneDefinition] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [quarter, setQuarter] = useState<1 | 2 | 3 | 4>(1);
  const [progress, setProgress] = useState(0);
  const [art, setArt] = useState<GoalArtKind>('launch');

  useEffect(() => {
    if (open) {
      if (initialGoal) {
        setTitle(initialGoal.title);
        setArea(initialGoal.area);
        setAreaQuery(initialGoal.area);
        setDoneDefinition(initialGoal.doneDefinition);
        setNextStep(initialGoal.nextStep);
        setQuarter(initialGoal.quarter);
        setProgress(initialGoal.progress);
        setArt(initialGoal.art);
      } else {
        const defaultArea = areas[0] || 'Work';
        setTitle('');
        setArea(defaultArea);
        setAreaQuery(defaultArea);
        setDoneDefinition('');
        setNextStep('');
        setQuarter(1);
        setProgress(0);
        setArt('launch');
      }
      setAreaDropdownOpen(false);
    }
    // Only reset form when modal opens or switches goal — NOT when adding a new area
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialGoal?.id]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (areaBoxRef.current && !areaBoxRef.current.contains(e.target as Node)) {
        setAreaDropdownOpen(false);
        setAreaQuery(area);
      }
    };
    if (areaDropdownOpen) {
      document.addEventListener('mousedown', onDocClick);
      return () => document.removeEventListener('mousedown', onDocClick);
    }
  }, [areaDropdownOpen, area]);

  const trimmedQuery = areaQuery.trim();
  const filteredAreas = useMemo(() => {
    if (!trimmedQuery || trimmedQuery.toLowerCase() === area.toLowerCase()) {
      return areas;
    }
    return areas.filter((a) =>
      a.toLowerCase().includes(trimmedQuery.toLowerCase())
    );
  }, [areas, trimmedQuery, area]);

  const hasExactMatch = areas.some(
    (a) => a.toLowerCase() === trimmedQuery.toLowerCase()
  );

  const selectArea = (value: string) => {
    const clean = value.trim();
    if (!clean) return;
    if (!areas.some((a) => a.toLowerCase() === clean.toLowerCase())) {
      addLifeArea(clean);
    }
    setArea(clean);
    setAreaQuery(clean);
    setAreaDropdownOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const finalArea = trimmedQuery || area || 'Work';
    if (!areas.some((a) => a.toLowerCase() === finalArea.toLowerCase())) {
      addLifeArea(finalArea);
    }
    onSave(
      {
        title: title.trim(),
        area: finalArea,
        doneDefinition: doneDefinition.trim() || `Completed in ${CURRENT_YEAR}`,
        nextStep: nextStep.trim() || 'Take the first small step',
        quarter,
        progress,
        lastProgress: initialGoal?.lastProgress ?? 0,
        art,
      },
      initialGoal?.id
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
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-[#141614] p-5 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {initialGoal ? 'Edit goal' : 'Add a goal'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#1d201d] text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs text-[#9ea49e]">Goal</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Launch my open-source app"
                  className="w-full rounded-xl border border-white/10 bg-[#1e211e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div ref={areaBoxRef} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs text-[#9ea49e]">Area</label>
                    <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                      {area}
                    </span>
                  </div>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7c837c]" />
                    <input
                      type="text"
                      value={areaQuery}
                      onFocus={() => setAreaDropdownOpen(true)}
                      onChange={(e) => {
                        setAreaQuery(e.target.value);
                        setAreaDropdownOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && areaDropdownOpen && trimmedQuery) {
                          e.preventDefault();
                          selectArea(trimmedQuery);
                        }
                      }}
                      placeholder="Search or create area..."
                      className="w-full rounded-xl border border-white/10 bg-[#1e211e] py-2.5 pl-8 pr-14 text-xs text-white outline-none transition focus:border-[var(--accent)]"
                    />
                    <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
                      {areaQuery && (
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setAreaQuery('');
                            setAreaDropdownOpen(true);
                          }}
                          aria-label="Clear search"
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[#8b918b] hover:bg-white/10 hover:text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setAreaDropdownOpen((v) => !v)}
                        aria-label="Toggle area list"
                        className="flex h-6 w-6 items-center justify-center rounded-full text-[#8b918b] hover:text-white"
                      >
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${
                            areaDropdownOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[#9ea49e]">Quarter</label>
                  <select
                    value={quarter}
                    onChange={(e) => setQuarter(Number(e.target.value) as 1 | 2 | 3 | 4)}
                    className="w-full rounded-xl border border-white/10 bg-[#1e211e] px-3 py-2.5 text-xs text-white outline-none focus:border-[var(--accent)]"
                  >
                    <option value={1}>Q1 (Jan–Mar)</option>
                    <option value={2}>Q2 (Apr–Jun)</option>
                    <option value={3}>Q3 (Jul–Sep)</option>
                    <option value={4}>Q4 (Oct–Dec)</option>
                  </select>
                </div>

                {/* Inline non-clipped Area picker panel */}
                {areaDropdownOpen && (
                  <div className="rounded-2xl border border-white/15 bg-[#181b18] p-2 shadow-xl sm:col-span-2">
                    {trimmedQuery && !hasExactMatch && (
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => selectArea(trimmedQuery)}
                        className="mb-2 flex w-full items-center gap-2 rounded-xl border border-[var(--accent)]/60 bg-[var(--accent)] px-3 py-2.5 text-left text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110"
                      >
                        <Plus className="h-3.5 w-3.5 shrink-0 stroke-[2.8]" />
                        <span className="truncate">
                          Create &amp; select &ldquo;{trimmedQuery}&rdquo;
                        </span>
                      </button>
                    )}

                    <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
                      {filteredAreas.map((a) => {
                        const selected = a.toLowerCase() === area.toLowerCase();
                        return (
                          <button
                            key={a}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => selectArea(a)}
                            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                              selected
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'border-white/10 bg-[#222622] text-[#dce1dc] hover:border-white/25 hover:text-white'
                            }`}
                          >
                            {selected && <Check className="h-3 w-3 shrink-0 stroke-[3]" />}
                            <span>{a}</span>
                          </button>
                        );
                      })}
                    </div>

                    {filteredAreas.length === 0 && !trimmedQuery && (
                      <p className="px-2 py-1.5 text-[11px] text-[#7c837c]">
                        Type above to create a new area.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#9ea49e]">
                  What does &ldquo;done&rdquo; mean?
                </label>
                <input
                  type="text"
                  value={doneDefinition}
                  onChange={(e) => setDoneDefinition(e.target.value)}
                  placeholder="Be concrete so you know when you won"
                  className="w-full rounded-xl border border-white/10 bg-[#1e211e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#9ea49e]">
                  Next small step (can be pulled into Top 3)
                </label>
                <input
                  type="text"
                  value={nextStep}
                  onChange={(e) => setNextStep(e.target.value)}
                  placeholder="e.g. Test prototype with 10 people"
                  className="w-full rounded-xl border border-white/10 bg-[#1e211e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-[#9ea49e]">Progress</span>
                  <span className="tabular-nums font-bold text-[var(--accent)]">
                    {progress}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  className="accent-slider w-full"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-[#9ea49e]">
                  Poster style
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ART_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setArt(opt.id)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        art === opt.id
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]'
                          : 'border-white/10 bg-[#1e211e] text-[#a7ada7] hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              {initialGoal && onDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(initialGoal.id);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="rounded-full bg-[var(--accent)] px-6 py-2.5 text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110"
              >
                {initialGoal ? 'Save goal' : 'Create poster'}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
