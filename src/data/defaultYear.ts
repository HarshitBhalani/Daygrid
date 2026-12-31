import { CURRENT_YEAR } from '../utils/date';
import { DEFAULT_BLOCK_CATEGORIES } from '../utils/week';
import type { PlannerData } from '../types/planner';

export const DEFAULT_HABIT_SUGGESTIONS: { title: string; cue: string }[] = [
  { title: 'Move my body for 30 min', cue: 'When I wake up' },
  { title: 'Two hours of deep work', cue: 'When I sit at my desk' },
  { title: 'Read 20 pages', cue: 'When I get into bed' },
  { title: 'No phone after 10 pm', cue: 'At my nightstand' },
  { title: 'Write 3 lines in journal', cue: 'After dinner' },
];

export function createEmptyPlannerData(name = ''): PlannerData {
  return {
    profile: {
      name: name.trim(),
      yearWord: 'FOCUS',
      yearLine: `${CURRENT_YEAR} is my year`,
      lifeAreas: ['Work', 'Money', 'Health', 'Relationships', 'Travel', 'Learning'],
      waterTarget: 8,
      pagesTarget: 20,
      trainingTarget: 5,
    },
    habits: [],
    days: {},
    blocks: [],
    blockCategories: [...DEFAULT_BLOCK_CATEGORIES],
    goals: [],
    manifestWords: [],
    customWords: [],
    places: [],
    savingsJars: [],
    letter: {
      body: '',
      sealed: false,
      unlockDate: `${CURRENT_YEAR}-12-31`,
    },
    monthPlans: {},
    importantDates: [],
    things27: [],
    lifeRatings: {},
    checkins: {},
    onboardingDone: false,
  };
}
