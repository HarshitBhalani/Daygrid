import type { BlockCategory, TimeBlock } from '../types/planner';

function parseICSDate(raw: string): { date: string; startHour: number } | null {
  const clean = raw.trim().replace(/^.*:/, '');
  // Match YYYYMMDDTHHMMSS or YYYYMMDD
  const match = clean.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
  if (!match) return null;
  const [, y, m, d, hh, mm] = match;
  const isUTC = clean.endsWith('Z');

  if (hh && mm) {
    if (isUTC) {
      const dt = new Date(
        Date.UTC(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm))
      );
      const localDate = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      return {
        date: localDate,
        startHour: dt.getHours() + dt.getMinutes() / 60,
      };
    }
    return {
      date: `${y}-${m}-${d}`,
      startHour: Number(hh) + Number(mm) / 60,
    };
  }
  return { date: `${y}-${m}-${d}`, startHour: 9 };
}

function guessCategory(title: string): BlockCategory {
  const t = title.toLowerCase();
  if (/(stand.?up|sync|call|meeting|review|demo|interview|1:1|catch.?up)/.test(t))
    return 'meeting';
  if (/(gym|run|yoga|workout|walk|train|swim|doctor|dentist|health)/.test(t))
    return 'health';
  if (/(dinner|lunch|coffee|family|friend|birthday|date|party|anniversary)/.test(t))
    return 'people';
  if (/(focus|build|code|sprint|write|work|launch|ship|design|deep)/.test(t))
    return 'work';
  return 'life';
}

/**
 * Lightweight client-side, read-only .ics calendar parser.
 */
export function parseICSFile(icsContent: string): TimeBlock[] {
  const unfolded = icsContent.replace(/\r?\n[ \t]/g, '');
  const events = unfolded.split('BEGIN:VEVENT').slice(1);
  const blocks: TimeBlock[] = [];

  events.forEach((rawEvent, idx) => {
    const endIdx = rawEvent.indexOf('END:VEVENT');
    const body = endIdx >= 0 ? rawEvent.slice(0, endIdx) : rawEvent;

    const summaryLine = body.match(/^SUMMARY(?:;[^:]*)?:(.*)$/m);
    const dtStartLine = body.match(/^DTSTART(?:;[^:]*)?:(.*)$/m);
    const dtEndLine = body.match(/^DTEND(?:;[^:]*)?:(.*)$/m);

    if (!dtStartLine) return;
    const start = parseICSDate(dtStartLine[1]);
    if (!start) return;

    let duration = 1;
    if (dtEndLine) {
      const end = parseICSDate(dtEndLine[1]);
      if (end && end.date === start.date && end.startHour > start.startHour) {
        duration = Math.max(0.5, Math.min(8, Math.round((end.startHour - start.startHour) * 4) / 4));
      }
    }

    const title = (summaryLine?.[1] ?? 'Calendar event')
      .replace(/\\,/g, ',')
      .replace(/\\;/g, ';')
      .replace(/\\n/g, ' ')
      .trim();

    blocks.push({
      id: `ics-${Date.now()}-${idx}`,
      title: title || 'Calendar event',
      category: guessCategory(title),
      date: start.date,
      startHour: Math.max(0, Math.min(23.75, Math.round(start.startHour * 4) / 4)),
      duration,
      source: 'calendar',
    });
  });

  return blocks;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatICSDateTime(dateIso: string, hourFloat: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const wholeH = Math.floor(hourFloat);
  const mins = Math.round((hourFloat - wholeH) * 60);
  const dt = new Date(y, (m || 1) - 1, d || 1, wholeH, mins, 0);
  return `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}T${pad2(dt.getHours())}${pad2(dt.getMinutes())}00`;
}

function escapeICSText(raw: string): string {
  return raw
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/**
 * Generates a real .ics file from Focus 2027 time blocks so users can
 * open/import them straight into Google Calendar, Apple Calendar, or Outlook.
 */
export function exportBlocksToICS(blocks: TimeBlock[]): void {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Focus 2027//Planner//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  blocks.forEach((b) => {
    const start = formatICSDateTime(b.date, b.startHour);
    const end = formatICSDateTime(b.date, b.startHour + b.duration);
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${b.id}@focus2027.local`);
    lines.push(`DTSTART:${start}`);
    lines.push(`DTEND:${end}`);
    lines.push(`SUMMARY:${escapeICSText(b.title)}`);
    const descParts: string[] = [];
    if (b.notes) descParts.push(b.notes);
    if (b.link) descParts.push(b.link);
    if (descParts.length > 0) {
      lines.push(`DESCRIPTION:${escapeICSText(descParts.join('\n'))}`);
    }
    if (b.link) {
      lines.push(`URL:${b.link}`);
    }
    lines.push('END:VEVENT');
  });

  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `focus-2027-calendar-${new Date().toISOString().slice(0, 10)}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
