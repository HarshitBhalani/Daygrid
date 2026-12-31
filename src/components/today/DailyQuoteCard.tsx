import { useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Check, Quote } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';
import { getDayOfYear } from '../../utils/date';
import { DAILY_QUOTES, getQuoteForDay } from '../../data/dailyQuotes';

export function DailyQuoteCard() {
  const selectedDate = usePlannerStore((s) => s.selectedDate);
  const notify = usePlannerStore((s) => s.notify);

  const todayDay = getDayOfYear(selectedDate).day;
  const [offset, setOffset] = useState(0);
  const [copied, setCopied] = useState(false);

  const displayDay = (((todayDay + offset - 1) % DAILY_QUOTES.length) + DAILY_QUOTES.length) % DAILY_QUOTES.length + 1;
  const quote = getQuoteForDay(displayDay);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`"${quote}" — Day ${displayDay} of ${DAILY_QUOTES.length}`);
      setCopied(true);
      notify({
        title: 'Quote copied',
        message: `Day ${displayDay} quote copied to clipboard.`,
        kind: 'milestone',
      });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
          <Quote className="h-3.5 w-3.5" />
          Day {displayDay} quote
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setOffset((o) => o - 1)}
            aria-label="Previous day quote"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1e211e] text-white/75 hover:bg-white/10 hover:text-white"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setOffset((o) => o + 1)}
            aria-label="Next day quote"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1e211e] text-white/75 hover:bg-white/10 hover:text-white"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy quote"
            className="ml-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#1e211e] text-white/75 hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--accent)]" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <p className="text-sm font-medium leading-relaxed text-[#e6ebe6]">
        &ldquo;{quote}&rdquo;
      </p>

      {offset !== 0 && (
        <button
          type="button"
          onClick={() => setOffset(0)}
          className="mt-2.5 text-[11px] font-semibold text-[var(--accent)] hover:underline"
        >
          Back to today&apos;s quote
        </button>
      )}
    </section>
  );
}
