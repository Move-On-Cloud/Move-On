import { Check, Zap, Crown } from "lucide-react";

const tiers = [
  {
    id: "easy",
    name: "Helpot & Nopeat",
    price: "50 €",
    icon: Zap,
    accent: "green",
    description: "Valmis peruskonsepti, markkinavalidointi ja verkkosivupohja.",
    features: [
      "Yksinkertainen ansaintamalli",
      "Markkinatutkimus (kevyt)",
      "Verkkosivupohja",
      "Kohderyhmäanalyysi",
      "Pikaopas käynnistykseen",
    ],
    cta: "Selaa ideoita",
    href: "#markkinapaikka",
  },
  {
    id: "high",
    name: "Korkea Potentiaali",
    price: "100 € – 250 €",
    icon: Crown,
    accent: "blue",
    description: "Syvällisempi tutkimus, monimutkaisempi sivurakenne ja korkeampi tuottopotentiaali.",
    features: [
      "Syvällinen markkinatutkimus",
      "Skaalautuva liiketoimintamalli",
      "Edistynyt sivupohja + automaatiot",
      "Kasvustrategia & funnel-malli",
      "Kilpailija-analyysi",
      "30 päivän launch-tuki",
    ],
    cta: "Ota yhteyttä",
    featured: true,
  },
];

export default function Pricing({ onContact }) {
  return (
    <section
      id="hinnoittelu"
      data-testid="pricing-section"
      className="py-24 sm:py-32 border-t border-slate-900"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs uppercase tracking-[0.25em] text-green-400 font-mono-spec">
            // Hinnoittelu
          </span>
          <h2 className="mt-4 text-3xl sm:text-5xl font-black tracking-tighter">
            Selkeä hinta. Ei piilokuluja.
          </h2>
          <p className="mt-4 text-slate-400 text-lg">
            Maksat vain konseptista – ei kuukausimaksuja, ei sitoumuksia.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {tiers.map((t) => {
            const isBlue = t.accent === "blue";
            return (
              <div
                key={t.id}
                data-testid={`pricing-tier-${t.id}`}
                className={`relative p-8 lg:p-10 rounded-2xl border transition-all ${
                  t.featured
                    ? "bg-slate-900 border-blue-500/40 shadow-[0_0_40px_rgba(59,130,246,0.1)]"
                    : "bg-slate-900/40 border-slate-800 hover:border-green-400/30"
                }`}
              >
                {t.featured && (
                  <span className="absolute top-6 right-6 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-blue-500/15 text-blue-300 border border-blue-500/30">
                    Suosituin
                  </span>
                )}
                <div
                  className={`grid place-items-center w-12 h-12 rounded-xl ${
                    isBlue
                      ? "bg-blue-500/10 text-blue-300 border border-blue-500/20"
                      : "bg-green-400/10 text-green-400 border border-green-400/20"
                  }`}
                >
                  <t.icon size={22} />
                </div>
                <h3 className="mt-6 text-2xl font-bold">{t.name}</h3>
                <p className="mt-2 text-slate-400">{t.description}</p>

                <div className="mt-6">
                  <span
                    className={`text-5xl font-black ${
                      isBlue ? "text-blue-300" : "text-green-400"
                    }`}
                  >
                    {t.price}
                  </span>
                  <span className="ml-2 text-slate-500 text-sm">/ konsepti</span>
                </div>

                <ul className="mt-8 space-y-3">
                  {t.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-slate-300">
                      <span
                        className={`mt-0.5 grid place-items-center w-5 h-5 rounded-full ${
                          isBlue
                            ? "bg-blue-500/15 text-blue-300"
                            : "bg-green-400/15 text-green-400"
                        }`}
                      >
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <span className="text-sm">{f}</span>
                    </li>
                  ))}
                </ul>

                {t.href ? (
                  <a
                    href={t.href}
                    data-testid={`pricing-cta-${t.id}`}
                    className={`mt-10 inline-flex w-full items-center justify-center px-6 py-4 rounded-full font-bold transition-colors ${
                      isBlue
                        ? "bg-blue-500 text-slate-950 hover:bg-blue-400"
                        : "bg-green-400 text-slate-950 hover:bg-green-300"
                    }`}
                  >
                    {t.cta}
                  </a>
                ) : (
                  <button
                    onClick={onContact}
                    data-testid={`pricing-cta-${t.id}`}
                    className={`mt-10 inline-flex w-full items-center justify-center px-6 py-4 rounded-full font-bold transition-colors ${
                      isBlue
                        ? "bg-blue-500 text-slate-950 hover:bg-blue-400"
                        : "bg-green-400 text-slate-950 hover:bg-green-300"
                    }`}
                  >
                    {t.cta}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
