export type TabId = 'today' | 'week' | 'vision' | 'year';

export type ThemeId =
  | 'lime'
  | 'golden-hour'
  | 'velvet'
  | 'terracotta'
  | 'porcelain'
  | 'midnight'
  | 'emerald'
  | 'amethyst'
  | 'rosewood'
  | 'ink';

export interface SkyTheme {
  id: ThemeId;
  name: string;
  swatch: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  skyTop: string;
  skyMid: string;
  skyLow: string;
  sun: string;
  sunGlow: string;
  hill1: string;
  hill2: string;
  hill3: string;
  water: string;
}

export interface Habit {
  id: string;
  title: string;
  cue: string;
}

export interface TopTask {
  id: string;
  title: string;
  done: boolean;
  fromGoalId?: string;
}

export type DayMood = 'great' | 'good' | 'okay' | 'low' | 'tired';

export interface DayEntry {
  date: string; // YYYY-MM-DD
  completedHabitIds: string[];
  top3: TopTask[];
  water: number;
  sleep: number;
  trainingDone: boolean;
  trainingMinutes?: number;
  trainingNote?: string;
  pagesRead: number;
  closed: boolean;
  mood?: DayMood;
  reflection?: string;
}

export type BlockCategory = string;

export interface BlockCategoryDef {
  id: string;
  label: string;
  bg: string;
  text: string;
  dot: string;
}

export interface TimeBlock {
  id: string;
  title: string;
  category: BlockCategory;
  date: string; // YYYY-MM-DD
  startHour: number; // e.g. 5.5 for 5:30 am
  duration: number; // in hours, e.g. 1.5
  link?: string; // optional URL (Meet, Zoom, GitHub, Docs, etc.)
  notes?: string; // optional short description / agenda
  source?: 'manual' | 'calendar';
}

export type GoalArtKind =
  | 'launch'
  | 'growth'
  | 'mountains'
  | 'stage'
  | 'fitness'
  | 'car'
  | 'books'
  | 'calm';

export interface Goal {
  id: string;
  title: string;
  area: string;
  doneDefinition: string;
  nextStep: string;
  quarter: 1 | 2 | 3 | 4;
  progress: number; // 0-100
  lastProgress: number; // previous check-in progress
  art: GoalArtKind;
}

export interface PlaceItem {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  status: 'visited' | 'wishlist';
}

export interface SavingsJar {
  id: string;
  name: string;
  current: number;
  target: number;
  currency: string;
}

export interface MonthPlanItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ImportantDate {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  kind: 'personal' | 'holiday' | 'tax' | 'renewal';
}

export interface Thing27 {
  id: string;
  text: string;
  done: boolean;
}

export interface MonthlyCheckin {
  month: number; // 0-11
  wentWell: string;
  gotInTheWay: string;
  changesNext: string;
  updatedAt: string;
}

export interface PlannerProfile {
  name: string;
  yearWord: string;
  yearLine: string;
  lifeAreas: string[];
  waterTarget: number;
  pagesTarget: number;
  trainingTarget: number;
}

export interface RhythmItem {
  id: 'daily' | 'weekly' | 'monthly';
  duration: string;
  label: string;
  description: string;
}

export interface PlannerData {
  profile: PlannerProfile;
  habits: Habit[];
  days: Record<string, DayEntry>;
  blocks: TimeBlock[];
  blockCategories?: BlockCategoryDef[];
  goals: Goal[];
  manifestWords: string[];
  customWords: string[];
  places: PlaceItem[];
  savingsJars: SavingsJar[];
  letter: {
    body: string;
    sealed: boolean;
    unlockDate: string; // YYYY-12-31
  };
  monthPlans: Record<number, MonthPlanItem[]>; // 0..11
  importantDates: ImportantDate[];
  things27: Thing27[];
  lifeRatings: Record<string, number>; // area -> 1..10
  checkins: Record<number, MonthlyCheckin>;
  rhythm?: RhythmItem[];
  onboardingDone: boolean;
}

export interface PlannerNotification {
  id: string;
  title: string;
  message: string;
  kind: 'celebration' | 'milestone' | 'reminder' | 'sunrise';
}

export interface PlannerState {
  activeTab: TabId;
  selectedDate: string; // YYYY-MM-DD
  themeId: ThemeId;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  data: PlannerData;
  toast: PlannerNotification | null;
}
