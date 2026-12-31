import { useEffect, useState } from 'react';
import { Sun, RotateCcw } from 'lucide-react';
import type { DayMood } from '../../types/planner';
import { usePlannerStore } from '../../store/usePlannerStore';

const MOODS: { id: DayMood; emoji: string; label: string }[] = [
  { id: 'great', emoji: '😄', label: 'Great' },
  { id: 'good', emoji: '🙂', label: 'Good' },
  { id: 'okay', emoji: '😐', label: 'Okay' },
  { id: 'low', emoji: '😔', label: 'Low' },
  { id: 'tired', emoji: '😴', label: 'Tired' },
];

export function CloseDayCard() {
  const selectedDate = usePlannerStore((s) => s.selectedDate);
  const data = usePlannerStore((s) => s.data);
  const closeDay = usePlannerStore((s) => s.closeDay);
  const reopenDay = usePlannerStore((s) => s.reopenDay);

  const entry = data.days[selectedDate];
  const [mood, setMood] = useState<DayMood>(entry?.mood ?? 'good');
  const [reflection, setReflection] = useState(entry?.reflection ?? '');

  useEffect(() => {
    setMood(entry?.mood ?? 'good');
    setReflection(entry?.reflection ?? '');
  }, [selectedDate, entry?.mood, entry?.reflection]);

  if (entry?.closed) {
    const selectedMood = MOODS.find((m) => m.id === entry.mood) ?? MOODS[1];
    return (
      <section className="rounded-3xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Sun className="h-3.5 w-3.5" /> Day closed
            </p>
            <h3 className="mt-1 text-lg font-bold text-white">
              {selectedMood.emoji} {selectedMood.label} day — turned into a sunrise
            </h3>
            {entry.reflection && (
              <p className="mt-2 text-sm leading-relaxed text-[#d7ddd7]">
                &ldquo;{entry.reflection}&rdquo;
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={reopenDay}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-1.5 text-xs font-semibold text-white hover:bg-black/45"
          >
            <RotateCcw className="h-3 w-3" /> Edit
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
      <div className="mb-4 flex items-center gap-2">
        <Sun className="h-4 w-4 text-[var(--accent)]" />
        <div>
          <h3 className="text-base font-bold text-white">Close the day</h3>
          <p className="text-xs text-[#8b918b]">
            Pick your mood at night — your day becomes a sunrise.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {MOODS.map((m) => {
          const active = mood === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMood(m.id)}
              className={`flex flex-col items-center gap-1 rounded-2xl border py-2.5 transition active:scale-95 ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-white'
                  : 'border-white/[0.06] bg-[#1d201d] text-[#a6aca6] hover:border-white/15'
              }`}
            >
              <span className="text-xl leading-none">{m.emoji}</span>
              <span className="text-[11px] font-semibold">{m.label}</span>
            </button>
          );
        })}
      </div>

      <textarea
        rows={2}
        value={reflection}
        onChange={(e) => setReflection(e.target.value)}
        placeholder="One win or thought from today (optional)..."
        className="mt-3 w-full rounded-2xl border border-white/10 bg-[#1d201d] px-3.5 py-2.5 text-sm text-white placeholder-[#696f69] outline-none focus:border-[var(--accent)]"
      />

      <button
        type="button"
        onClick={() => closeDay(mood, reflection)}
        className="mt-3 w-full rounded-full bg-[var(--accent)] py-3 text-sm font-bold text-[var(--accent-text)] transition hover:brightness-110 active:scale-[0.98]"
      >
        Close today as a sunrise
      </button>
    </section>
  );
}
