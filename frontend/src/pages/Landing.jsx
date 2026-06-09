import { useEffect, useState } from "react";
import Navigation from "@/components/site/Navigation";
import Hero from "@/components/site/Hero";
import HowItWorks from "@/components/site/HowItWorks";
import Marketplace from "@/components/site/Marketplace";
import Pricing from "@/components/site/Pricing";
import Footer from "@/components/site/Footer";
import ContactModal from "@/components/site/ContactModal";
import { fetchIdeas } from "@/lib/api";

export default function Landing() {
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    fetchIdeas()
      .then(setIdeas)
      .catch(() => setIdeas([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div data-testid="landing-page" className="bg-slate-950 text-slate-50">
      <Navigation />
      <Hero />
      <HowItWorks />
      <Marketplace ideas={ideas} loading={loading} />
      <Pricing onContact={() => setContactOpen(true)} />
      <Footer />
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} subject="Hinnoittelu-kysely" />
    </div>
  );
}
