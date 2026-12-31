import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Goal } from '../../types/planner';
import { CURRENT_YEAR } from '../../utils/date';
import { usePlannerStore } from '../../store/usePlannerStore';
import { GoalArtSVG } from './GoalArtSVG';
import { GoalModal } from './GoalModal';
import { WordsMarquee } from './WordsMarquee';
import { PlacesCard } from './PlacesCard';
import { MoneyJarsCard } from './MoneyJarsCard';
import { LetterCard } from './LetterCard';

export function VisionTab() {
  const data = usePlannerStore((s) => s.data);
  const addGoal = usePlannerStore((s) => s.addGoal);
  const updateGoal = usePlannerStore((s) => s.updateGoal);
  const deleteGoal = usePlannerStore((s) => s.deleteGoal);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const openNewGoal = () => {
    setEditingGoal(null);
    setModalOpen(true);
  };

  const openEditGoal = (g: Goal) => {
    setEditingGoal(g);
    setModalOpen(true);
  };

  const handleSaveGoal = (payload: Omit<Goal, 'id'>, existingId?: string) => {
    if (existingId) {
      updateGoal(existingId, payload);
    } else {
      addGoal(payload);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-4xl font-black uppercase leading-none text-white sm:text-5xl">
            Every goal gets a poster
          </h2>
          <p className="mt-1.5 text-sm text-[#9ca29c]">
            Tap a poster to edit its progress, &ldquo;done&rdquo; line, or next step.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewGoal}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110 active:scale-95"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" /> Add goal
        </button>
      </div>

      {/* Goal Poster Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {data.goals.map((goal) => (
          <button
            key={goal.id}
            type="button"
            onClick={() => openEditGoal(goal)}
            className="group relative overflow-hidden rounded-[26px] border border-white/10 bg-[#161816] text-left transition hover:border-[var(--accent)]/55 active:scale-[0.99]"
          >
            <div className="relative h-52 w-full overflow-hidden">
              <GoalArtSVG kind={goal.art} className="transition-transform duration-500 group-hover:scale-[1.03]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <span className="absolute right-4 top-4 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-bold text-[var(--accent)] backdrop-blur-md">
                Q{goal.quarter} · {goal.progress}%
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
                  {goal.area}
                </p>
                <h3 className="mt-1 text-xl font-extrabold leading-tight text-white">
                  {goal.title}
                </h3>
                <p className="mt-1.5 truncate text-xs text-white/80">
                  Next: {goal.nextStep}
                </p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
              </div>
            </div>
          </button>
        ))}

        {data.goals.length === 0 && (
          <button
            type="button"
            onClick={openNewGoal}
            className="flex h-48 flex-col items-center justify-center gap-2 rounded-[26px] border border-dashed border-white/15 bg-[#161816] text-[#9ea49e] transition hover:border-[var(--accent)]/60 hover:text-white md:col-span-2"
          >
            <Plus className="h-6 w-6 text-[var(--accent)]" />
            <span className="text-sm font-semibold">Create your first {CURRENT_YEAR} goal poster</span>
          </button>
        )}
      </div>

      {/* Manifesting Words Marquee */}
      <WordsMarquee />

      {/* Places & Money */}
      <PlacesCard />
      <MoneyJarsCard />

      {/* Sealed Letter */}
      <LetterCard />

      <GoalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialGoal={editingGoal}
        onSave={handleSaveGoal}
        onDelete={deleteGoal}
      />
    </div>
  );
}
