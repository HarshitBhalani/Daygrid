import { useState } from 'react';
import { Check, Plus, Trash2, Sparkles } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';

export function Top3Card() {
  const selectedDate = usePlannerStore((s) => s.selectedDate);
  const data = usePlannerStore((s) => s.data);
  const addTopTask = usePlannerStore((s) => s.addTopTask);
  const toggleTopTask = usePlannerStore((s) => s.toggleTopTask);
  const deleteTopTask = usePlannerStore((s) => s.deleteTopTask);
  const pullTopTasksFromGoals = usePlannerStore((s) => s.pullTopTasksFromGoals);

  const [input, setInput] = useState('');
  const tasks = data.days[selectedDate]?.top3 ?? [];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || tasks.length >= 3) return;
    addTopTask(input);
    setInput('');
  };

  return (
    <section className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-white">Top 3</h3>
          <p className="text-xs text-[#8b918b]">Only three tasks today</p>
        </div>
        <button
          type="button"
          onClick={pullTopTasksFromGoals}
          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent-soft)]"
        >
          <Sparkles className="h-3.5 w-3.5" /> Pull from goals
        </button>
      </div>

      <div className="space-y-2.5">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="flex min-h-[50px] items-center gap-3 rounded-2xl border border-white/[0.06] bg-[#1e211e] px-3 py-2"
          >
            <button
              type="button"
              onClick={() => toggleTopTask(task.id)}
              aria-label={`Toggle ${task.title}`}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                task.done
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'border-white/25 bg-transparent text-transparent'
              }`}
            >
              <Check className="h-4 w-4 stroke-[3]" />
            </button>
            <span
              className={`min-w-0 flex-1 text-sm font-medium ${
                task.done ? 'text-[#808680] line-through' : 'text-white'
              }`}
            >
              {task.title}
            </span>
            <button
              type="button"
              onClick={() => deleteTopTask(task.id)}
              aria-label="Delete task"
              className="rounded-full p-1.5 text-[#6e746e] transition hover:bg-white/10 hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {tasks.length === 0 && (
          <p className="rounded-2xl border border-dashed border-white/10 px-4 py-4 text-center text-xs text-[#7c827c]">
            Add your 3 most important tasks, or tap &ldquo;Pull from goals&rdquo;.
          </p>
        )}
      </div>

      {tasks.length < 3 && (
        <form onSubmit={handleAdd} className="mt-3 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Add priority #${tasks.length + 1}`}
            className="min-w-0 flex-1 rounded-full border border-white/10 bg-[#1e211e] px-4 py-2.5 text-sm text-white placeholder-[#696f69] outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            aria-label="Add task"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-text)] transition hover:brightness-110 active:scale-95"
          >
            <Plus className="h-5 w-5 stroke-[2.5]" />
          </button>
        </form>
      )}
    </section>
  );
}
