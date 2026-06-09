import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, AlertTriangle, Download, ArrowRight } from "lucide-react";
import Navigation from "@/components/site/Navigation";
import Footer from "@/components/site/Footer";
import { getCheckoutStatus } from "@/lib/api";

const MAX_ATTEMPTS = 12;
const INTERVAL_MS = 2500;

export default function ThankYou() {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const [state, setState] = useState({ status: "pending", data: null, error: null });
  const attemptsRef = useRef(0);

  useEffect(() => {
    if (!sessionId) {
      setState({ status: "error", data: null, error: "Puuttuva session_id" });
      return;
    }

    let cancelled = false;

    const poll = async () => {
      if (cancelled) return;
      attemptsRef.current += 1;
      try {
        const data = await getCheckoutStatus(sessionId);
        if (cancelled) return;

        if (data.payment_status === "paid") {
          setState({ status: "paid", data, error: null });
          return;
        }
        if (data.status === "expired") {
          setState({ status: "expired", data, error: "Maksuyhteys vanheni" });
          return;
        }
        if (attemptsRef.current >= MAX_ATTEMPTS) {
          setState({ status: "timeout", data, error: "Vahvistus kesti odotettua kauemmin" });
          return;
        }
        setTimeout(poll, INTERVAL_MS);
      } catch (e) {
        if (cancelled) return;
        if (attemptsRef.current >= MAX_ATTEMPTS) {
          setState({ status: "error", data: null, error: "Tilan haku epäonnistui" });
          return;
        }
        setTimeout(poll, INTERVAL_MS);
      }
    };

    poll();

    return () => { cancelled = true; };
  }, [sessionId]);

  return (
    <div data-testid="thank-you-page" className="bg-slate-950 text-slate-50 min-h-screen">
      <Navigation />

      <section className="pt-32 pb-24 min-h-[80vh] grid place-items-center bg-halo">
        <div className="max-w-2xl mx-auto px-6 text-center">
          {state.status === "pending" && (
            <div data-testid="thank-you-pending">
              <Loader2 size={48} className="mx-auto text-green-400 animate-spin" />
              <h1 className="mt-8 text-4xl sm:text-5xl font-black tracking-tighter">
                Vahvistetaan maksuasi...
              </h1>
              <p className="mt-4 text-slate-400">
                Hetkinen, tarkistamme maksun tilan Stripeltä. Älä sulje välilehteä.
              </p>
            </div>
          )}

          {state.status === "paid" && (
            <div data-testid="thank-you-success">
              <span className="grid place-items-center w-20 h-20 mx-auto rounded-full bg-green-400/15 border border-green-400/30 text-green-400">
                <CheckCircle2 size={36} />
              </span>
              <h1 className="mt-8 text-4xl sm:text-6xl font-black tracking-tighter">
                Kiitos ostoksesta!
              </h1>
              <p className="mt-4 text-lg text-slate-300">
                Tilauksesi <strong className="text-white">{state.data?.idea_title}</strong> on
                vahvistettu. Lähetimme konseptipaketin ja latauslinkin osoitteeseen
                <strong className="text-green-400"> {state.data?.customer_email || "sähköpostiisi"}</strong>.
              </p>

              <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href={`mailto:${state.data?.customer_email || ""}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-green-400 text-slate-950 font-bold hover:bg-green-300"
                >
                  Avaa sähköposti <Download size={16} />
                </a>
                <Link
                  to="/"
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full border border-slate-700 hover:border-slate-500"
                >
                  Selaa lisää ideoita <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          )}

          {(state.status === "expired" || state.status === "timeout" || state.status === "error") && (
            <div data-testid="thank-you-error">
              <span className="grid place-items-center w-20 h-20 mx-auto rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300">
                <AlertTriangle size={36} />
              </span>
              <h1 className="mt-8 text-4xl sm:text-5xl font-black tracking-tighter">
                {state.status === "expired" ? "Maksuyhteys vanheni" : "Vahvistus viivästyi"}
              </h1>
              <p className="mt-4 text-slate-400">
                {state.error || "Yritä uudelleen tai ota yhteyttä asiakaspalveluun."}
              </p>
              <Link
                to="/#markkinapaikka"
                className="mt-8 inline-flex items-center gap-2 px-6 py-4 rounded-full bg-green-400 text-slate-950 font-bold hover:bg-green-300"
              >
                Takaisin markkinapaikkaan <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
