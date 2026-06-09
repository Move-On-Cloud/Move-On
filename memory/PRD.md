# ConceptMarket – PRD

## Original Problem Statement
Rakenna moderni, luotettava ja dynaaminen SaaS-tyylinen verkkosivusto yritykselle, joka myy valmiita bisnesideoita ja niihin räätälöityjä verkkosivupohjia startup-yrittäjille ja sivutoimisille yrittäjille. Brändi: ConceptMarket. Kieli: suomi.

## User Choices
- Brand: **ConceptMarket**
- Payment: No real payment – contact/buy modal only
- Newsletter: Stored in MongoDB
- 12+ idea cards
- No admin panel

## Architecture
- **Frontend**: React 19 + Tailwind + Sonner toasts + lucide-react icons. Single landing page with sections.
- **Backend**: FastAPI + MongoDB (motor). REST endpoints prefixed `/api`. Seed of 13 Finnish business ideas on startup.
- **Design tokens**: dark slate-950 background, neon green-400 primary, electric blue-500 secondary, Outfit/Manrope fonts.

## User Personas
- Sivutoiminen yrittäjä etsii nopeasti käynnistettävää konseptia (50 €).
- Vakavampi yrittäjä etsii skaalautuvaa SaaS/marketplace-mallia (100–250 €).

## Core Requirements
- Hero with headline + CTA → marketplace
- 3-step "How it works"
- Marketplace grid with filters (Kaikki / Helpot / Korkea potentiaali)
- Idea cards: category, difficulty, revenue potential, price, "Osta konsepti" → modal
- Pricing tiers section (Easy / High)
- Footer with newsletter form + contact + socials

## Implemented (2026-02)
- [x] Backend: /api/ideas (list+filter), /api/ideas/{id}, /api/newsletter, /api/contact
- [x] 13 seeded ideas across categories (Palvelut, SaaS, Verkkokauppa, Media, Koulutus, Marketplace, Sisältö)
- [x] Sticky glassmorphism navigation
- [x] Hero with stats strip + dual CTA
- [x] How it works (3 steps)
- [x] Marketplace grid with live filters
- [x] Idea cards with neon hover glow
- [x] Pricing tiers (Easy 50€ / High 100-250€)
- [x] Newsletter signup form (footer) with toast feedback
- [x] Buy/contact modal (esc/backdrop close, form submission)
- [x] Testing: 10/10 backend pytest, 12/12 frontend Playwright

## Backlog (P1)
- Stripe real-payment integration
- Idea detail page (deep link `/idea/:slug`)
- Featured/sale tags on cards
- Newsletter unsubscribe link
- Admin dashboard for ideas CRUD

## Backlog (P2)
- Reviews/testimonials section
- Blog/case studies
- Multilingual (EN)
- Rate limiting on public endpoints
- Unique MongoDB index on `newsletter.email`
