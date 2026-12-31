import { motion } from 'framer-motion';
import type { TabId } from '../../types/planner';
import { usePlannerStore } from '../../store/usePlannerStore';

const TABS: { id: TabId; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'Week' },
  { id: 'vision', label: 'Vision' },
  { id: 'year', label: 'Year' },
];

export function TabBar() {
  const activeTab = usePlannerStore((s) => s.activeTab);
  const setActiveTab = usePlannerStore((s) => s.setActiveTab);

  return (
    <nav aria-label="Planner sections" className="mx-auto max-w-5xl px-4 pt-3 sm:px-6">
      <div className="grid grid-cols-4 rounded-full border border-white/[0.08] bg-[#161816] p-1">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative rounded-full py-2.5 text-sm font-semibold transition-colors ${
                isActive ? 'text-[var(--accent-text)]' : 'text-[#b5bab5] hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="active-tab-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-0 rounded-full bg-[var(--accent)]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 h-0.5 w-full overflow-hidden rounded-full bg-white/[0.05]">
        <motion.div
          className="h-full w-1/4 rounded-full bg-[var(--accent)]"
          animate={{
            x: `${TABS.findIndex((t) => t.id === activeTab) * 100}%`,
          }}
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
        />
      </div>
    </nav>
  );
}
