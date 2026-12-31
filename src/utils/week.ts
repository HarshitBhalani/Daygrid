import type { BlockCategoryDef } from '../types/planner';
import { addDays, MONTH_SHORT, parseISODate } from './date';

export const DEFAULT_BLOCK_CATEGORIES: BlockCategoryDef[] = [
  {
    id: 'work',
    label: 'Work',
    bg: 'var(--accent)',
    text: 'var(--accent-text)',
    dot: 'var(--accent)',
  },
  {
    id: 'health',
    label: 'Health',
    bg: '#f4f6f4',
    text: '#111411',
    dot: '#f4f6f4',
  },
  {
    id: 'people',
    label: 'People',
    bg: '#c7cdcf',
    text: '#121516',
    dot: '#c7cdcf',
  },
  {
    id: 'life',
    label: 'Life',
    bg: '#8a9196',
    text: '#0e1112',
    dot: '#8a9196',
  },
  {
    id: 'meeting',
    label: 'Meeting',
    bg: '#8bd6c7',
    text: '#0b1815',
    dot: '#8bd6c7',
  },
];

export const CATEGORY_COLOR_SWATCHES: { bg: string; text: string }[] = [
  { bg: '#f6b36b', text: '#1a1106' },
  { bg: '#9fd3ff', text: '#091826' },
  { bg: '#f3a6c8', text: '#1f0b14' },
  { bg: '#c7a4ff', text: '#150b24' },
  { bg: '#9ae6b4', text: '#081b0f' },
  { bg: '#ffd166', text: '#1d1604' },
  { bg: '#f28482', text: '#1f0b0a' },
  { bg: '#a8dadc', text: '#0a191a' },
];

export function getSafeCategories(custom?: BlockCategoryDef[]): BlockCategoryDef[] {
  return custom && custom.length > 0 ? custom : DEFAULT_BLOCK_CATEGORIES;
}

export function getCategoryDef(
  categories: BlockCategoryDef[],
  id: string
): BlockCategoryDef {
  return (
    categories.find((c) => c.id === id) ??
    DEFAULT_BLOCK_CATEGORIES.find((c) => c.id === id) ??
    categories[0] ??
    DEFAULT_BLOCK_CATEGORIES[0]
  );
}

export function sanitizeUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Returns ISO date for Monday of the week containing `iso`.
 */
export function getWeekStartMonday(iso: string): string {
  const d = parseISODate(iso);
  const day = d.getDay(); // 0=Sun, 1=Mon...
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(iso, diff);
}

export function getWeekDays(mondayIso: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(mondayIso, i));
}

export function formatWeekRange(mondayIso: string): string {
  const start = parseISODate(mondayIso);
  const end = parseISODate(addDays(mondayIso, 6));
  if (start.getMonth() === end.getMonth()) {
    return `${start.getDate()} to ${end.getDate()} ${MONTH_SHORT[end.getMonth()]}`;
  }
  return `${start.getDate()} ${MONTH_SHORT[start.getMonth()]} to ${end.getDate()} ${MONTH_SHORT[end.getMonth()]}`;
}

export function formatHourLabel(hour: number): string {
  const hWhole = Math.floor(hour);
  const mins = Math.round((hour - hWhole) * 60);
  const period = hWhole >= 12 ? 'pm' : 'am';
  const h12 = hWhole % 12 || 12;
  if (mins === 0) return `${h12} ${period}`;
  return `${h12}:${String(mins).padStart(2, '0')} ${period}`;
}

export function formatDurationHours(hours: number): string {
  const rounded = Math.round(hours * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded} h` : `${rounded.toFixed(1)} h`;
}
