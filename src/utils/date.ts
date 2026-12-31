export const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const MONTH_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(iso: string, offset: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + offset);
  return toISODate(d);
}

export function formatHeroDate(iso: string): string {
  const d = parseISODate(iso);
  return `${DAY_SHORT[d.getDay()]} ${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatClock(date: Date): {
  time: string;
  seconds: string;
  period: string;
} {
  let h = date.getHours();
  const m = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  const period = h >= 12 ? 'pm' : 'am';
  h = h % 12 || 12;
  return { time: `${h}:${m}`, seconds: s, period };
}

export function getDayOfYear(iso: string): { day: number; total: number } {
  const d = parseISODate(iso);
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const day = Math.floor(diff / oneDay);
  const isLeap =
    (d.getFullYear() % 4 === 0 && d.getFullYear() % 100 !== 0) ||
    d.getFullYear() % 400 === 0;
  return { day, total: isLeap ? 366 : 365 };
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = parseISODate(fromIso).getTime();
  const b = parseISODate(toIso).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function formatCountdown(fromIso: string, targetIso: string): string {
  const diff = daysBetween(fromIso, targetIso);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff > 1) return `in ${diff} days`;
  if (diff === -1) return 'Yesterday';
  return `${Math.abs(diff)}d ago`;
}

export const CURRENT_YEAR = new Date().getFullYear();

export function getDefault2027Date(): string {
  return toISODate(new Date());
}

export function getPast7Dates(anchorIso: string): string[] {
  const arr: string[] = [];
  for (let i = 6; i >= 0; i--) {
    arr.push(addDays(anchorIso, -i));
  }
  return arr;
}
