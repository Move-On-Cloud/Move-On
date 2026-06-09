import { useEffect, useState } from "react";
import { X, Loader2, ShieldCheck, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { createCheckoutSession } from "@/lib/api";

export default function CheckoutModal({ idea, open, onClose }) {
  const [form, setForm] = useState({ name: "", email: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) setForm({ name: "", email: "" });
  }, [open, idea?.id]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open || !idea) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await createCheckoutSession({
        idea_id: idea.id,
        customer_email: form.email,
        customer_name: form.name,
      });
      if (res?.url) {
        window.location.href = res.url;
      } else {
        throw new Error("Ei checkout-URL:ää");
      }
    } catch (err) {
      const detail = err?.response?.data?.detail || err?.message || "Tuntematon virhe";
      toast.error(`Maksun aloitus epäonnistui: ${detail}`);
      setSubmitting(false);
    }
  };

  return (
    <div
      data-testid="checkout-modal"
      className="fixed inset-0 z-[60] grid place-items-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-up"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          data-testid="checkout-modal-close"
          onClick={onClose}
          className="absolute top-4 right-4 grid place-items-center w-9 h-9 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X size={18} />
        </button>
        <span className="text-xs uppercase tracking-[0.25em] text-green-400 font-mono-spec">
          // Turvallinen kassa
        </span>
        <h3 className="mt-3 text-2xl font-bold tracking-tight">{idea.title}</h3>
        <p className="mt-1 text-green-400 font-extrabold text-2xl">{idea.price} €</p>

        <p className="mt-4 text-sm text-slate-400">
          Anna yhteystietosi. Ohjaamme sinut Stripen turvalliselle maksusivulle. Konseptipaketti
          toimitetaan sähköpostiisi heti onnistuneen maksun jälkeen.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            data-testid="checkout-name"
            required
            placeholder="Nimi"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-sm placeholder-slate-500 focus:outline-none focus:border-green-400/60"
          />
          <input
            data-testid="checkout-email"
            type="email"
            required
            placeholder="Sähköposti (toimitusosoite)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-sm placeholder-slate-500 focus:outline-none focus:border-green-400/60"
          />

          <button
            data-testid="checkout-submit"
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-green-400 text-slate-950 font-bold hover:bg-green-300 transition-colors disabled:opacity-60"
          >
            {submitting ? (
              <><Loader2 size={16} className="animate-spin" /> Avataan kassaa...</>
            ) : (
              <>Maksa {idea.price} € <CreditCard size={16} /></>
            )}
          </button>

          <div className="flex items-center justify-center gap-2 pt-2 text-xs text-slate-500">
            <ShieldCheck size={12} /> Maksu Stripen kautta · SSL-suojattu
          </div>
        </form>
      </div>
    </div>
  );
}
