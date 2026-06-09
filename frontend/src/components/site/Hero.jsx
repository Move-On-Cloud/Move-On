import { ArrowRight, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";

export default function Hero() {
  return (
    <section
      data-testid="hero-section"
      className="relative pt-32 pb-24 sm:pt-40 sm:pb-32 overflow-hidden bg-halo"
    >
      <div className="absolute inset-0 bg-grid opacity-60 pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-green-400/40 to-transparent" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-4xl">
          <span
            data-testid="hero-eyebrow"
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-300 border border-blue-500/20 uppercase tracking-[0.2em] animate-fade-up"
          >
            <Sparkles size={14} /> Validoidut bisnesideat
          </span>

          <h1
            data-testid="hero-headline"
            className="mt-6 text-5xl sm:text-6xl lg:text-7xl font-black tracking-tighter leading-[1.02] animate-fade-up"
            style={{ animationDelay: "0.05s" }}
          >
            Osta valmis bisnesidea ja{" "}
            <span className="relative inline-block">
              <span className="text-green-400">käynnistä</span>
              <span className="absolute -bottom-1 left-0 right-0 h-1 bg-green-400/40 rounded-full" />
            </span>{" "}
            yrityksesi tänään.
          </h1>

          <p
            data-testid="hero-subheadline"
            className="mt-8 text-lg sm:text-xl text-slate-300 leading-relaxed max-w-2xl animate-fade-up"
            style={{ animationDelay: "0.15s" }}
          >
            Me teemme taustatutkimuksen, validoimme markkinan ja rakennamme valmiin
            verkkosivupohjan. Sinun tarvitsee vain aloittaa myynti.
          </p>

          <div
            className="mt-10 flex flex-col sm:flex-row gap-4 animate-fade-up"
            style={{ animationDelay: "0.25s" }}
          >
            <a
              href="#markkinapaikka"
              data-testid="hero-cta-browse"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-green-400 text-slate-950 font-bold hover:bg-green-300 transition-colors"
            >
              Selaa ideoita
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </a>
            <a
              href="#miten"
              data-testid="hero-cta-how"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full border border-slate-700 text-slate-200 font-semibold hover:border-slate-500 hover:bg-slate-900 transition-colors"
            >
              Miten se toimii
            </a>
          </div>

          <div
            className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl animate-fade-up"
            style={{ animationDelay: "0.35s" }}
          >
            {[
              { icon: ShieldCheck, label: "Validoidut markkinat", v: "100%" },
              { icon: TrendingUp, label: "Keskimääräinen tuotto", v: "3 200 €/kk" },
              { icon: Sparkles, label: "Konsepteja", v: "50+" },
            ].map((it, i) => (
              <div
                key={i}
                data-testid={`hero-stat-${i}`}
                className="flex items-center gap-3 p-4 rounded-2xl bg-slate-900/50 border border-slate-800"
              >
                <span className="grid place-items-center w-10 h-10 rounded-xl bg-green-400/10 text-green-400 border border-green-400/20">
                  <it.icon size={18} />
                </span>
                <div>
                  <div className="text-lg font-bold leading-none">{it.v}</div>
                  <div className="text-xs text-slate-400 mt-1">{it.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
