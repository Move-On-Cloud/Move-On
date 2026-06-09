import { useEffect, useState } from "react";
import { X, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { submitContact } from "@/lib/api";

export default function BuyModal({ idea, open, onClose }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) setForm({ name: "", email: "", message: "" });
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
      const res = await submitContact({
        name: form.name,
        email: form.email,
        message: form.message,
        idea_id: idea.id || null,
        idea_title: idea.title || null,
      });
      toast.success(res.message || "Viesti lähetetty!");
      onClose();
    } catch {
      toast.error("Lähetys epäonnistui. Yritä uudelleen.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-testid="buy-modal"
      className="fixed inset-0 z-[60] grid place-items-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-up"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          data-testid="buy-modal-close"
          onClick={onClose}
          className="absolute top-4 right-4 grid place-items-center w-9 h-9 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          aria-label="Sulje"
        >
          <X size={18} />
        </button>

        <span className="text-xs uppercase tracking-[0.25em] text-green-400 font-mono-spec">
          // Osta konsepti
        </span>
        <h3 className="mt-3 text-2xl font-bold tracking-tight">
          {idea.title}
        </h3>
        {idea.price && (
          <p className="mt-1 text-slate-400 text-sm">
            Hinta:{" "}
            <span className="text-green-400 font-bold">{idea.price} €</span>
          </p>
        )}
        <p className="mt-4 text-sm text-slate-400">
          Jätä yhteystietosi, niin lähetämme konseptipaketin ja maksuohjeet sähköpostiisi 24h sisällä.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            data-testid="buy-name"
            type="text"
            required
            placeholder="Nimesi"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-sm placeholder-slate-500 focus:outline-none focus:border-green-400/60 focus:ring-2 focus:ring-green-400/10 transition"
          />
          <input
            data-testid="buy-email"
            type="email"
            required
            placeholder="Sähköposti"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-sm placeholder-slate-500 focus:outline-none focus:border-green-400/60 focus:ring-2 focus:ring-green-400/10 transition"
          />
          <textarea
            data-testid="buy-message"
            rows={3}
            placeholder="Kerro lyhyesti taustasi tai kysymyksesi (vapaaehtoinen)"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-sm placeholder-slate-500 focus:outline-none focus:border-green-400/60 focus:ring-2 focus:ring-green-400/10 transition resize-none"
          />

          <button
            data-testid="buy-submit"
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-green-400 text-slate-950 font-bold hover:bg-green-300 transition-colors disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Lähetetään...
              </>
            ) : (
              <>
                Lähetä pyyntö <Send size={16} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
