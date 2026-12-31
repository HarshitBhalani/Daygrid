import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { DEFAULT_HABIT_SUGGESTIONS } from '../../data/defaultYear';
import { getPast7Dates } from '../../utils/date';

export function HabitsCard() {
  const selectedDate = usePlannerStore((s) => s.selectedDate);
  const data = usePlannerStore((s) => s.data);
  const toggleHabit = usePlannerStore((s) => s.toggleHabit);
  const updateHabitTitle = usePlannerStore((s) => s.updateHabitTitle);
  const updateHabitCue = usePlannerStore((s) => s.updateHabitCue);
  const addHabit = usePlannerStore((s) => s.addHabit);
  const deleteHabit = usePlannerStore((s) => s.deleteHabit);
  const getHabitStreak = usePlannerStore((s) => s.getHabitStreak);

  const [editing, setEditing] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCue, setNewCue] = useState('');

  const entry = data.days[selectedDate];
  const completedIds = entry?.completedHabitIds ?? [];
  const activeCompletedCount = data.habits.filter((h) =>
    completedIds.includes(h.id)
  ).length;
  const streak = getHabitStreak(selectedDate);
  const last7 = getPast7Dates(selectedDate);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addHabit(newTitle, newCue);
    setNewTitle('');
    setNewCue('');
  };

  return (
    <section
      style={{ overflowAnchor: 'none' }}
      className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-white">Habits</h3>
          <p className="text-xs text-[#8b918b]">
            {data.habits.length === 0
              ? 'No habits added yet'
              : `${activeCompletedCount} of ${data.habits.length} done today`}
          </p>
        </div>
        {data.habits.length > 0 && (
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent-soft)]"
          >
            {editing ? 'Done' : 'Edit'}
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        {data.habits.length === 0 && !editing && (
          <div className="rounded-2xl border border-dashed border-white/10 p-4">
            <p className="text-xs font-medium text-[#b5bbb5]">
              Start with 3 simple daily habits (not 10). Tap to add:
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {DEFAULT_HABIT_SUGGESTIONS.map((s) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => addHabit(s.title, s.cue)}
                  className="rounded-full border border-white/10 bg-[#1e211e] px-3 py-1.5 text-[11px] font-semibold text-white/90 transition hover:border-[var(--accent)]/60 hover:text-[var(--accent)]"
                >
                  + {s.title}
                </button>
              ))}
            </div>
          </div>
        )}
        {data.habits.map((habit) => {
          const done = completedIds.includes(habit.id);
          return (
            <div key={habit.id} className="rounded-2xl">
              {!editing ? (
                <button
                  type="button"
                  onClick={() => toggleHabit(habit.id)}
                  className="flex min-h-[56px] w-full items-center gap-3.5 rounded-2xl px-2 py-2 text-left transition-colors duration-150 hover:bg-white/[0.03]"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150 ${
                      done
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]'
                        : 'border-white/25 bg-transparent text-transparent'
                    }`}
                  >
                    <Check className="h-4 w-4 stroke-[3]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-semibold transition-colors duration-150 ${
                        done ? 'text-[#8e958e] line-through' : 'text-white'
                      }`}
                    >
                      {habit.title}
                    </p>
                    <p className="truncate text-xs text-[#7c837c]">
                      {habit.cue}
                    </p>
                  </div>
                </button>
              ) : (
                <div className="flex items-center gap-2 rounded-2xl border border-white/[0.07] bg-[#1e211e] p-2.5">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <input
                      type="text"
                      value={habit.title}
                      onChange={(e) => updateHabitTitle(habit.id, e.target.value)}
                      placeholder="Habit name"
                      className="w-full rounded-lg border border-white/10 bg-[#141614] px-2.5 py-1.5 text-sm font-semibold text-white outline-none focus:border-[var(--accent)]"
                    />
                    <input
                      type="text"
                      value={habit.cue}
                      onChange={(e) => updateHabitCue(habit.id, e.target.value)}
                      placeholder="When do you do this?"
                      className="w-full rounded-lg border border-white/10 bg-[#141614] px-2.5 py-1.5 text-xs text-[#d2d7d2] outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      deleteHabit(habit.id);
                      if (data.habits.length <= 1) setEditing(false);
                    }}
                    aria-label={`Remove ${habit.title}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-red-400/80 hover:bg-red-500/10 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {(editing || data.habits.length === 0) && (
        <form onSubmit={handleAdd} className="mt-3 space-y-2 border-t border-white/[0.06] pt-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="New habit name"
              className="rounded-xl border border-white/10 bg-[#1f221f] px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
            />
            <input
              type="text"
              value={newCue}
              onChange={(e) => setNewCue(e.target.value)}
              placeholder="Cue (e.g. After coffee)"
              className="rounded-xl border border-white/10 bg-[#1f221f] px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent)]"
          >
            <Plus className="h-3.5 w-3.5" /> Add habit
          </button>
        </form>
      )}

      {/* Streak + 7-day dot matrix */}
      {data.habits.length > 0 && (
        <div className="mt-5 border-t border-white/[0.06] pt-4">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              Change when you do them
            </button>
            <span className="tabular-nums text-xs font-medium text-[#b8beb8]">
              <strong className="font-bold text-white">{streak}</strong> full{' '}
              {streak === 1 ? 'day' : 'days'} in a row
            </span>
          </div>

          <div className="space-y-1.5">
            {data.habits.slice(0, 5).map((habit) => (
              <div key={habit.id} className="flex items-center justify-between gap-2">
                <span className="max-w-[52%] truncate text-[11px] text-[#8d948d]">
                  {habit.title}
                </span>
                <div className="flex items-center gap-1.5">
                  {last7.map((dIso) => {
                    const done = data.days[dIso]?.completedHabitIds.includes(habit.id);
                    return (
                      <span
                        key={dIso}
                        title={`${dIso}: ${done ? 'Done' : 'Missed'}`}
                        className={`h-3.5 w-3.5 rounded-[5px] transition-colors ${
                          done
                            ? 'bg-[var(--accent)]'
                            : 'border border-white/10 bg-[#232623]'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
