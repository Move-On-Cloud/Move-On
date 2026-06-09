import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, ShieldCheck, Sparkles, TrendingUp, Gauge, Tag, CreditCard } from "lucide-react";
import Navigation from "@/components/site/Navigation";
import Footer from "@/components/site/Footer";
import CheckoutModal from "@/components/site/CheckoutModal";
import { fetchIdeaBySlug } from "@/lib/api";

export default function IdeaDetail() {
  const { slug } = useParams();
  const [idea, setIdea] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    setNotFound(false);
    fetchIdeaBySlug(slug)
      .then(setIdea)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div data-testid="idea-detail-loading" className="min-h-screen grid place-items-center bg-slate-950 text-slate-400">
        Ladataan ideaa...
      </div>
    );
  }

  if (notFound || !idea) {
    return (
      <div data-testid="idea-detail-notfound" className="min-h-screen grid place-items-center bg-slate-950 text-slate-400 p-6 text-center">
        <div>
          <p className="text-2xl font-bold text-white">Ideaa ei löytynyt</p>
          <Link to="/" className="mt-6 inline-block text-green-400 underline">Takaisin etusivulle</Link>
        </div>
      </div>
    );
  }

  const isBlue = idea.accent === "blue";
  const preview = idea.preview || {};

  return (
    <div data-testid="idea-detail-page" className="bg-slate-950 text-slate-50 min-h-screen">
      <Navigation />

      <section className="relative pt-28 pb-12 sm:pt-36 bg-halo overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-50 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <Link
            to="/#markkinapaikka"
            data-testid="back-to-marketplace"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-green-400 transition-colors"
          >
            <ArrowLeft size={14} /> Takaisin markkinapaikkaan
          </Link>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-900 border border-slate-800 uppercase tracking-widest text-slate-300">
                  <Tag size={11} /> {idea.category}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-300 border border-blue-500/20 uppercase tracking-widest">
                  <Gauge size={11} /> {idea.difficulty}
                </span>
              </div>

              <h1 data-testid="idea-title" className="mt-6 text-4xl sm:text-6xl font-black tracking-tighter leading-[1.05]">
                {idea.title}
              </h1>
              <p className="mt-5 text-lg text-slate-300 leading-relaxed">{idea.description}</p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                  <div className="text-xs uppercase tracking-widest text-slate-500">Tuottopotentiaali</div>
                  <div className="mt-1 flex items-center gap-2 text-white font-bold">
                    <TrendingUp size={16} className="text-green-400" /> {idea.revenue_potential}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                  <div className="text-xs uppercase tracking-widest text-slate-500">Vaikeustaso</div>
                  <div className="mt-1 flex items-center gap-2 text-white font-bold">
                    <Sparkles size={16} className="text-blue-400" /> {idea.difficulty}
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-sm uppercase tracking-widest text-green-400 font-mono-spec">// Mitä pakettiin kuuluu</h3>
                <ul className="mt-4 space-y-3">
                  {idea.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-slate-200">
                      <span className="mt-0.5 grid place-items-center w-5 h-5 rounded-full bg-green-400/15 text-green-400">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Sticky Buy Card */}
            <aside className="lg:col-span-5">
              <div className="lg:sticky lg:top-24 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 backdrop-blur">
                <div className="text-xs uppercase tracking-widest text-slate-500">Hinta</div>
                <div className={`mt-1 text-5xl font-black ${isBlue ? "text-blue-300" : "text-green-400"}`}>
                  {idea.price} €
                </div>
                <p className="mt-2 text-sm text-slate-400">Kertamaksu · ei kuukausimaksuja.</p>

                <button
                  data-testid="buy-now-button"
                  onClick={() => setCheckoutOpen(true)}
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-green-400 text-slate-950 font-bold hover:bg-green-300 transition-colors"
                >
                  Osta heti <CreditCard size={16} />
                </button>

                <ul className="mt-6 space-y-2 text-sm text-slate-300">
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" /> Toimitus heti sähköpostiisi</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" /> Suomenkielinen materiaali</li>
                  <li className="flex items-center gap-2"><ShieldCheck size={14} className="text-green-400" /> Maksu turvallisesti Stripen kautta</li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Preview / Mockup */}
      <section className="py-20 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <span className="text-xs uppercase tracking-[0.25em] text-green-400 font-mono-spec">// Verkkosivupohjan esikatselu</span>
          <h2 className="mt-3 text-3xl sm:text-5xl font-black tracking-tighter">
            Näin valmis sivustosi näyttää.
          </h2>
          {preview.tagline && (
            <p className="mt-3 text-slate-400 text-lg max-w-2xl">{preview.tagline}</p>
          )}

          <div
            data-testid="preview-mockup"
            className="mt-10 rounded-3xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-2xl"
          >
            {/* Browser chrome */}
            <div data-testid="browser-chrome" className="flex items-center gap-2 px-5 py-3 border-b border-slate-800 bg-slate-950/60">
              <span className="w-3 h-3 rounded-full bg-rose-500/70" />
              <span className="w-3 h-3 rounded-full bg-amber-400/70" />
              <span className="w-3 h-3 rounded-full bg-green-400/70" />
              <div className="ml-4 flex-1 max-w-md px-3 py-1 rounded-full bg-slate-800 text-xs text-slate-400 font-mono-spec truncate">
                https://{idea.slug}.fi
              </div>
            </div>

            <div className="relative">
              {preview.hero_image && (
                <img
                  src={preview.hero_image}
                  alt={idea.title}
                  className="w-full h-72 sm:h-96 object-cover opacity-70"
                  loading="lazy"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
              <div className="absolute inset-0 p-8 sm:p-12 flex flex-col justify-end">
                <span className="inline-flex items-center w-fit gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-400/15 text-green-400 border border-green-400/30 uppercase tracking-widest">
                  Mockup
                </span>
                <h3 className="mt-3 text-2xl sm:text-4xl font-black tracking-tighter max-w-2xl">
                  {preview.tagline || idea.short_description}
                </h3>
                <div className="mt-5 inline-flex items-center gap-3">
                  <span className="px-5 py-2.5 rounded-full bg-green-400 text-slate-950 text-sm font-bold">
                    Aloita nyt
                  </span>
                  <span className="px-5 py-2.5 rounded-full border border-slate-700 text-slate-200 text-sm font-semibold">
                    Lue lisää
                  </span>
                </div>
              </div>
            </div>

            {(preview.highlights || preview.stack) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 sm:p-12 border-t border-slate-800 bg-slate-950/40">
                {preview.highlights && (
                  <div>
                    <h4 className="text-xs uppercase tracking-widest text-slate-500">Sivuston sektiot</h4>
                    <ul className="mt-4 space-y-2 text-slate-200">
                      {preview.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-2">
                          <Check size={14} className="text-green-400" /> {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {preview.stack && (
                  <div>
                    <h4 className="text-xs uppercase tracking-widest text-slate-500">Teknologiat</h4>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {preview.stack.map((t) => (
                        <span key={t} className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 font-mono-spec">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
      <CheckoutModal idea={idea} open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
    </div>
  );
}
