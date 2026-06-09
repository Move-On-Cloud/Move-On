import { TrendingUp, Tag, Gauge, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const difficultyColor = {
  Helppo: "text-green-400 bg-green-400/10 border-green-400/20",
  Keskitaso: "text-blue-300 bg-blue-500/10 border-blue-500/20",
  Vaativa: "text-amber-300 bg-amber-500/10 border-amber-500/20",
};

export default function IdeaCard({ idea }) {
  const accent = idea.accent === "blue" ? "blue" : "green";
  const accentClasses =
    accent === "blue"
      ? "text-blue-300 border-blue-500/30 hover:border-blue-400/60 hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]"
      : "text-green-400 border-green-400/30 hover:border-green-400/60 hover:shadow-[0_0_30px_rgba(74,222,128,0.15)]";

  const priceColor = accent === "blue" ? "text-blue-300" : "text-green-400";

  return (
    <article
      data-testid={`idea-card-${idea.slug}`}
      className={`group flex flex-col p-7 rounded-2xl bg-slate-900/60 border border-slate-800 transition-all duration-300 hover:-translate-y-1 ${accentClasses}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-950/50 border border-slate-800 text-slate-300 uppercase tracking-widest">
          <Tag size={11} /> {idea.category}
        </span>
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-widest ${
            difficultyColor[idea.difficulty] ||
            "text-slate-300 bg-slate-800 border-slate-700"
          }`}
        >
          <Gauge size={11} /> {idea.difficulty}
        </span>
      </div>

      <h3 className="mt-6 text-2xl font-bold tracking-tight text-white leading-tight">
        {idea.title}
      </h3>
      <p className="mt-3 text-sm text-slate-400 leading-relaxed">
        {idea.short_description}
      </p>

      <div className="mt-6 pt-6 border-t border-slate-800/80 space-y-3">
        <div className="flex items-center gap-2 text-sm">
          <TrendingUp size={14} className="text-slate-500" />
          <span className="text-slate-400">Potentiaali:</span>
          <span className="text-white font-semibold ml-auto">{idea.revenue_potential}</span>
        </div>
      </div>

      <div className="mt-6 flex items-end justify-between">
        <div>
          <div className="text-xs uppercase tracking-widest text-slate-500">Hinta</div>
          <div className={`mt-1 text-3xl font-black ${priceColor}`}>{idea.price} €</div>
        </div>
        <Link
          to={`/idea/${idea.slug}`}
          data-testid={`view-idea-${idea.slug}`}
          className="group/btn inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-slate-950 text-sm font-bold hover:bg-green-300 transition-colors"
        >
          Katso lisää
          <ArrowRight size={14} className="group-hover/btn:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </article>
  );
}
