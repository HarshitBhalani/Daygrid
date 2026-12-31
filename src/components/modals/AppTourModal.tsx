import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ArrowRight,
  ArrowLeft,
  Sun,
  CalendarRange,
  Sparkles,
  Compass,
  Palette,
} from 'lucide-react';
import type { TabId } from '../../types/planner';
import { CURRENT_YEAR } from '../../utils/date';
import { usePlannerStore } from '../../store/usePlannerStore';

interface AppTourModalProps {
  open: boolean;
  onClose: () => void;
  onStartSetup: () => void;
}

interface TourStep {
  tab?: TabId;
  badge: string;
  title: string;
  body: string;
  icon: typeof Sun;
}

const TOUR_STEPS: TourStep[] = [
  {
    tab: 'today',
    badge: 'Welcome · 1 of 5',
    title: 'Today — 3 minutes a day',
    body: 'Track daily habits with streaks, pick your Top 3 priorities, log water, sleep, training (with minutes & notes), and exact pages read. Close the day as a sunrise.',
    icon: Sun,
  },
  {
    tab: 'week',
    badge: 'Week · 2 of 5',
    title: 'Plan every hour visually',
    body: 'Full 24-hour scrollable calendar auto-centered on the current time. Add/delete custom categories, attach optional links & notes to blocks, drag to move, Undo, or import .ics calendars.',
    icon: CalendarRange,
  },
  {
    tab: 'vision',
    badge: 'Vision · 3 of 5',
    title: 'Goals, Globe, Jars & Letter',
    body: `Create illustrated goal posters, pick Manifesting ${CURRENT_YEAR} words (feeds Today), spin the real 3D World Globe to pin places, fill savings jars, and seal a letter until 31 Dec ${CURRENT_YEAR}.`,
    icon: Sparkles,
  },
  {
    tab: 'year',
    badge: 'Year · 4 of 5',
    title: '12 months at a glance',
    body: 'Twelve unique seasonal month cards (up to 3 plans each), Dates that matter with optional 1-tap holidays & tax dates, Roadmap + Monthly check-in, 27 things, Life check, and your customizable Rhythm.',
    icon: Compass,
  },
  {
    badge: 'Make it yours · 5 of 5',
    title: 'Themes, Sound & Privacy',
    body: 'Tap the Palette icon for 10 sky themes (or Auto by month), Sound icon for gentle milestone chimes only, and Sliders for backup/restore. Everything stays 100% private on your device.',
    icon: Palette,
  },
];

export function AppTourModal({
  open,
  onClose,
  onStartSetup,
}: AppTourModalProps) {
  const setActiveTab = usePlannerStore((s) => s.setActiveTab);
  const completeTour = usePlannerStore((s) => s.completeTour);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (open) {
      setStep(0);
      setActiveTab('today');
    }
  }, [open, setActiveTab]);

  const current = TOUR_STEPS[step];
  const Icon = current.icon;
  const isLast = step === TOUR_STEPS.length - 1;

  const goTo = (nextStep: number) => {
    setStep(nextStep);
    const targetTab = TOUR_STEPS[nextStep]?.tab;
    if (targetTab) setActiveTab(targetTab);
  };

  const handleFinish = (openSetup: boolean) => {
    completeTour();
    setActiveTab('today');
    onClose();
    if (openSetup) onStartSetup();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-[2px] sm:items-center sm:p-4"
        >
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md rounded-3xl border border-[var(--accent)]/40 bg-[#141714]/95 p-5 shadow-2xl shadow-black/70 backdrop-blur-xl sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[11px] font-bold text-[var(--accent)]">
                <Icon className="h-3.5 w-3.5" /> {current.badge}
              </span>
              <button
                type="button"
                onClick={() => handleFinish(false)}
                aria-label="Skip tour"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="font-display text-3xl font-black uppercase leading-none text-white">
              {current.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#c6ccc6]">
              {current.body}
            </p>

            {/* Step progress dots */}
            <div className="mt-5 flex items-center gap-1.5">
              {TOUR_STEPS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`Go to step ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === step
                      ? 'w-7 bg-[var(--accent)]'
                      : 'w-2 bg-white/20 hover:bg-white/40'
                  }`}
                />
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => (step === 0 ? handleFinish(false) : goTo(step - 1))}
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-2.5 text-xs font-semibold text-[#b8beb8] hover:text-white"
              >
                {step === 0 ? (
                  'Skip'
                ) : (
                  <>
                    <ArrowLeft className="h-3.5 w-3.5" /> Back
                  </>
                )}
              </button>

              {!isLast ? (
                <button
                  type="button"
                  onClick={() => goTo(step + 1)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-6 py-2.5 text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110 active:scale-95"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleFinish(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-6 py-2.5 text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110 active:scale-95"
                >
                  Set up my {CURRENT_YEAR} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
