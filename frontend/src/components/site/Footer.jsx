import { useState } from "react";
import { Rocket, Twitter, Linkedin, Github, Mail, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { subscribeNewsletter } from "@/lib/api";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setSubmitting(true);
    try {
      const res = await subscribeNewsletter(email);
      toast.success(res.message || "Kiitos tilauksesta!");
      setEmail("");
    } catch (err) {
      toast.error("Tilaus epäonnistui. Tarkista sähköpostiosoite.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer data-testid="site-footer" className="border-t border-slate-900 mt-12">
      {/* Newsletter Block */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 sm:py-28">
        <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/60 p-8 sm:p-14">
          <div className="absolute inset-0 bg-grid opacity-50 pointer-events-none" />
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-green-400/10 blur-3xl pointer-events-none" />

          <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-green-400 font-mono-spec">
                // Uutiskirje
              </span>
              <h3 className="mt-3 text-3xl sm:text-4xl font-black tracking-tighter">
                Saa viikoittain 3 uutta bisnesideaa sähköpostiisi.
              </h3>
              <p className="mt-3 text-slate-400">
                Ei spämmiä – vain tutkittuja konsepteja ja markkina-analyysejä joka maanantai.
              </p>
            </div>

            <form
              data-testid="newsletter-form"
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-3 w-full"
            >
              <div className="relative flex-1">
                <Mail
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  data-testid="newsletter-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sinun@sahkoposti.fi"
                  className="w-full bg-slate-950 border border-slate-800 rounded-full pl-11 pr-4 py-4 text-sm placeholder-slate-500 focus:outline-none focus:border-green-400/60 focus:ring-2 focus:ring-green-400/10 transition"
                />
              </div>
              <button
                data-testid="newsletter-submit"
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-green-400 text-slate-950 font-bold hover:bg-green-300 transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                {submitting ? "Lähetetään..." : "Tilaa ilmaiseksi"}
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Footer columns */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pb-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2">
              <span className="grid place-items-center w-8 h-8 rounded-lg bg-green-400/15 border border-green-400/30 text-green-400">
                <Rocket size={16} strokeWidth={2.5} />
              </span>
              <span className="font-extrabold text-lg tracking-tight">
                Concept<span className="text-green-400">Market</span>
              </span>
            </div>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              Validoidut bisnesideat ja valmiit verkkosivupohjat startup-yrittäjille.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-300">
              Tuote
            </h4>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li><a href="#markkinapaikka" className="hover:text-green-400 transition-colors">Markkinapaikka</a></li>
              <li><a href="#hinnoittelu" className="hover:text-green-400 transition-colors">Hinnoittelu</a></li>
              <li><a href="#miten" className="hover:text-green-400 transition-colors">Miten toimii</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-300">
              Yhteystiedot
            </h4>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>hei@conceptmarket.fi</li>
              <li>+358 40 123 4567</li>
              <li>Helsinki, Suomi</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-300">
              Seuraa
            </h4>
            <div className="mt-4 flex gap-3">
              {[
                { Icon: Twitter, href: "#", label: "twitter" },
                { Icon: Linkedin, href: "#", label: "linkedin" },
                { Icon: Github, href: "#", label: "github" },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  data-testid={`social-${label}`}
                  className="grid place-items-center w-10 h-10 rounded-full border border-slate-800 text-slate-300 hover:text-green-400 hover:border-green-400/40 transition-colors"
                  aria-label={label}
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-slate-900 flex flex-col sm:flex-row gap-3 justify-between text-xs text-slate-500">
          <span>© {new Date().getFullYear()} ConceptMarket. Kaikki oikeudet pidätetään.</span>
          <span className="font-mono-spec">Built for founders in Finland.</span>
        </div>
      </div>
    </footer>
  );
}
