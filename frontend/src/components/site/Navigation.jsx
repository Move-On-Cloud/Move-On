import { Rocket } from "lucide-react";

export default function Navigation({ onOpenBuy }) {
  const links = [
    { href: "#miten", label: "Miten toimii" },
    { href: "#markkinapaikka", label: "Markkinapaikka" },
    { href: "#hinnoittelu", label: "Hinnoittelu" },
  ];

  return (
    <nav
      data-testid="main-navigation"
      className="fixed top-0 inset-x-0 z-50 bg-slate-950/70 backdrop-blur-xl border-b border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2 group" data-testid="nav-logo">
          <span className="grid place-items-center w-8 h-8 rounded-lg bg-green-400/15 border border-green-400/30 text-green-400">
            <Rocket size={16} strokeWidth={2.5} />
          </span>
          <span className="font-extrabold text-lg tracking-tight">
            Concept<span className="text-green-400">Market</span>
          </span>
        </a>

        <div className="hidden md:flex items-center gap-8 text-sm text-slate-300">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              data-testid={`nav-link-${l.label.toLowerCase().replace(/\s+/g, "-")}`}
              className="hover:text-green-400 transition-colors"
            >
              {l.label}
            </a>
          ))}
        </div>

        <a
          href="#markkinapaikka"
          data-testid="nav-cta-button"
          className="px-4 py-2 rounded-full bg-green-400 text-slate-950 text-sm font-bold hover:bg-green-300 transition-colors"
        >
          Selaa ideoita
        </a>
      </div>
    </nav>
  );
}
