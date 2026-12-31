import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import {
  formatClock,
  formatHeroDate,
  getDayOfYear,
  parseISODate,
  toISODate,
} from '../../utils/date';
import { SkyLandscape } from '../layout/SkyLandscape';
import { MonthArtSVG } from '../year/MonthArtSVG';

export function SkyHeroCard() {
  const selectedDate = usePlannerStore((s) => s.selectedDate);
  const setSelectedDate = usePlannerStore((s) => s.setSelectedDate);
  const shiftDate = usePlannerStore((s) => s.shiftDate);
  const getTodayWord = usePlannerStore((s) => s.getTodayWord);
  const autoMonthlySky = usePlannerStore((s) => s.autoMonthlySky);
  const data = usePlannerStore((s) => s.data);
  const entry = usePlannerStore((s) => s.data.days[s.selectedDate]);

  const [now, setNow] = useState(() => new Date());
  const prevTodayRef = useRef(toISODate(new Date()));

  useEffect(() => {
    let timeoutId = 0;

    const tick = () => {
      const current = new Date();
      setNow(current);
      const currentTodayIso = toISODate(current);
      if (currentTodayIso !== prevTodayRef.current) {
        const wasViewingPrevToday =
          usePlannerStore.getState().selectedDate === prevTodayRef.current;
        prevTodayRef.current = currentTodayIso;
        if (wasViewingPrevToday) {
          usePlannerStore.getState().setSelectedDate(currentTodayIso);
        }
      }
      // Align next tick precisely to the next whole second
      const delay = Math.max(50, 1000 - (current.getMilliseconds()));
      timeoutId = window.setTimeout(tick, delay);
    };

    tick();
    return () => window.clearTimeout(timeoutId);
  }, []);

  const clock = formatClock(now);
  const realTodayIso = toISODate(now);
  const isViewingToday = selectedDate === realTodayIso;
  const selectedMonth = parseISODate(selectedDate).getMonth();
  const dayMeta = getDayOfYear(selectedDate);
  const todayWord = getTodayWord(selectedDate);
  const greetingName = data.profile.name ? `, ${data.profile.name}` : '';

  const greeting = entry?.closed
    ? `Day closed${greetingName}`
    : now.getHours() < 12
      ? `Rise and shine${greetingName}`
      : now.getHours() < 17
        ? `Stay focused${greetingName}`
        : `Wind down well${greetingName}`;

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-white/10 shadow-2xl shadow-black/40">
      <div className="absolute inset-0">
        {autoMonthlySky && !entry?.closed ? (
          <MonthArtSVG month={selectedMonth} />
        ) : (
          <SkyLandscape sunrise={entry?.closed} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/22 to-black/35" />
      </div>

      <div className="relative z-10 flex min-h-[300px] flex-col justify-between p-5 sm:min-h-[340px] sm:p-7">
        {/* Top row: Date switcher + accurate live HH:MM:SS clock */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <div className="inline-flex items-center gap-0.5 rounded-full bg-black/35 px-1.5 py-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => shiftDate(-1)}
                aria-label="Previous day"
                className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="tabular-nums px-1.5 text-xs font-semibold text-white sm:text-sm">
                {formatHeroDate(selectedDate)}
              </span>
              <button
                type="button"
                onClick={() => shiftDate(1)}
                aria-label="Next day"
                className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {!isViewingToday && (
              <button
                type="button"
                onClick={() => setSelectedDate(realTodayIso)}
                className="rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent-text)] shadow transition hover:brightness-110"
              >
                Today
              </button>
            )}
          </div>

          <div className="inline-flex min-w-[116px] items-baseline justify-center rounded-full bg-black/35 px-3 py-1.5 backdrop-blur-md">
            <span className="tabular-nums text-base font-bold tracking-tight text-white sm:text-lg">
              {clock.time}
            </span>
            <span className="tabular-nums text-xs font-semibold text-[var(--accent)]">
              :{clock.seconds}
            </span>
            <span className="ml-1 text-[11px] font-medium text-white/80">
              {clock.period}
            </span>
          </div>
        </div>

        {/* Bottom headline */}
        <div className="max-w-md pt-16">
          <p className="text-sm font-medium text-white/90">{greeting}</p>
          <h2 className="mt-1 text-4xl font-extrabold leading-[1.02] tracking-tight text-white sm:text-5xl">
            {data.profile.yearLine}
          </h2>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-white/80 sm:text-sm">
            <span className="tabular-nums">
              Day {dayMeta.day} of {dayMeta.total}
            </span>
            <span className="h-1 w-1 rounded-full bg-[var(--accent)]" />
            <span>
              Today&apos;s word:{' '}
              <strong className="font-bold text-white">{todayWord}</strong>
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
