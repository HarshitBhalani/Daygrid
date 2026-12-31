import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import confetti from 'canvas-confetti';
import type {
  BlockCategoryDef,
  DayEntry,
  DayMood,
  Goal,
  Habit,
  ImportantDate,
  MonthlyCheckin,
  PlaceItem,
  PlannerData,
  PlannerNotification,
  RhythmItem,
  TabId,
  ThemeId,
  TimeBlock,
} from '../types/planner';
import { applyThemeToRoot, THEME_MAP } from '../data/themes';
import { createEmptyPlannerData } from '../data/defaultYear';
import { getSafeCategories } from '../utils/week';
import { CURRENT_YEAR, getDefault2027Date, parseISODate, addDays } from '../utils/date';
import { playChime, triggerBrowserNotification } from '../utils/audio';

function emptyDayEntry(date: string): DayEntry {
  return {
    date,
    completedHabitIds: [],
    top3: [],
    water: 0,
    sleep: 7.5,
    trainingDone: false,
    pagesRead: 0,
    closed: false,
  };
}

let toastTimer: number | null = null;
const celebratedHabitDates = new Set<string>();
let idSeq = 0;
function makeId(prefix: string): string {
  idSeq += 1;
  return `${prefix}-${Date.now()}-${idSeq}`;
}

interface PlannerStore {
  activeTab: TabId;
  selectedDate: string;
  themeId: ThemeId;
  autoMonthlySky: boolean;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  tourDone: boolean;
  data: PlannerData;
  toast: PlannerNotification | null;
  pwaPromptEvent: Event | null;
  onboardingModalOpen: boolean;
  blockHistory: TimeBlock[][];

  // Derived helpers
  getDayEntry: (date: string) => DayEntry;
  getHabitStreak: (anchorDate: string) => number;
  getTodayWord: (date: string) => string;
  ensureReady: () => boolean;
  setOnboardingModalOpen: (open: boolean) => void;

  // Navigation / global controls
  setActiveTab: (tab: TabId) => void;
  setSelectedDate: (date: string) => void;
  shiftDate: (offset: number) => void;
  setTheme: (themeId: ThemeId) => void;
  setAutoMonthlySky: (enabled: boolean) => void;
  toggleSound: () => void;
  enableNotifications: () => Promise<void>;
  completeTour: () => void;
  setPwaPromptEvent: (evt: Event | null) => void;
  notify: (
    n: Omit<PlannerNotification, 'id'>,
    chime?: 'notification' | 'celebration' | 'sunrise'
  ) => void;
  dismissToast: () => void;

  // Onboarding / settings
  startMyYear: (name: string, word: string, firstGoal: string) => void;
  updateSettings: (payload: {
    name: string;
    yearWord: string;
    yearLine: string;
    habits: Habit[];
    lifeAreas: string[];
    waterTarget: number;
    pagesTarget: number;
    trainingTarget: number;
  }) => void;
  addLifeArea: (area: string) => void;
  importData: (data: PlannerData) => void;
  resetAllData: () => void;

  // Today tab actions
  toggleHabit: (habitId: string) => void;
  updateHabitTitle: (habitId: string, title: string) => void;
  updateHabitCue: (habitId: string, cue: string) => void;
  addHabit: (title: string, cue: string) => void;
  deleteHabit: (habitId: string) => void;
  addTopTask: (title: string, fromGoalId?: string) => void;
  toggleTopTask: (taskId: string) => void;
  deleteTopTask: (taskId: string) => void;
  pullTopTasksFromGoals: () => void;
  updateWater: (delta: number) => void;
  setWater: (val: number) => void;
  updateSleep: (val: number) => void;
  toggleTraining: () => void;
  updateTrainingDetails: (minutes: number, note: string) => void;
  updatePages: (val: number) => void;
  closeDay: (mood: DayMood, reflection: string) => void;
  reopenDay: () => void;

  // Week tab actions
  addBlock: (block: Omit<TimeBlock, 'id'>) => void;
  updateBlock: (id: string, patch: Partial<TimeBlock>) => void;
  deleteBlock: (id: string) => void;
  copyLastWeek: (mondayIso: string) => void;
  importBlocks: (blocks: TimeBlock[]) => void;
  undoLastBlockChange: () => void;
  addBlockCategory: (label: string, bg: string, text: string) => void;
  deleteBlockCategory: (id: string) => void;

  // Vision tab actions
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  toggleManifestWord: (word: string) => void;
  addCustomManifestWord: (word: string) => void;
  addPlace: (place: Omit<PlaceItem, 'id'>) => void;
  togglePlaceStatus: (id: string) => void;
  deletePlace: (id: string) => void;
  addSavingsJar: (name: string, target: number, currency: string) => void;
  updateSavingsJar: (id: string, delta: number) => void;
  deleteSavingsJar: (id: string) => void;
  saveLetter: (body: string, sealed: boolean) => void;

  // Year tab actions
  addMonthPlan: (month: number, text: string) => void;
  toggleMonthPlan: (month: number, planId: string) => void;
  deleteMonthPlan: (month: number, planId: string) => void;
  addImportantDate: (item: Omit<ImportantDate, 'id'>) => void;
  updateImportantDate: (id: string, patch: Partial<Omit<ImportantDate, 'id'>>) => void;
  deleteImportantDate: (id: string) => void;
  mergeImportantDates: (items: ImportantDate[], label: string) => void;
  addThing27: (text: string) => void;
  toggleThing27: (id: string) => void;
  deleteThing27: (id: string) => void;
  setLifeRating: (area: string, rating: number) => void;
  saveMonthlyCheckin: (
    checkin: MonthlyCheckin,
    goalProgressMap: Record<string, number>
  ) => void;
  updateRhythm: (items: RhythmItem[]) => void;
}

export const usePlannerStore = create<PlannerStore>()(
  persist(
    (set, get) => ({
      activeTab: 'today',
      selectedDate: getDefault2027Date(),
      themeId: 'lime',
      autoMonthlySky: true,
      soundEnabled: true,
      notificationsEnabled: false,
      tourDone: false,
      data: createEmptyPlannerData(''),
      toast: null,
      pwaPromptEvent: null,
      onboardingModalOpen: false,
      blockHistory: [],

      ensureReady: () => {
        if (!get().data.onboardingDone) {
          set({ onboardingModalOpen: true });
          return false;
        }
        return true;
      },

      setOnboardingModalOpen: (open) => set({ onboardingModalOpen: open }),

      getDayEntry: (date: string) => get().data.days[date] ?? emptyDayEntry(date),

      getHabitStreak: (anchorDate: string) => {
        const { habits, days } = get().data;
        if (habits.length === 0) return 0;
        let streak = 0;
        let cursor = anchorDate;
        const todayEntry = days[cursor];
        const todayAllDone =
          todayEntry && habits.every((h) => todayEntry.completedHabitIds.includes(h.id));
        if (!todayAllDone) {
          cursor = addDays(cursor, -1);
        }
        for (let i = 0; i < 366; i++) {
          const entry = days[cursor];
          if (entry && habits.every((h) => entry.completedHabitIds.includes(h.id))) {
            streak += 1;
            cursor = addDays(cursor, -1);
          } else {
            break;
          }
        }
        return streak;
      },

      getTodayWord: (date: string) => {
        const { manifestWords, profile } = get().data;
        const pool = manifestWords.length
          ? manifestWords
          : [profile.yearWord || 'FOCUS'];
        const d = parseISODate(date);
        const idx = (d.getMonth() * 31 + d.getDate()) % pool.length;
        return pool[idx];
      },

      setActiveTab: (tab) => set({ activeTab: tab }),
      setSelectedDate: (date) => set({ selectedDate: date }),
      shiftDate: (offset) =>
        set((state) => ({ selectedDate: addDays(state.selectedDate, offset) })),

      setTheme: (themeId) => {
        applyThemeToRoot(themeId);
        set({ themeId, autoMonthlySky: false });
      },

      setAutoMonthlySky: (enabled) => set({ autoMonthlySky: enabled }),

      toggleSound: () => {
        const next = !get().soundEnabled;
        set({ soundEnabled: next });
        if (next) {
          playChime('preview', true);
          get().notify({
            title: 'Notification sound on',
            message: 'Gentle chimes will play for streaks, day close & reminders.',
            kind: 'reminder',
          });
        }
      },

      enableNotifications: async () => {
        if (typeof window === 'undefined' || !('Notification' in window)) {
          get().notify({
            title: 'Notifications unavailable',
            message: 'In-app gentle chimes will still work when the app is open.',
            kind: 'reminder',
          });
          return;
        }
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          set({ notificationsEnabled: true });
          playChime('notification', get().soundEnabled);
          triggerBrowserNotification(
            'Daygrid reminders ready',
            'You will receive calm nudges for habits and closing the day.'
          );
          get().notify({
            title: 'Reminders enabled',
            message: 'Notifications are active with selective soft chimes.',
            kind: 'milestone',
          });
        } else {
          set({ notificationsEnabled: false });
          get().notify({
            title: 'Permission skipped',
            message: 'You can enable notifications later in browser settings.',
            kind: 'reminder',
          });
        }
      },

      setPwaPromptEvent: (evt) => set({ pwaPromptEvent: evt }),

      completeTour: () => set({ tourDone: true }),

      notify: (n, chime) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set({ toast: { ...n, id } });
        if (chime) {
          playChime(chime, get().soundEnabled);
        }
        if (toastTimer) window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => {
          set((s) => (s.toast?.id === id ? { toast: null } : s));
        }, 4200);
      },

      dismissToast: () => set({ toast: null }),

      startMyYear: (name, word, firstGoal) => {
        const cleanName = name.trim();
        const cleanWord = (word.trim() || 'FOCUS').toUpperCase();
        const cleanGoal = firstGoal.trim();
        const current = get().data;
        const date = get().selectedDate;

        const nextGoals = cleanGoal
          ? [
              ...current.goals,
              {
                id: makeId('g'),
                title: cleanGoal,
                area: current.profile.lifeAreas[0] || 'Work',
                doneDefinition: `Completed and celebrated in ${CURRENT_YEAR}`,
                nextStep: 'Break into one small step for this week',
                quarter: 1 as const,
                progress: 0,
                lastProgress: 0,
                art: 'launch' as const,
              },
            ]
          : current.goals;

        const existingDay = current.days[date] ?? emptyDayEntry(date);
        const nextDays =
          cleanGoal && existingDay.top3.length < 3
            ? {
                ...current.days,
                [date]: {
                  ...existingDay,
                  top3: [
                    ...existingDay.top3,
                    {
                      id: makeId('t'),
                      title: `First step: ${cleanGoal}`,
                      done: false,
                      fromGoalId: nextGoals[nextGoals.length - 1]?.id,
                    },
                  ],
                },
              }
            : current.days;

        const nextWords = current.manifestWords.includes(cleanWord)
          ? current.manifestWords
          : [cleanWord, ...current.manifestWords];

        set({
          data: {
            ...current,
            profile: {
              ...current.profile,
              name: cleanName,
              yearWord: cleanWord,
            },
            goals: nextGoals,
            days: nextDays,
            manifestWords: nextWords,
            onboardingDone: true,
          },
          activeTab: 'today',
        });

        get().notify(
          {
            title: cleanName ? `Welcome to ${CURRENT_YEAR}, ${cleanName}!` : `Welcome to ${CURRENT_YEAR}!`,
            message: `Your word is ${cleanWord}. Everything saves privately on your device.`,
            kind: 'milestone',
          },
          'notification'
        );
      },

      updateSettings: (payload) => {
        set((state) => {
          const validIds = new Set(payload.habits.map((h) => h.id));
          const cleanedDays: Record<string, DayEntry> = {};
          Object.entries(state.data.days).forEach(([k, d]) => {
            cleanedDays[k] = {
              ...d,
              completedHabitIds: d.completedHabitIds.filter((id) => validIds.has(id)),
            };
          });
          return {
            data: {
              ...state.data,
              profile: {
                ...state.data.profile,
                name: payload.name.trim(),
                yearWord: payload.yearWord.trim() || 'FOCUS',
                yearLine: payload.yearLine.trim() || `${CURRENT_YEAR} is my year`,
                lifeAreas: payload.lifeAreas.length
                  ? payload.lifeAreas
                  : state.data.profile.lifeAreas,
                waterTarget: Math.max(1, payload.waterTarget || 8),
                pagesTarget: Math.max(1, payload.pagesTarget || 20),
                trainingTarget: Math.max(1, payload.trainingTarget || 5),
              },
              habits: payload.habits,
              days: cleanedDays,
              onboardingDone: true,
            },
          };
        });
        get().notify(
          {
            title: 'Settings saved',
            message: 'Your planner targets and habits are updated.',
            kind: 'milestone',
          },
          'notification'
        );
      },

      addLifeArea: (area) => {
        if (!get().ensureReady()) return;
        const clean = area.trim();
        if (!clean) return;
        set((state) => {
          const exists = state.data.profile.lifeAreas.some(
            (a) => a.toLowerCase() === clean.toLowerCase()
          );
          if (exists) return state;
          return {
            data: {
              ...state.data,
              profile: {
                ...state.data.profile,
                lifeAreas: [...state.data.profile.lifeAreas, clean],
              },
            },
          };
        });
      },

      importData: (imported) => {
        set({ data: imported, blockHistory: [] });
        get().notify(
          {
            title: 'Backup restored',
            message: 'Your planner data has been loaded safely.',
            kind: 'milestone',
          },
          'notification'
        );
      },

      resetAllData: () => {
        set({
          data: createEmptyPlannerData(''),
          blockHistory: [],
          activeTab: 'today',
        });
        get().notify(
          {
            title: 'Planner cleared',
            message: `Started fresh with an empty ${CURRENT_YEAR} slate.`,
            kind: 'reminder',
          },
          'notification'
        );
      },

      toggleHabit: (habitId) => {
        if (!get().ensureReady()) return;
        const date = get().selectedDate;
        let justCompletedAll = false;

        set((state) => {
          const current = state.data;
          const entry = current.days[date] ?? emptyDayEntry(date);
          const exists = entry.completedHabitIds.includes(habitId);
          const nextIds = exists
            ? entry.completedHabitIds.filter((id) => id !== habitId)
            : [...entry.completedHabitIds, habitId];

          if (
            !exists &&
            current.habits.length > 0 &&
            current.habits.every((h) => nextIds.includes(h.id))
          ) {
            justCompletedAll = true;
          }

          return {
            data: {
              ...current,
              days: {
                ...current.days,
                [date]: { ...entry, completedHabitIds: nextIds },
              },
            },
          };
        });

        if (justCompletedAll && !celebratedHabitDates.has(date)) {
          celebratedHabitDates.add(date);
          const newStreak = get().getHabitStreak(date);
          const accent = THEME_MAP[get().themeId]?.accent ?? '#ccff2e';
          try {
            confetti({
              particleCount: 60,
              spread: 60,
              origin: { y: 0.65 },
              colors: [accent, '#ffffff', '#a6ff7d'],
            });
          } catch {
            // Safe fallback on restricted webviews
          }
          get().notify(
            {
              title: 'All habits complete!',
              message:
                newStreak > 1
                  ? `${newStreak} full days in a row. Keep the streak alive!`
                  : 'Day logged. Small wins compound all year.',
              kind: 'celebration',
            },
            'celebration'
          );
          if (get().notificationsEnabled) {
            triggerBrowserNotification(
              'All daily habits done!',
              newStreak > 1
                ? `${newStreak} full days in a row.`
                : 'Nice work keeping your streak alive.'
            );
          }
        }
      },

      updateHabitTitle: (habitId, title) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            habits: state.data.habits.map((h) =>
              h.id === habitId ? { ...h, title } : h
            ),
          },
        }));
      },

      updateHabitCue: (habitId, cue) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            habits: state.data.habits.map((h) =>
              h.id === habitId ? { ...h, cue } : h
            ),
          },
        }));
      },

      addHabit: (title, cue) => {
        if (!get().ensureReady()) return;
        const clean = title.trim();
        if (!clean) return;
        set((state) => ({
          data: {
            ...state.data,
            habits: [
              ...state.data.habits,
              {
                id: makeId('h'),
                title: clean,
                cue: cue.trim() || 'Daily',
              },
            ],
          },
        }));
      },

      deleteHabit: (habitId) => {
        if (!get().ensureReady()) return;
        set((state) => {
          const cleanedDays: Record<string, DayEntry> = {};
          Object.entries(state.data.days).forEach(([k, d]) => {
            cleanedDays[k] = {
              ...d,
              completedHabitIds: d.completedHabitIds.filter((id) => id !== habitId),
            };
          });
          return {
            data: {
              ...state.data,
              habits: state.data.habits.filter((h) => h.id !== habitId),
              days: cleanedDays,
            },
          };
        });
      },

      addTopTask: (title, fromGoalId) => {
        if (!get().ensureReady()) return;
        const clean = title.trim();
        if (!clean) return;
        const date = get().selectedDate;
        set((state) => {
          const current = state.data;
          const entry = current.days[date] ?? emptyDayEntry(date);
          if (entry.top3.length >= 3) return state;
          return {
            data: {
              ...current,
              days: {
                ...current.days,
                [date]: {
                  ...entry,
                  top3: [
                    ...entry.top3,
                    { id: makeId('t'), title: clean, done: false, fromGoalId },
                  ],
                },
              },
            },
          };
        });
      },

      toggleTopTask: (taskId) => {
        if (!get().ensureReady()) return;
        const date = get().selectedDate;
        let allThreeDone = false;

        set((state) => {
          const current = state.data;
          const entry = current.days[date] ?? emptyDayEntry(date);
          const nextTop3 = entry.top3.map((t) =>
            t.id === taskId ? { ...t, done: !t.done } : t
          );
          const toggled = nextTop3.find((t) => t.id === taskId);
          if (
            toggled?.done &&
            nextTop3.length === 3 &&
            nextTop3.every((t) => t.done)
          ) {
            allThreeDone = true;
          }
          return {
            data: {
              ...current,
              days: {
                ...current.days,
                [date]: { ...entry, top3: nextTop3 },
              },
            },
          };
        });

        if (allThreeDone) {
          get().notify(
            {
              title: 'Top 3 crushed!',
              message: 'Everything that mattered today is done.',
              kind: 'celebration',
            },
            'celebration'
          );
        }
      },

      deleteTopTask: (taskId) => {
        if (!get().ensureReady()) return;
        const date = get().selectedDate;
        set((state) => {
          const current = state.data;
          const entry = current.days[date] ?? emptyDayEntry(date);
          return {
            data: {
              ...current,
              days: {
                ...current.days,
                [date]: {
                  ...entry,
                  top3: entry.top3.filter((t) => t.id !== taskId),
                },
              },
            },
          };
        });
      },

      pullTopTasksFromGoals: () => {
        if (!get().ensureReady()) return;
        const date = get().selectedDate;
        let added = 0;

        set((state) => {
          const current = state.data;
          const entry = current.days[date] ?? emptyDayEntry(date);
          const remainingSlots = 3 - entry.top3.length;
          if (remainingSlots <= 0) return state;

          const existingTitles = new Set(entry.top3.map((t) => t.title.toLowerCase()));
          const additions = current.goals
            .filter((g) => g.nextStep && !existingTitles.has(g.nextStep.toLowerCase()))
            .slice(0, remainingSlots)
            .map((g, i) => ({
              id: `tg-${Date.now()}-${i}`,
              title: g.nextStep,
              done: false,
              fromGoalId: g.id,
            }));

          added = additions.length;
          if (added === 0) return state;

          return {
            data: {
              ...current,
              days: {
                ...current.days,
                [date]: { ...entry, top3: [...entry.top3, ...additions] },
              },
            },
          };
        });

        get().notify({
          title:
            added > 0
              ? `Pulled ${added} task${added > 1 ? 's' : ''} from goals`
              : get().data.goals.length === 0
                ? 'No goals yet'
                : 'All 3 slots are full',
          message:
            added > 0
              ? 'Next steps from your Vision tab are ready.'
              : get().data.goals.length === 0
                ? 'Add a goal in Vision first, then pull its next step here.'
                : 'Finish or remove a task to pull another goal step.',
          kind: 'reminder',
        });
      },

      updateWater: (delta) => {
        if (!get().ensureReady()) return;
        const date = get().selectedDate;
        let hitTarget = false;
        set((state) => {
          const current = state.data;
          const entry = current.days[date] ?? emptyDayEntry(date);
          const next = Math.max(0, Math.min(20, entry.water + delta));
          if (delta > 0 && next === current.profile.waterTarget) {
            hitTarget = true;
          }
          return {
            data: {
              ...current,
              days: { ...current.days, [date]: { ...entry, water: next } },
            },
          };
        });
        if (hitTarget) {
          get().notify(
            {
              title: 'Hydration target hit!',
              message: `You reached ${get().data.profile.waterTarget} glasses today.`,
              kind: 'milestone',
            },
            'notification'
          );
        }
      },

      setWater: (val) => {
        if (!get().ensureReady()) return;
        const date = get().selectedDate;
        set((state) => {
          const current = state.data;
          const entry = current.days[date] ?? emptyDayEntry(date);
          return {
            data: {
              ...current,
              days: {
                ...current.days,
                [date]: { ...entry, water: Math.max(0, Math.min(20, val)) },
              },
            },
          };
        });
      },

      updateSleep: (val) => {
        if (!get().ensureReady()) return;
        const date = get().selectedDate;
        const safeSleep = Number.isFinite(val)
          ? Math.max(0, Math.min(24, Math.round(val * 2) / 2))
          : 0;
        set((state) => {
          const current = state.data;
          const entry = current.days[date] ?? emptyDayEntry(date);
          return {
            data: {
              ...current,
              days: {
                ...current.days,
                [date]: { ...entry, sleep: safeSleep },
              },
            },
          };
        });
      },

      toggleTraining: () => {
        if (!get().ensureReady()) return;
        const date = get().selectedDate;
        set((state) => {
          const current = state.data;
          const entry = current.days[date] ?? emptyDayEntry(date);
          return {
            data: {
              ...current,
              days: {
                ...current.days,
                [date]: { ...entry, trainingDone: !entry.trainingDone },
              },
            },
          };
        });
      },

      updateTrainingDetails: (minutes, note) => {
        if (!get().ensureReady()) return;
        const date = get().selectedDate;
        const clampedMin = Math.max(0, Math.min(600, Math.round(minutes || 0)));
        set((state) => {
          const current = state.data;
          const entry = current.days[date] ?? emptyDayEntry(date);
          return {
            data: {
              ...current,
              days: {
                ...current.days,
                [date]: {
                  ...entry,
                  trainingMinutes: clampedMin,
                  trainingNote: note,
                  trainingDone: clampedMin > 0 ? true : entry.trainingDone,
                },
              },
            },
          };
        });
      },

      updatePages: (val) => {
        if (!get().ensureReady()) return;
        const date = get().selectedDate;
        const safeVal = Number.isFinite(val) ? Math.max(0, Math.min(999, Math.round(val))) : 0;
        set((state) => {
          const current = state.data;
          const entry = current.days[date] ?? emptyDayEntry(date);
          return {
            data: {
              ...current,
              days: {
                ...current.days,
                [date]: { ...entry, pagesRead: safeVal },
              },
            },
          };
        });
      },

      closeDay: (mood, reflection) => {
        if (!get().ensureReady()) return;
        const date = get().selectedDate;
        set((state) => {
          const current = state.data;
          const entry = current.days[date] ?? emptyDayEntry(date);
          return {
            data: {
              ...current,
              days: {
                ...current.days,
                [date]: {
                  ...entry,
                  closed: true,
                  mood,
                  reflection: reflection.trim(),
                },
              },
            },
          };
        });
        get().notify(
          {
            title: 'Day closed as a sunrise',
            message: 'Rest well. Tomorrow is a fresh page.',
            kind: 'sunrise',
          },
          'sunrise'
        );
      },

      reopenDay: () => {
        if (!get().ensureReady()) return;
        const date = get().selectedDate;
        set((state) => {
          const current = state.data;
          const entry = current.days[date] ?? emptyDayEntry(date);
          return {
            data: {
              ...current,
              days: { ...current.days, [date]: { ...entry, closed: false } },
            },
          };
        });
      },

      // --- Week tab actions ---
      addBlock: (block) => {
        if (!get().ensureReady()) return;
        set((state) => {
          const prev = state.data.blocks;
          const next: TimeBlock = {
            ...block,
            id: makeId('b'),
          };
          return {
            blockHistory: [...state.blockHistory.slice(-14), prev],
            data: { ...state.data, blocks: [...prev, next] },
          };
        });
      },

      updateBlock: (id, patch) => {
        if (!get().ensureReady()) return;
        set((state) => {
          const prev = state.data.blocks;
          return {
            blockHistory: [...state.blockHistory.slice(-14), prev],
            data: {
              ...state.data,
              blocks: prev.map((b) => (b.id === id ? { ...b, ...patch } : b)),
            },
          };
        });
      },

      deleteBlock: (id) => {
        if (!get().ensureReady()) return;
        set((state) => {
          const prev = state.data.blocks;
          return {
            blockHistory: [...state.blockHistory.slice(-14), prev],
            data: {
              ...state.data,
              blocks: prev.filter((b) => b.id !== id),
            },
          };
        });
      },

      copyLastWeek: (mondayIso) => {
        if (!get().ensureReady()) return;
        let copied = 0;
        set((state) => {
          const prevMonday = addDays(mondayIso, -7);
          const prevEnd = addDays(mondayIso, -1);
          const sourceBlocks = state.data.blocks.filter(
            (b) => b.date >= prevMonday && b.date <= prevEnd
          );
          if (sourceBlocks.length === 0) return state;
          const clones: TimeBlock[] = sourceBlocks.map((b, i) => ({
            ...b,
            id: `cp-${Date.now()}-${i}`,
            date: addDays(b.date, 7),
            source: 'manual',
          }));
          copied = clones.length;
          return {
            blockHistory: [...state.blockHistory.slice(-14), state.data.blocks],
            data: { ...state.data, blocks: [...state.data.blocks, ...clones] },
          };
        });
        get().notify(
          {
            title: copied > 0 ? `Copied ${copied} blocks` : 'No blocks in last week',
            message:
              copied > 0
                ? 'Last week is duplicated here. Tap Undo anytime.'
                : 'Add blocks to a week first, then copy them forward.',
            kind: 'milestone',
          },
          copied > 0 ? 'notification' : undefined
        );
      },

      importBlocks: (blocks) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          blockHistory: [...state.blockHistory.slice(-14), state.data.blocks],
          data: { ...state.data, blocks: [...state.data.blocks, ...blocks] },
        }));
        get().notify(
          {
            title: `Imported ${blocks.length} calendar events`,
            message: 'Events are read-only copies inside your planner.',
            kind: 'milestone',
          },
          'notification'
        );
      },

      undoLastBlockChange: () => {
        set((state) => {
          if (state.blockHistory.length === 0) return state;
          const previous = state.blockHistory[state.blockHistory.length - 1];
          return {
            blockHistory: state.blockHistory.slice(0, -1),
            data: { ...state.data, blocks: previous },
          };
        });
      },

      addBlockCategory: (label, bg, text) => {
        if (!get().ensureReady()) return;
        const clean = label.trim();
        if (!clean) return;
        set((state) => {
          const current = getSafeCategories(state.data.blockCategories);
          const slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          const id = current.some((c) => c.id === slug) || !slug ? makeId('cat') : slug;
          const nextCat: BlockCategoryDef = { id, label: clean, bg, text, dot: bg };
          return {
            data: {
              ...state.data,
              blockCategories: [...current, nextCat],
            },
          };
        });
      },

      deleteBlockCategory: (id) => {
        if (!get().ensureReady()) return;
        set((state) => {
          const current = getSafeCategories(state.data.blockCategories);
          if (current.length <= 1) return state;
          const nextCategories = current.filter((c) => c.id !== id);
          const fallbackId = nextCategories[0].id;
          // Reassign any existing blocks using the deleted category smoothly
          const nextBlocks = state.data.blocks.map((b) =>
            b.category === id ? { ...b, category: fallbackId } : b
          );
          return {
            data: {
              ...state.data,
              blockCategories: nextCategories,
              blocks: nextBlocks,
            },
          };
        });
      },

      // --- Vision tab actions ---
      addGoal: (goal) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            goals: [...state.data.goals, { ...goal, id: makeId('g') }],
          },
        }));
      },

      updateGoal: (id, patch) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            goals: state.data.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
          },
        }));
      },

      deleteGoal: (id) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            goals: state.data.goals.filter((g) => g.id !== id),
          },
        }));
      },

      toggleManifestWord: (word) => {
        if (!get().ensureReady()) return;
        set((state) => {
          const exists = state.data.manifestWords.includes(word);
          const next = exists
            ? state.data.manifestWords.filter((w) => w !== word)
            : [...state.data.manifestWords, word];
          return { data: { ...state.data, manifestWords: next } };
        });
      },

      addCustomManifestWord: (word) => {
        if (!get().ensureReady()) return;
        const clean = word.trim();
        if (!clean) return;
        set((state) => {
          const customWords = state.data.customWords.includes(clean)
            ? state.data.customWords
            : [...state.data.customWords, clean];
          const manifestWords = state.data.manifestWords.includes(clean)
            ? state.data.manifestWords
            : [...state.data.manifestWords, clean];
          return { data: { ...state.data, customWords, manifestWords } };
        });
      },

      addPlace: (place) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            places: [...state.data.places, { ...place, id: makeId('pl') }],
          },
        }));
      },

      togglePlaceStatus: (id) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            places: state.data.places.map((p) =>
              p.id === id
                ? { ...p, status: p.status === 'visited' ? 'wishlist' : 'visited' }
                : p
            ),
          },
        }));
      },

      deletePlace: (id) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            places: state.data.places.filter((p) => p.id !== id),
          },
        }));
      },

      addSavingsJar: (name, target, currency) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            savingsJars: [
              ...state.data.savingsJars,
              { id: makeId('sj'), name, current: 0, target, currency },
            ],
          },
        }));
      },

      updateSavingsJar: (id, delta) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            savingsJars: state.data.savingsJars.map((j) =>
              j.id === id ? { ...j, current: Math.max(0, j.current + delta) } : j
            ),
          },
        }));
      },

      deleteSavingsJar: (id) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            savingsJars: state.data.savingsJars.filter((j) => j.id !== id),
          },
        }));
      },

      saveLetter: (body, sealed) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            letter: { ...state.data.letter, body, sealed },
          },
        }));
        if (sealed) {
          get().notify(
            {
              title: 'Letter sealed',
              message: `Locked safely until 31 December ${CURRENT_YEAR}.`,
              kind: 'sunrise',
            },
            'sunrise'
          );
        }
      },

      // --- Year tab actions ---
      addMonthPlan: (month, text) => {
        if (!get().ensureReady()) return;
        const clean = text.trim();
        if (!clean) return;
        set((state) => {
          const existing = state.data.monthPlans[month] ?? [];
          if (existing.length >= 3) return state;
          return {
            data: {
              ...state.data,
              monthPlans: {
                ...state.data.monthPlans,
                [month]: [
                  ...existing,
                  { id: makeId('mp'), text: clean, done: false },
                ],
              },
            },
          };
        });
      },

      toggleMonthPlan: (month, planId) => {
        if (!get().ensureReady()) return;
        set((state) => {
          const existing = state.data.monthPlans[month] ?? [];
          return {
            data: {
              ...state.data,
              monthPlans: {
                ...state.data.monthPlans,
                [month]: existing.map((p) =>
                  p.id === planId ? { ...p, done: !p.done } : p
                ),
              },
            },
          };
        });
      },

      deleteMonthPlan: (month, planId) => {
        if (!get().ensureReady()) return;
        set((state) => {
          const existing = state.data.monthPlans[month] ?? [];
          return {
            data: {
              ...state.data,
              monthPlans: {
                ...state.data.monthPlans,
                [month]: existing.filter((p) => p.id !== planId),
              },
            },
          };
        });
      },

      addImportantDate: (item) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            importantDates: [
              ...state.data.importantDates,
              { ...item, id: makeId('dt') },
            ],
          },
        }));
      },

      updateImportantDate: (id, patch) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            importantDates: state.data.importantDates.map((d) =>
              d.id === id ? { ...d, ...patch } : d
            ),
          },
        }));
      },

      deleteImportantDate: (id) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            importantDates: state.data.importantDates.filter((d) => d.id !== id),
          },
        }));
      },

      mergeImportantDates: (items, label) => {
        if (!get().ensureReady()) return;
        let added = 0;
        set((state) => {
          const existingKeys = new Set(
            state.data.importantDates.map(
              (d) => `${d.date}::${d.title.toLowerCase()}`
            )
          );
          const fresh = items.filter(
            (i) => !existingKeys.has(`${i.date}::${i.title.toLowerCase()}`)
          );
          added = fresh.length;
          return {
            data: {
              ...state.data,
              importantDates: [...state.data.importantDates, ...fresh],
            },
          };
        });
        get().notify(
          {
            title: added > 0 ? `Added ${added} ${label}` : `${label} already added`,
            message:
              added > 0
                ? 'You can see upcoming dates on both Today and Year tabs.'
                : 'All preset dates are already on your list.',
            kind: 'milestone',
          },
          added > 0 ? 'notification' : undefined
        );
      },

      addThing27: (text) => {
        if (!get().ensureReady()) return;
        const clean = text.trim();
        if (!clean) return;
        set((state) => {
          if (state.data.things27.length >= 27) return state;
          return {
            data: {
              ...state.data,
              things27: [
                ...state.data.things27,
                { id: makeId('th'), text: clean, done: false },
              ],
            },
          };
        });
      },

      toggleThing27: (id) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            things27: state.data.things27.map((t) =>
              t.id === id ? { ...t, done: !t.done } : t
            ),
          },
        }));
      },

      deleteThing27: (id) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            things27: state.data.things27.filter((t) => t.id !== id),
          },
        }));
      },

      setLifeRating: (area, rating) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: {
            ...state.data,
            lifeRatings: {
              ...state.data.lifeRatings,
              [area]: Math.max(1, Math.min(10, rating)),
            },
          },
        }));
      },

      saveMonthlyCheckin: (checkin, goalProgressMap) => {
        if (!get().ensureReady()) return;
        set((state) => {
          const updatedGoals = state.data.goals.map((g) => {
            const nextProg = goalProgressMap[g.id];
            if (typeof nextProg !== 'number') return g;
            return { ...g, lastProgress: g.progress, progress: nextProg };
          });
          return {
            data: {
              ...state.data,
              goals: updatedGoals,
              checkins: { ...state.data.checkins, [checkin.month]: checkin },
            },
          };
        });
        get().notify(
          {
            title: 'Monthly check-in saved',
            message: 'Goal progress and reflections are updated.',
            kind: 'milestone',
          },
          'celebration'
        );
      },

      updateRhythm: (items) => {
        if (!get().ensureReady()) return;
        set((state) => ({
          data: { ...state.data, rhythm: items },
        }));
      },
    }),
    {
      name: 'focus-2027-app-v2',
      partialize: (state) => ({
        themeId: state.themeId,
        autoMonthlySky: state.autoMonthlySky,
        soundEnabled: state.soundEnabled,
        notificationsEnabled: state.notificationsEnabled,
        tourDone: state.tourDone,
        data: state.data,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.themeId) {
          applyThemeToRoot(state.themeId);
        }
      },
    }
  )
);
