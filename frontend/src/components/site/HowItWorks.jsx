import { Search, Package, Rocket } from "lucide-react";

const steps = [
  {
    n: "01",
    icon: Search,
    title: "Valitse idea",
    description:
      "Selaa eri toimialojen validoituja bisnesideoita. Suodata vaikeusasteen ja hintaluokan mukaan.",
  },
  {
    n: "02",
    icon: Package,
    title: "Hanki paketti",
    description:
      "Saat kattavan markkinatutkimuksen ja tekoälyllä optimoidun verkkosivupohjan suoraan käyttöösi.",
  },
  {
    n: "03",
    icon: Rocket,
    title: "Launchaa",
    description:
      "Muokkaa tiedot ja aloita liiketoiminta parissa tunnissa. Me tuemme onnistumisessa.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="miten"
      data-testid="how-it-works-section"
      className="py-24 sm:py-32 border-t border-slate-900"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs uppercase tracking-[0.25em] text-green-400 font-mono-spec">
            // Prosessi
          </span>
          <h2 className="mt-4 text-3xl sm:text-5xl font-black tracking-tighter">
            Kolme askelta omasta yrityksestä todeksi.
          </h2>
          <p className="mt-4 text-slate-400 text-lg">
            Olemme tehneet vaikean työn puolestasi. Sinä keskityt myyntiin ja kasvuun.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10">
          {steps.map((s, i) => (
            <div
              key={s.n}
              data-testid={`how-step-${i}`}
              className="relative p-8 rounded-2xl bg-slate-900/40 border border-slate-800 hover:border-green-400/40 transition-colors group"
            >
              <span className="font-mono-spec text-sm text-green-400/80">{s.n}</span>
              <div className="mt-6 grid place-items-center w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 group-hover:border-green-400/40 transition-colors text-green-400">
                <s.icon size={24} strokeWidth={2} />
              </div>
              <h3 className="mt-6 text-2xl font-bold">{s.title}</h3>
              <p className="mt-3 text-slate-400 leading-relaxed">{s.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
