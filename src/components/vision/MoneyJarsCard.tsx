import { useState } from 'react';
import { Wallet, Plus, Trash2 } from 'lucide-react';
import { usePlannerStore } from '../../store/usePlannerStore';

export function MoneyJarsCard() {
  const data = usePlannerStore((s) => s.data);
  const addSavingsJar = usePlannerStore((s) => s.addSavingsJar);
  const updateSavingsJar = usePlannerStore((s) => s.updateSavingsJar);
  const deleteSavingsJar = usePlannerStore((s) => s.deleteSavingsJar);

  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [currency, setCurrency] = useState('₹');
  const [adding, setAdding] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !Number(target)) return;
    addSavingsJar(name.trim(), Number(target), currency);
    setName('');
    setTarget('');
    setAdding(false);
  };

  return (
    <section className="rounded-3xl border border-white/[0.07] bg-[#161816] p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wallet className="h-4 w-4 text-[var(--accent)]" />
          <div>
            <h3 className="text-base font-bold text-white">Money jars</h3>
            <p className="text-xs text-[#8b918b]">
              Fill a jar for each thing you save for
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)]"
        >
          <Plus className="h-3.5 w-3.5" /> Jar
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {data.savingsJars.map((jar) => {
          const pct = Math.min(100, Math.round((jar.current / Math.max(1, jar.target)) * 100));
          const step = jar.target >= 50000 ? 5000 : 1000;
          return (
            <div
              key={jar.id}
              className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1b1e1b] p-4"
            >
              {/* Liquid fill background */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-[var(--accent)]/20 transition-all duration-500"
                style={{ height: `${pct}%` }}
              />
              <div className="relative z-10">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-white">{jar.name}</p>
                  <button
                    type="button"
                    onClick={() => deleteSavingsJar(jar.id)}
                    aria-label={`Delete ${jar.name}`}
                    className="rounded-full p-1 text-[#7f867f] hover:bg-white/10 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-2 font-display text-3xl font-black text-[var(--accent)]">
                  {pct}%
                </p>
                <p className="tabular-nums text-[11px] font-medium text-[#cbd1cb]">
                  {jar.currency}
                  {jar.current.toLocaleString()} / {jar.currency}
                  {jar.target.toLocaleString()}
                </p>
              </div>
              <div className="relative z-10 mt-3 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => updateSavingsJar(jar.id, -step)}
                  className="flex-1 rounded-full border border-white/10 bg-black/30 py-1.5 text-[11px] font-semibold text-white/80 hover:text-white"
                >
                  -{jar.currency}
                  {step / 1000}k
                </button>
                <button
                  type="button"
                  onClick={() => updateSavingsJar(jar.id, step)}
                  className="flex-[1.4] rounded-full bg-[var(--accent)] py-1.5 text-[11px] font-bold text-[var(--accent-text)] hover:brightness-110"
                >
                  +{jar.currency}
                  {step / 1000}k
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {data.savingsJars.length === 0 && (
        <p className="rounded-2xl border border-dashed border-white/10 py-5 text-center text-xs text-[#7c837c]">
          Add a jar for a trip, emergency fund, or upgrade you are saving toward.
        </p>
      )}

      {adding && (
        <form onSubmit={handleAdd} className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.06] pt-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jar name"
            className="min-w-[140px] flex-1 rounded-full border border-white/10 bg-[#1f221f] px-3.5 py-2 text-xs text-white outline-none focus:border-[var(--accent)]"
          />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            aria-label="Currency"
            className="rounded-full border border-white/10 bg-[#1f221f] px-3 py-2 text-xs font-bold text-white outline-none focus:border-[var(--accent)]"
          >
            <option value="₹">₹</option>
            <option value="$">$</option>
            <option value="€">€</option>
            <option value="£">£</option>
          </select>
          <input
            type="number"
            min={100}
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="Target amount"
            className="w-32 rounded-full border border-white/10 bg-[#1f221f] px-3.5 py-2 text-xs tabular-nums text-white outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            className="rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-text)]"
          >
            Save jar
          </button>
        </form>
      )}

      <p className="mt-3 text-[11px] text-[#757c75]">
        Tracking only — this planner does not provide financial advice.
      </p>
    </section>
  );
}
