import { useMemo, useState } from "react";
import IdeaCard from "@/components/site/IdeaCard";

const FILTERS = [
  { key: "all", label: "Kaikki" },
  { key: "easy", label: "Helpot & Nopeat" },
  { key: "high", label: "Korkea Potentiaali" },
];

export default function Marketplace({ ideas, loading, onBuy }) {
  const [filter, setFilter] = useState("all");

  const visible = useMemo(() => {
    if (filter === "all") return ideas;
    return ideas.filter((i) => i.tier === filter);
  }, [ideas, filter]);

  return (
    <section
      id="markkinapaikka"
      data-testid="marketplace-section"
      className="py-24 sm:py-32 border-t border-slate-900 relative"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs uppercase tracking-[0.25em] text-green-400 font-mono-spec">
              // Markkinapaikka
            </span>
            <h2 className="mt-4 text-3xl sm:text-5xl font-black tracking-tighter">
              Validoidut bisnesideat, valmiina ostettavaksi.
            </h2>
            <p className="mt-4 text-slate-400 text-lg">
              Jokaisen konseptin mukana toimitamme markkinatutkimuksen ja verkkosivupohjan.
            </p>
          </div>

          <div
            data-testid="marketplace-filters"
            className="inline-flex p-1 rounded-full bg-slate-900 border border-slate-800 self-start"
          >
            {FILTERS.map((f) => (
              <button
                key={f.key}
                data-testid={`filter-${f.key}`}
                onClick={() => setFilter(f.key)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                  filter === f.key
                    ? "bg-green-400 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div
            data-testid="marketplace-loading"
            className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-80 rounded-2xl bg-slate-900/40 border border-slate-800 shimmer"
              />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div
            data-testid="marketplace-empty"
            className="mt-16 p-12 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-slate-400"
          >
            Ei näytettäviä ideoita tällä suodattimella.
          </div>
        ) : (
          <div
            data-testid="marketplace-grid"
            className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {visible.map((idea) => (
              <IdeaCard key={idea.id} idea={idea} onBuy={() => onBuy(idea)} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
