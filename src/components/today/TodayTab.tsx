import { ArrowRight, CalendarDays } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { formatCountdown, parseISODate, MONTH_SHORT } from '../../utils/date';
import { SkyHeroCard } from './SkyHeroCard';
import { DailyQuoteCard } from './DailyQuoteCard';
import { HabitsCard } from './HabitsCard';
import { Top3Card } from './Top3Card';
import { BodyMindCard } from './BodyMindCard';
import { CloseDayCard } from './CloseDayCard';

interface TodayTabProps {
  onOpenOnboarding: () => void;
}

export function TodayTab({ onOpenOnboarding }: TodayTabProps) {
  const selectedDate = usePlannerStore((s) => s.selectedDate);
  const data = usePlannerStore((s) => s.data);
  const setActiveTab = usePlannerStore((s) => s.setActiveTab);

  const entry = data.days[selectedDate];
  const completedIds = entry?.completedHabitIds ?? [];
  const habitsDone = data.habits.filter((h) => completedIds.includes(h.id)).length;
  const habitsTotal = data.habits.length;
  const top3Done = (entry?.top3 ?? []).filter((t) => t.done).length;
  const top3Total = (entry?.top3 ?? []).length;
  const totalItems = habitsTotal + top3Total;
  const doneItems = habitsDone + top3Done;
  const pct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

  const nextHabit = data.habits.find(
    (h) => !(entry?.completedHabitIds ?? []).includes(h.id)
  );
  const nextTask = (entry?.top3 ?? []).find((t) => !t.done);
  const nextActionText =
    totalItems === 0
      ? 'Add your first habit or Top 3 priority'
      : nextTask?.title ??
        nextHabit?.title ??
        'Everything planned for today is done!';

  const upcoming = [...data.importantDates]
    .filter((d) => d.date >= selectedDate)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  const ringRadius = 18;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <div className="space-y-4">
      {/* First-time setup banner (clean — disappears after setup) */}
      {!data.onboardingDone && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/30 bg-[#161816] px-4 py-3.5">
          <div>
            <p className="text-sm font-semibold text-white">
              Make Focus 2027 yours
            </p>
            <p className="text-xs text-[#8f958f]">
              Set your name, word for the year, and first goal. Everything stays on your device.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110 active:scale-95"
          >
            Start my year <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Responsive layout: single column mobile, balanced 2-col desktop */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <SkyHeroCard />

          {/* Do this next progress strip */}
          <div className="flex items-center gap-3.5 rounded-3xl border border-white/[0.07] bg-[#161816] px-4 py-3.5">
            <div className="relative h-12 w-12 shrink-0">
              <svg viewBox="0 0 44 44" className="h-12 w-12 -rotate-90">
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke="#292d29"
                  strokeWidth="4"
                />
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <span className="tabular-nums absolute inset-0 flex items-center justify-center text-[11px] font-bold text-white">
                {pct}%
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                Do this next
              </p>
              <p className="truncate text-sm font-semibold text-white">
                {nextActionText}
              </p>
            </div>
          </div>

          {/* Daily motivational quote (365 unique quotes) */}
          <DailyQuoteCard />

          {/* Coming up dates preview */}
          <div className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
                <CalendarDays className="h-4 w-4 text-[var(--accent)]" />
                Coming up
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('year')}
                className="text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                {upcoming.length > 0 ? 'All dates' : 'Add dates'}
              </button>
            </div>
            {upcoming.length > 0 ? (
              <div className="space-y-2">
                {upcoming.map((item) => {
                  const d = parseISODate(item.date);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#1d201d] px-3 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="tabular-nums w-12 shrink-0 text-xs font-bold text-white">
                          {d.getDate()} {MONTH_SHORT[d.getMonth()]}
                        </span>
                        <span className="truncate text-xs font-medium text-[#d2d7d2]">
                          {item.title}
                        </span>
                      </div>
                      <span className="shrink-0 text-[11px] font-semibold text-[var(--accent)]">
                        {formatCountdown(selectedDate, item.date)}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#7c827c]">
                No upcoming dates yet. Add birthdays, renewals, or holidays in the Year tab.
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <HabitsCard />
          <Top3Card />
          <BodyMindCard />
          <CloseDayCard />
        </div>
      </div>
    </div>
  );
}
