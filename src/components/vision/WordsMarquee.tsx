import { useState } from 'react';
import { CURRENT_YEAR } from '../../utils/date';
import { CORE_MANIFEST_WORDS, EXTRA_MANIFEST_WORDS } from '../../data/words';
import { usePlannerStore } from '../../store/usePlannerStore';

export function WordsMarquee() {
  const data = usePlannerStore((s) => s.data);
  const toggleManifestWord = usePlannerStore((s) => s.toggleManifestWord);
  const addCustomManifestWord = usePlannerStore((s) => s.addCustomManifestWord);

  const [showMore, setShowMore] = useState(false);
  const [input, setInput] = useState('');

  const selected = data.manifestWords;
  const wordPool = [
    ...CORE_MANIFEST_WORDS,
    ...(showMore ? EXTRA_MANIFEST_WORDS : []),
    ...data.customWords,
  ];

  const topWord = (selected[0] ?? data.profile.yearWord ?? 'FOCUS').toUpperCase();
  const bottomWord = (selected[1] ?? selected[0] ?? 'GROWTH').toUpperCase();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    addCustomManifestWord(input.trim());
    setInput('');
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#161816]">
      {/* Top marquee banner */}
      <div className="overflow-hidden bg-[var(--accent)] py-2 text-[var(--accent-text)]">
        <div className="animate-marquee flex w-max gap-6 whitespace-nowrap font-display text-2xl font-black uppercase tracking-tight">
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i}>{topWord}</span>
          ))}
        </div>
      </div>

      <div className="p-5 text-center sm:p-6">
        <h3 className="text-xl font-extrabold text-white">
          Manifesting {CURRENT_YEAR}
        </h3>
        <p className="mt-1 text-xs text-[#9ca29c]">
          <strong className="text-white">{selected.length}</strong>{' '}
          {selected.length === 1 ? 'word is' : 'words are'} yours. One shows up on Today each day.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {wordPool.map((word) => {
            const isSelected = selected.includes(word);
            const isUpper = word === word.toUpperCase();
            return (
              <button
                key={word}
                type="button"
                onClick={() => toggleManifestWord(word)}
                className={`rounded-full px-4 py-2 transition active:scale-95 ${
                  isUpper ? 'font-display text-xl font-black uppercase tracking-wide' : 'text-sm font-semibold'
                } ${
                  isSelected
                    ? 'bg-[var(--accent)] text-[var(--accent-text)] shadow-md shadow-black/30'
                    : 'bg-white/[0.04] text-[#9aa09a] hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                {word}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          className="mt-5 rounded-full border border-white/10 bg-[#222622] px-4 py-2 text-xs font-semibold text-white transition hover:border-white/25"
        >
          {showMore ? 'Show fewer words' : 'More words'}
        </button>

        <form onSubmit={handleAdd} className="mx-auto mt-4 flex max-w-md gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Add your own word"
            className="min-w-0 flex-1 rounded-full border border-white/10 bg-[#202320] px-4 py-2.5 text-sm text-white placeholder-[#747a74] outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            className="rounded-full bg-[#2b2f2b] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--accent)] hover:text-[var(--accent-text)]"
          >
            Add
          </button>
        </form>
      </div>

      {/* Bottom marquee banner */}
      <div className="overflow-hidden border-t border-white/[0.08] bg-[#121412] py-2 text-white">
        <div
          className="animate-marquee flex w-max gap-6 whitespace-nowrap font-display text-2xl font-black uppercase tracking-tight"
          style={{ animationDirection: 'reverse' }}
        >
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i}>{bottomWord}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
