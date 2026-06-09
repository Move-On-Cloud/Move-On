import { useEffect, useState } from "react";
import Navigation from "@/components/site/Navigation";
import Hero from "@/components/site/Hero";
import HowItWorks from "@/components/site/HowItWorks";
import Marketplace from "@/components/site/Marketplace";
import Pricing from "@/components/site/Pricing";
import Footer from "@/components/site/Footer";
import BuyModal from "@/components/site/BuyModal";
import { fetchIdeas } from "@/lib/api";

export default function Landing() {
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIdea, setSelectedIdea] = useState(null);

  useEffect(() => {
    fetchIdeas()
      .then(setIdeas)
      .catch(() => setIdeas([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div data-testid="landing-page" className="bg-slate-950 text-slate-50">
      <Navigation onOpenBuy={() => setSelectedIdea({ title: "Yhteydenotto" })} />
      <Hero />
      <HowItWorks />
      <Marketplace ideas={ideas} loading={loading} onBuy={(idea) => setSelectedIdea(idea)} />
      <Pricing onContact={() => setSelectedIdea({ title: "Hinnoittelu-kysely" })} />
      <Footer />
      <BuyModal idea={selectedIdea} open={!!selectedIdea} onClose={() => setSelectedIdea(null)} />
    </div>
  );
}
