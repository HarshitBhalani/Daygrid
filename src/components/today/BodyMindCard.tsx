import { useState } from 'react';
import {
  Droplets,
  Moon,
  Dumbbell,
  BookOpen,
  Minus,
  Plus,
  Check,
  ChevronDown,
} from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { getWeekDays, getWeekStartMonday } from '../../utils/week';

export function BodyMindCard() {
  const selectedDate = usePlannerStore((s) => s.selectedDate);
  const data = usePlannerStore((s) => s.data);
  const updateWater = usePlannerStore((s) => s.updateWater);
  const updateSleep = usePlannerStore((s) => s.updateSleep);
  const toggleTraining = usePlannerStore((s) => s.toggleTraining);
  const updateTrainingDetails = usePlannerStore((s) => s.updateTrainingDetails);
  const updatePages = usePlannerStore((s) => s.updatePages);

  const [trainingExpanded, setTrainingExpanded] = useState(false);

  const entry = data.days[selectedDate];
  const water = entry?.water ?? 0;
  const sleep = entry?.sleep ?? 7.5;
  const trainingDone = entry?.trainingDone ?? false;
  const trainingMinutes = entry?.trainingMinutes ?? 0;
  const trainingNote = entry?.trainingNote ?? '';
  const pagesRead = entry?.pagesRead ?? 0;

  const { waterTarget, pagesTarget, trainingTarget } = data.profile;
  const weekDays = getWeekDays(getWeekStartMonday(selectedDate));
  const trainedThisWeek = weekDays.filter((d) => data.days[d]?.trainingDone).length;

  return (
    <section className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
      <div className="mb-4">
        <h3 className="text-base font-bold text-white">Body and mind</h3>
        <p className="text-xs text-[#8b918b]">
          One tap each — or type exact custom values
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Water */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#1d201d] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
              <Droplets className="h-4 w-4 text-[var(--accent)]" /> Water
            </span>
            <span className="tabular-nums text-xs font-semibold text-[#b4bab4]">
              {water} / {waterTarget}
            </span>
          </div>
          <div className="mb-3 h-2 overflow-hidden rounded-full bg-[#2a2e2a]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${Math.min(100, (water / waterTarget) * 100)}%` }}
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateWater(-1)}
              aria-label="Remove water glass"
              className="flex h-10 flex-1 items-center justify-center rounded-full border border-white/10 bg-[#151715] text-white/80 hover:text-white active:scale-95"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => updateWater(1)}
              aria-label="Add water glass"
              className="flex h-10 flex-[2] items-center justify-center gap-1 rounded-full bg-[var(--accent)] text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110 active:scale-95"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" /> 1 glass
            </button>
          </div>
        </div>

        {/* Sleep */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#1d201d] p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
              <Moon className="h-4 w-4 text-[var(--accent)]" /> Sleep
            </span>
            <div className="flex items-center gap-1 text-xs font-semibold text-[#b4bab4]">
              <input
                type="number"
                min={0}
                max={24}
                step={0.5}
                value={sleep}
                onChange={(e) => updateSleep(Number(e.target.value))}
                aria-label="Custom sleep hours"
                className="w-14 rounded-lg border border-white/10 bg-[#141614] px-2 py-1 text-right text-xs font-bold tabular-nums text-white outline-none focus:border-[var(--accent)]"
              />
              <span>hrs</span>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={24}
            step={0.5}
            value={Math.min(24, sleep)}
            onChange={(e) => updateSleep(Number(e.target.value))}
            aria-label="Hours of sleep"
            className="accent-slider my-2.5 w-full"
          />
          <div className="mb-2.5 flex justify-between text-[10px] text-[#7c827c]">
            <span>0h</span>
            <span>7.5h ideal</span>
            <span>24h</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateSleep(Math.max(0, sleep - 0.5))}
              aria-label="Decrease sleep by 0.5 hours"
              className="flex h-9 flex-1 items-center justify-center gap-1 rounded-full border border-white/10 bg-[#151715] text-xs font-semibold text-white/80 hover:text-white active:scale-95"
            >
              <Minus className="h-3.5 w-3.5" /> 0.5h
            </button>
            <button
              type="button"
              onClick={() => updateSleep(Math.min(24, sleep + 0.5))}
              aria-label="Increase sleep by 0.5 hours"
              className="flex h-9 flex-[1.2] items-center justify-center gap-1 rounded-full bg-[var(--accent)] text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110 active:scale-95"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" /> 0.5h
            </button>
          </div>
        </div>

        {/* Training (custom minutes & note + 1-tap toggle) */}
        <div
          className={`rounded-2xl border p-4 transition ${
            trainingDone
              ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)]'
              : 'border-white/[0.06] bg-[#1d201d]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={toggleTraining}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  trainingDone
                    ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'bg-white/[0.06] text-[var(--accent)]'
                }`}
              >
                {trainingDone ? (
                  <Check className="h-5 w-5 stroke-[3]" />
                ) : (
                  <Dumbbell className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">Training</p>
                <p className="tabular-nums truncate text-xs text-[#9aa09a]">
                  {trainedThisWeek} / {trainingTarget} wk
                  {trainingMinutes > 0 ? ` · ${trainingMinutes}m` : ''}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTrainingExpanded((v) => !v)}
              aria-label="Customize training details"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[#c5cbc5] hover:text-white"
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  trainingExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {trainingNote && !trainingExpanded && (
            <p className="mt-2 truncate text-[11px] font-medium text-white/80">
              {trainingNote}
            </p>
          )}

          {trainingExpanded && (
            <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateTrainingDetails(Math.max(0, trainingMinutes - 15), trainingNote)
                  }
                  className="rounded-full border border-white/10 bg-[#151715] px-2.5 py-1.5 text-[11px] font-semibold text-white/85"
                >
                  -15m
                </button>
                <input
                  type="number"
                  min={0}
                  max={600}
                  value={trainingMinutes || ''}
                  onChange={(e) =>
                    updateTrainingDetails(Number(e.target.value), trainingNote)
                  }
                  placeholder="Minutes"
                  className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#141614] px-2.5 py-1.5 text-center text-xs tabular-nums text-white outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateTrainingDetails(trainingMinutes + 15, trainingNote)
                  }
                  className="rounded-full bg-[var(--accent)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--accent-text)]"
                >
                  +15m
                </button>
              </div>
              <input
                type="text"
                value={trainingNote}
                onChange={(e) =>
                  updateTrainingDetails(trainingMinutes, e.target.value)
                }
                placeholder="Workout note (e.g. Push day, 5k run)"
                className="w-full rounded-xl border border-white/10 bg-[#141614] px-3 py-1.5 text-xs text-white placeholder-[#696f69] outline-none focus:border-[var(--accent)]"
              />
            </div>
          )}
        </div>

        {/* Reading (custom exact page input + quick buttons) */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#1d201d] p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
              <BookOpen className="h-4 w-4 text-[var(--accent)]" /> Reading
            </span>
            <div className="flex items-center gap-1 text-xs font-semibold text-[#b4bab4]">
              <input
                type="number"
                min={0}
                max={999}
                value={pagesRead}
                onChange={(e) => updatePages(Number(e.target.value))}
                aria-label="Custom pages read"
                className="w-14 rounded-lg border border-white/10 bg-[#141614] px-2 py-1 text-right text-xs font-bold tabular-nums text-white outline-none focus:border-[var(--accent)]"
              />
              <span className="tabular-nums">/ {pagesTarget} pg</span>
            </div>
          </div>

          <div className="mb-3 h-2 overflow-hidden rounded-full bg-[#2a2e2a]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${Math.min(100, (pagesRead / Math.max(1, pagesTarget)) * 100)}%` }}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updatePages(pagesRead - 5)}
              className="flex h-9 flex-1 items-center justify-center rounded-full border border-white/10 bg-[#151715] text-xs font-semibold text-white/80 hover:text-white active:scale-95"
            >
              -5
            </button>
            <button
              type="button"
              onClick={() => updatePages(pagesRead + 5)}
              className="flex h-9 flex-1 items-center justify-center rounded-full bg-white/[0.09] text-xs font-semibold text-white hover:bg-white/[0.15] active:scale-95"
            >
              +5
            </button>
            <button
              type="button"
              onClick={() => updatePages(pagesTarget)}
              className="flex h-9 flex-[1.4] items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-[var(--accent-text)] hover:brightness-110 active:scale-95"
            >
              Hit {pagesTarget}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
