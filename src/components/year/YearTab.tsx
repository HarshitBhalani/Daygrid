import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Plus,
  Trash2,
  X,
  ClipboardCheck,
  CalendarDays,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePlannerStore } from '../../store/usePlannerStore';
import {
  DAY_SHORT,
  formatCountdown,
  MONTH_LONG,
  MONTH_SHORT,
  parseISODate,
} from '../../utils/date';
import {
  INDIA_HOLIDAYS_2027,
  INDIA_LONG_WEEKENDS_2027,
  INDIA_TAX_DATES_2027,
} from '../../data/indiaDates';
import type { RhythmItem } from '../../types/planner';
import { MonthArtSVG } from './MonthArtSVG';
import { ConsistencyTreeCard } from './ConsistencyTreeCard';
import { CheckinModal } from './CheckinModal';

const DEFAULT_RHYTHM: RhythmItem[] = [
  { id: 'daily', duration: '3 min', label: 'Every day', description: 'Tick habits, pick Top 3, close the day.' },
  { id: 'weekly', duration: '10 min', label: 'Every Sunday', description: 'Review last week & block next week.' },
  { id: 'monthly', duration: '20 min', label: 'Every month', description: 'Run check-in & set 3 month plans.' },
];

const QUARTERS: { q: 1 | 2 | 3 | 4; num: string; label: string }[] = [
  { q: 1, num: '01', label: 'Jan to Mar' },
  { q: 2, num: '02', label: 'Apr to Jun' },
  { q: 3, num: '03', label: 'Jul to Sep' },
  { q: 4, num: '04', label: 'Oct to Dec' },
];

export function YearTab() {
  const selectedDate = usePlannerStore((s) => s.selectedDate);
  const data = usePlannerStore((s) => s.data);
  const addMonthPlan = usePlannerStore((s) => s.addMonthPlan);
  const toggleMonthPlan = usePlannerStore((s) => s.toggleMonthPlan);
  const deleteMonthPlan = usePlannerStore((s) => s.deleteMonthPlan);
  const addImportantDate = usePlannerStore((s) => s.addImportantDate);
  const updateImportantDate = usePlannerStore((s) => s.updateImportantDate);
  const deleteImportantDate = usePlannerStore((s) => s.deleteImportantDate);
  const mergeImportantDates = usePlannerStore((s) => s.mergeImportantDates);
  const addThing27 = usePlannerStore((s) => s.addThing27);
  const toggleThing27 = usePlannerStore((s) => s.toggleThing27);
  const deleteThing27 = usePlannerStore((s) => s.deleteThing27);
  const setLifeRating = usePlannerStore((s) => s.setLifeRating);
  const updateRhythm = usePlannerStore((s) => s.updateRhythm);
  const setActiveTab = usePlannerStore((s) => s.setActiveTab);

  const [editingMonth, setEditingMonth] = useState<number | null>(null);
  const [planInput, setPlanInput] = useState('');
  const [showAllDates, setShowAllDates] = useState(false);
  const [showLongWeekends, setShowLongWeekends] = useState(false);
  const [addingDate, setAddingDate] = useState(false);
  const [editingDateId, setEditingDateId] = useState<string | null>(null);
  const [dateTitle, setDateTitle] = useState('');
  const [dateValue, setDateValue] = useState(selectedDate);
  const [activeQuarter, setActiveQuarter] = useState<1 | 2 | 3 | 4>(1);
  const [showLookBack, setShowLookBack] = useState(false);
  const [checkinOpen, setCheckinOpen] = useState(false);
  const [thingInput, setThingInput] = useState('');
  const [editingRhythm, setEditingRhythm] = useState(false);

  const activeYear = parseISODate(selectedDate).getFullYear();
  const shortYear = activeYear % 100;

  const rhythmItems = data.rhythm && data.rhythm.length === 3 ? data.rhythm : DEFAULT_RHYTHM;

  const patchRhythmItem = (
    idx: number,
    patch: Partial<Pick<RhythmItem, 'duration' | 'label' | 'description'>>
  ) => {
    const next = rhythmItems.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    updateRhythm(next);
  };

  const sortedDates = useMemo(
    () => [...data.importantDates].sort((a, b) => a.date.localeCompare(b.date)),
    [data.importantDates]
  );

  const visibleDates = showAllDates ? sortedDates : sortedDates.slice(0, 5);
  const hiddenCount = Math.max(0, sortedDates.length - 5);

  const datesByMonth = useMemo(() => {
    const map: Record<number, { date: string; title: string }[]> = {};
    sortedDates.forEach((d) => {
      const dt = parseISODate(d.date);
      if (dt.getFullYear() === activeYear) {
        const m = dt.getMonth();
        map[m] = map[m] ?? [];
        map[m].push({ date: d.date, title: d.title });
      }
    });
    return map;
  }, [sortedDates, activeYear]);

  const currentMonthIdx = parseISODate(selectedDate).getMonth();
  const quarterGoals = data.goals.filter((g) => g.quarter === activeQuarter);

  const handleAddDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateTitle.trim() || !dateValue) return;
    if (editingDateId) {
      updateImportantDate(editingDateId, {
        title: dateTitle.trim(),
        date: dateValue,
      });
      setEditingDateId(null);
    } else {
      addImportantDate({
        title: dateTitle.trim(),
        date: dateValue,
        kind: 'personal',
      });
    }
    setDateTitle('');
    setAddingDate(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {data.profile.yearLine}
        </h2>
        <p className="mt-1 text-xs text-[#9ca29c] sm:text-sm">
          Twelve months, up to three things each. Tap a month to plan it.
        </p>
      </div>

      {/* 12-Month Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {MONTH_SHORT.map((mName, idx) => {
          const plans = data.monthPlans[idx] ?? [];
          const doneCount = plans.filter((p) => p.done).length;
          const mDates = (datesByMonth[idx] ?? []).slice(0, 2);
          const isCurrent = idx === currentMonthIdx;

          return (
            <button
              key={mName}
              type="button"
              onClick={() => {
                setEditingMonth(idx);
                setPlanInput('');
              }}
              className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#161816] text-left transition active:scale-[0.98] ${
                isCurrent
                  ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]/40'
                  : 'border-white/[0.08] hover:border-white/25'
              }`}
            >
              <div className="relative h-20 w-full overflow-hidden">
                <MonthArtSVG month={idx} />
              </div>

              <div className="flex flex-1 flex-col p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-white">{mName}</span>
                  <span className="tabular-nums text-[10px] font-bold text-[var(--accent)]">
                    {plans.length === 0
                      ? 'Plan'
                      : doneCount > 0
                        ? `${doneCount} of ${plans.length}`
                        : `${plans.length} ${plans.length === 1 ? 'plan' : 'plans'}`}
                  </span>
                </div>

                <div className="space-y-1 text-[11px] leading-snug">
                  {plans.map((p) => (
                    <p
                      key={p.id}
                      className={`truncate ${
                        p.done ? 'text-[#6e746e] line-through' : 'text-[#d2d7d2]'
                      }`}
                    >
                      {p.text}
                    </p>
                  ))}
                  {mDates.map((d) => {
                    const dt = parseISODate(d.date);
                    return (
                      <p
                        key={`${d.date}-${d.title}`}
                        className="truncate font-semibold text-[var(--accent)]"
                      >
                        {dt.getDate()} {mName}: {d.title}
                      </p>
                    );
                  })}
                  {plans.length === 0 && mDates.length === 0 && (
                    <p className="text-[#696f69]">Tap to add up to 3 plans</p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Growing Consistency Tree & 365-day streak heatmap */}
      <ConsistencyTreeCard />

      {/* Dates That Matter */}
      <section className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-[var(--accent)]" />
            <div>
              <h3 className="text-base font-bold text-white">Dates that matter</h3>
              <p className="text-xs text-[#8b918b]">
                Birthdays, holidays and renewals in one list
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingDateId(null);
              setDateTitle('');
              setDateValue(selectedDate);
              setAddingDate((v) => !v);
            }}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-text)]"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" /> Add a date
          </button>
        </div>

        {addingDate && (
          <form onSubmit={handleAddDate} className="mb-4 flex flex-wrap gap-2 rounded-2xl bg-[#1d201d] p-3">
            <input
              type="date"
              required
              value={dateValue}
              onChange={(e) => setDateValue(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#141614] px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
            />
            <input
              type="text"
              required
              value={dateTitle}
              onChange={(e) => setDateTitle(e.target.value)}
              placeholder="Birthday, renewal, launch day..."
              className="min-w-[160px] flex-1 rounded-xl border border-white/10 bg-[#141614] px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              className="rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-text)]"
            >
              {editingDateId ? 'Update' : 'Save'}
            </button>
          </form>
        )}

        <div className="divide-y divide-white/[0.06]">
          {visibleDates.map((item) => {
            const d = parseISODate(item.date);
            return (
              <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="w-12 shrink-0 leading-tight">
                    <p className="tabular-nums text-xs font-bold text-white">
                      {d.getDate()} {MONTH_SHORT[d.getMonth()]}
                    </p>
                    <p className="text-[10px] text-[#7c837c]">{DAY_SHORT[d.getDay()]}</p>
                  </div>
                  <p className="truncate text-sm font-medium text-[#e0e4e0]">
                    {item.title}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="tabular-nums text-[11px] font-semibold text-[#9aa09a]">
                    {formatCountdown(selectedDate, item.date)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDateId(item.id);
                      setDateTitle(item.title);
                      setDateValue(item.date);
                      setAddingDate(true);
                    }}
                    className="rounded-full border border-white/10 bg-[#1e211e] px-2.5 py-1 text-[10px] font-semibold text-white/85 hover:border-white/25 hover:text-white"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteImportantDate(item.id)}
                    aria-label="Delete date"
                    className="rounded-full p-1.5 text-[#6e746e] hover:bg-white/10 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* One-tap India presets */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => mergeImportantDates(INDIA_HOLIDAYS_2027, 'India holidays 2027')}
            className="rounded-full border border-[var(--accent)]/45 bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent)] transition hover:brightness-110"
          >
            India holidays 2027
          </button>
          <button
            type="button"
            onClick={() => mergeImportantDates(INDIA_TAX_DATES_2027, 'India tax dates')}
            className="rounded-full border border-white/10 bg-[#1e211e] px-3.5 py-2 text-xs font-semibold text-white/90 hover:border-white/25"
          >
            India tax dates
          </button>
        </div>

        {hiddenCount > 0 && (
          <button
            type="button"
            onClick={() => setShowAllDates((v) => !v)}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#c5cbc5] hover:text-white"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${showAllDates ? 'rotate-180' : ''}`}
            />
            {showAllDates ? 'Show fewer dates' : `See ${hiddenCount} more dates`}
          </button>
        )}

        {/* Long weekends expandable */}
        <div className="mt-3 border-t border-white/[0.06] pt-3">
          <button
            type="button"
            onClick={() => setShowLongWeekends((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${showLongWeekends ? 'rotate-180' : ''}`}
            />
            Long weekends to plan a trip
          </button>
          {showLongWeekends && (
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {INDIA_LONG_WEEKENDS_2027.map((lw) => (
                <div key={lw.label} className="rounded-xl bg-[#1d201d] p-3">
                  <p className="text-xs font-bold text-white">{lw.label}</p>
                  <p className="text-[11px] font-medium text-[var(--accent)]">{lw.dates}</p>
                  <p className="mt-0.5 text-[11px] text-[#8d938d]">{lw.tip}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        <p className="mt-3 text-[11px] text-[#757c75]">
          Dates show when you open the planner. Holidays follow central govt lists — verify with your office/state.
        </p>
      </section>

      {/* Quarterly Roadmap + Monthly check-in */}
      <section className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">Your {activeYear} roadmap</h3>
            <p className="text-xs text-[#8b918b]">Goals, quarter by quarter</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLookBack((v) => !v)}
              className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                showLookBack
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-white/10 bg-[#1e211e] text-white/90 hover:border-white/25'
              }`}
            >
              My look back
            </button>
            <button
              type="button"
              onClick={() => setCheckinOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-text)]"
            >
              <ClipboardCheck className="h-3.5 w-3.5" /> Monthly check-in
            </button>
          </div>
        </div>

        {showLookBack && (
          <div className="mb-4 space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#1a1d1a] p-4">
            <p className="text-xs font-bold text-[var(--accent)]">Saved check-ins</p>
            {Object.values(data.checkins).length === 0 ? (
              <p className="text-xs text-[#8b918b]">
                No check-ins saved yet. Run your first Monthly check-in to record what went well and what changes next.
              </p>
            ) : (
              Object.values(data.checkins)
                .sort((a, b) => a.month - b.month)
                .map((c) => (
                  <div key={c.month} className="rounded-xl bg-[#131613] p-3 text-xs">
                    <p className="font-bold text-white">{MONTH_LONG[c.month]} {activeYear}</p>
                    {c.wentWell && (
                      <p className="mt-1 text-[#cbd1cb]">
                        <strong className="text-white/80">Went well:</strong> {c.wentWell}
                      </p>
                    )}
                    {c.gotInTheWay && (
                      <p className="mt-0.5 text-[#cbd1cb]">
                        <strong className="text-white/80">In the way:</strong> {c.gotInTheWay}
                      </p>
                    )}
                    {c.changesNext && (
                      <p className="mt-0.5 text-[var(--accent)]">
                        <strong>Next:</strong> {c.changesNext}
                      </p>
                    )}
                  </div>
                ))
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {QUARTERS.map((qItem) => {
            const active = activeQuarter === qItem.q;
            return (
              <button
                key={qItem.q}
                type="button"
                onClick={() => setActiveQuarter(qItem.q)}
                className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-white/[0.08] bg-[#1d201d] hover:border-white/20'
                }`}
              >
                <span className="tabular-nums text-xs font-black text-[var(--accent)]">
                  {qItem.num}
                </span>
                <p className="text-xs font-semibold text-white">{qItem.label}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-4 space-y-2">
          {quarterGoals.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between gap-3 rounded-2xl bg-[#1d201d] px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[var(--accent)]">{g.area}</p>
                <p className="truncate text-sm font-bold text-white">{g.title}</p>
              </div>
              <span className="tabular-nums rounded-full bg-black/35 px-3 py-1 text-xs font-bold text-white">
                {g.progress}%
              </span>
            </div>
          ))}
          {quarterGoals.length === 0 && (
            <p className="rounded-2xl border border-dashed border-white/10 py-4 text-center text-xs text-[#7c837c]">
              No goals assigned to Q{activeQuarter} yet. Add them in Vision.
            </p>
          )}
        </div>
      </section>

      {/* 27 Things & Life Check */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* 27 Things */}
        <section className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">{shortYear} things</h3>
              <p className="text-xs text-[#8b918b]">Small joys to do once in {activeYear}</p>
            </div>
            <span className="tabular-nums rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent)]">
              {data.things27.filter((t) => t.done).length} / 27
            </span>
          </div>

          <div className="space-y-2">
            {data.things27.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-2.5 rounded-xl bg-[#1d201d] px-3 py-2"
              >
                <button
                  type="button"
                  onClick={() => toggleThing27(item.id)}
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                    item.done
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]'
                      : 'border-white/25 text-transparent'
                  }`}
                >
                  <Check className="h-3 w-3 stroke-[3]" />
                </button>
                <span
                  className={`min-w-0 flex-1 text-xs font-medium ${
                    item.done ? 'text-[#7c827c] line-through' : 'text-white'
                  }`}
                >
                  {item.text}
                </span>
                <button
                  type="button"
                  onClick={() => deleteThing27(item.id)}
                  className="p-1 text-[#6e746e] hover:text-red-300"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>

          {data.things27.length < 27 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!thingInput.trim()) return;
                addThing27(thingInput);
                setThingInput('');
              }}
              className="mt-3 flex gap-2"
            >
              <input
                type="text"
                value={thingInput}
                onChange={(e) => setThingInput(e.target.value)}
                placeholder={`Add a joy to try in ${activeYear}...`}
                className="min-w-0 flex-1 rounded-full border border-white/10 bg-[#1e211e] px-3.5 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                className="rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-text)]"
              >
                Add
              </button>
            </form>
          )}
        </section>

        {/* Life Check */}
        <section className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-white">Life check</h3>
            <p className="text-xs text-[#8b918b]">
              Rate each area and see what needs you
            </p>
          </div>
          <div className="space-y-4">
            {data.profile.lifeAreas.map((area) => {
              const rating = data.lifeRatings[area] ?? 5;
              return (
                <div key={area}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-semibold text-white">{area}</span>
                    <span className="tabular-nums font-bold text-[var(--accent)]">
                      {rating} / 10
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={rating}
                    onChange={(e) => setLifeRating(area, Number(e.target.value))}
                    className="accent-slider w-full"
                  />
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Rhythm card — clickable quick-actions & customizable */}
      <section className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Your rhythm
            </p>
            <h3 className="mt-1 font-display text-3xl font-black uppercase text-white">
              How to keep it past February
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setEditingRhythm((v) => !v)}
            className="rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent-soft)]"
          >
            {editingRhythm ? 'Done' : 'Edit'}
          </button>
        </div>

        {!editingRhythm ? (
          <div className="mt-4 grid grid-cols-1 items-end gap-2.5 sm:grid-cols-3 sm:gap-4">
            {rhythmItems.map((item, idx) => {
              const padClass =
                idx === 0
                  ? 'p-4'
                  : idx === 1
                    ? 'p-4 sm:pt-10'
                    : 'p-4 sm:pt-16';
              const handleOpen = () => {
                if (item.id === 'daily') setActiveTab('today');
                else if (item.id === 'weekly') setActiveTab('week');
                else setCheckinOpen(true);
              };
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={handleOpen}
                  className={`rounded-2xl bg-[var(--accent)] text-left text-[var(--accent-text)] transition hover:brightness-105 active:scale-[0.98] ${padClass}`}
                >
                  <p className="font-display text-3xl font-black leading-none">
                    {item.duration}
                  </p>
                  <p className="mt-1 text-xs font-bold">{item.label}</p>
                  <p className="mt-1 text-[11px] leading-snug opacity-80">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {rhythmItems.map((item, idx) => (
              <div
                key={item.id}
                className="space-y-2 rounded-2xl border border-white/10 bg-[#1c1f1c] p-3.5"
              >
                <input
                  type="text"
                  value={item.duration}
                  onChange={(e) => patchRhythmItem(idx, { duration: e.target.value })}
                  placeholder="e.g. 5 min"
                  className="w-full rounded-lg border border-white/10 bg-[#141614] px-2.5 py-1.5 text-sm font-bold text-[var(--accent)] outline-none focus:border-[var(--accent)]"
                />
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => patchRhythmItem(idx, { label: e.target.value })}
                  placeholder="e.g. Every day"
                  className="w-full rounded-lg border border-white/10 bg-[#141614] px-2.5 py-1.5 text-xs font-semibold text-white outline-none focus:border-[var(--accent)]"
                />
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => patchRhythmItem(idx, { description: e.target.value })}
                  placeholder="Short routine..."
                  className="w-full rounded-lg border border-white/10 bg-[#141614] px-2.5 py-1.5 text-xs text-[#d2d7d2] outline-none focus:border-[var(--accent)]"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Month Plan Editor Modal */}
      <AnimatePresence>
        {editingMonth !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingMonth(null)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-3xl border border-white/10 bg-[#141614] p-5 shadow-2xl sm:rounded-3xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {MONTH_LONG[editingMonth]} {activeYear}
                  </h3>
                  <p className="text-xs text-[#8b918b]">Up to three main plans</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingMonth(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#1d201d] text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                {(data.monthPlans[editingMonth] ?? []).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-2.5 rounded-xl bg-[#1e211e] px-3 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => toggleMonthPlan(editingMonth, p.id)}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
                        p.done
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]'
                          : 'border-white/25 text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </button>
                    <span
                      className={`min-w-0 flex-1 text-sm ${
                        p.done ? 'text-[#7c827c] line-through' : 'text-white'
                      }`}
                    >
                      {p.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteMonthPlan(editingMonth, p.id)}
                      className="p-1 text-[#6e746e] hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {(data.monthPlans[editingMonth] ?? []).length < 3 && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!planInput.trim()) return;
                    addMonthPlan(editingMonth, planInput);
                    setPlanInput('');
                  }}
                  className="mt-4 flex gap-2"
                >
                  <input
                    type="text"
                    autoFocus
                    value={planInput}
                    onChange={(e) => setPlanInput(e.target.value)}
                    placeholder="Add a plan for this month"
                    className="min-w-0 flex-1 rounded-full border border-white/10 bg-[#1e211e] px-4 py-2.5 text-sm text-white outline-none focus:border-[var(--accent)]"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-[var(--accent-text)]"
                  >
                    Add
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <CheckinModal
        open={checkinOpen}
        month={currentMonthIdx}
        onClose={() => setCheckinOpen(false)}
      />
    </div>
  );
}
