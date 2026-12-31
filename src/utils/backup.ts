import { CURRENT_YEAR } from './date';
import type { PlannerData } from '../types/planner';

export function encodeBackup(data: PlannerData): string {
  const json = JSON.stringify({ v: 1, app: 'daygrid', data });
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return 'F27_' + btoa(binary);
}

export function decodeBackup(raw: string): PlannerData | null {
  try {
    const trimmed = raw.trim();
    let jsonText = trimmed;
    if (trimmed.startsWith('F27_')) {
      const binary = atob(trimmed.slice(4));
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      jsonText = new TextDecoder().decode(bytes);
    }
    const parsed = JSON.parse(jsonText);
    const candidate = parsed?.data ?? parsed;
    if (candidate && candidate.profile && Array.isArray(candidate.habits)) {
      return candidate as PlannerData;
    }
    return null;
  } catch {
    return null;
  }
}

export function downloadBackupFile(data: PlannerData) {
  const blob = new Blob(
    [JSON.stringify({ v: 1, app: 'daygrid', exportedAt: new Date().toISOString(), data }, null, 2)],
    { type: 'application/json' }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `daygrid-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const AI_SETUP_PROMPT = `Help me set up my Daygrid planner.
Interview me one question at a time (8 short questions max):
1. My name and one word for ${CURRENT_YEAR}
2. My main goals (up to 4) and what "done" means for each
3. My 3 to 5 daily habits and when I'll do each
4. My key life areas (3 to 8)
5. Three small goals for this month
6. Places I want to visit in ${CURRENT_YEAR}
7. Something I'm saving for
8. A short letter to my future self for 31 Dec ${CURRENT_YEAR}

When we're done, output ONLY a single JSON object matching this shape so I can paste it straight into Daygrid:
{
  "profile": { "name": "", "yearWord": "", "yearLine": "${CURRENT_YEAR} is my year", "lifeAreas": [], "waterTarget": 8, "pagesTarget": 20, "trainingTarget": 5 },
  "habits": [{ "id": "h1", "title": "", "cue": "" }],
  "goals": [{ "id": "g1", "title": "", "area": "", "doneDefinition": "", "nextStep": "", "quarter": 1, "progress": 0, "lastProgress": 0, "art": "launch" }],
  "manifestWords": [],
  "places": [],
  "savingsJars": [],
  "letter": { "body": "", "sealed": true, "unlockDate": "${CURRENT_YEAR}-12-31" }
}`;
