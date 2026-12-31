import { useEffect, useState } from 'react';
import { Lock, Unlock, Mail } from 'lucide-react';
import { CURRENT_YEAR, MONTH_LONG, parseISODate } from '../../utils/date';

import { usePlannerStore } from '../../store/usePlannerStore';

export function LetterCard() {
  const data = usePlannerStore((s) => s.data);
  const saveLetter = usePlannerStore((s) => s.saveLetter);

  const [draft, setDraft] = useState(data.letter.body);
  const [peek, setPeek] = useState(false);

  useEffect(() => {
    setDraft(data.letter.body);
  }, [data.letter.body]);

  const unlockObj = parseISODate(data.letter.unlockDate || `${CURRENT_YEAR}-12-31`);
  const unlockLabel = `${unlockObj.getDate()} ${MONTH_LONG[unlockObj.getMonth()]} ${unlockObj.getFullYear()}`;
  const todayIso = new Date().toISOString().slice(0, 10);
  const isUnlocked = todayIso >= data.letter.unlockDate;

  if (data.letter.sealed && !peek && !isUnlocked) {
    return (
      <section className="rounded-3xl border border-white/[0.08] bg-[#161816] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Your letter is sealed
              </h3>
              <p className="text-xs text-[#8b918b]">
                Opens on {unlockLabel}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setDraft(data.letter.body);
              setPeek(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#1e211e] px-3.5 py-2 text-xs font-semibold text-white/85 hover:text-white"
          >
            <Unlock className="h-3.5 w-3.5" /> Unseal to edit
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
      <div className="mb-3 flex items-center gap-2">
        <Mail className="h-4 w-4 text-[var(--accent)]" />
        <div>
          <h3 className="text-base font-bold text-white">
            Letter to yourself
          </h3>
          <p className="text-xs text-[#8b918b]">
            Seal it now — it opens on {unlockLabel}.
          </p>
        </div>
      </div>

      <textarea
        rows={4}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={`Dear December ${unlockObj.getFullYear()} me...`}
        className="w-full rounded-2xl border border-white/10 bg-[#1d201d] px-4 py-3 text-sm leading-relaxed text-white placeholder-[#6d736d] outline-none focus:border-[var(--accent)]"
      />

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-[11px] text-[#7c827c]">
          Stored privately on this device.
        </span>
        <button
          type="button"
          onClick={() => {
            saveLetter(draft, true);
            setPeek(false);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-bold text-[var(--accent-text)] transition hover:brightness-110"
        >
          <Lock className="h-3.5 w-3.5" /> Seal letter
        </button>
      </div>
    </section>
  );
}
