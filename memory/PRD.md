# ConceptMarket – PRD

## Original Problem Statement
SaaS-tyylinen sivusto, joka myy valmiita bisnesideoita + verkkosivupohjia (suomeksi). Iteraatio 2: siirto demosta täysin toimivaan live-tilaan (Stripe + Resend + yksittäiset ideasivut).

## User Choices
- Brand: **ConceptMarket**
- Payments: **Stripe** (Emergent test key `sk_test_emergent`)
- Email: **Resend** (avaimen lisäys käyttäjältä myöhemmin; siihen asti graceful skip)
- Sender: `onboarding@resend.dev` (placeholder)
- Product delivery: **PDF download link** (in confirmation email)
- 12+ ideas, no admin panel

## Architecture
- **Frontend**: React 19 + Tailwind + react-router-dom + sonner. Sivut: `/`, `/idea/:slug`, `/thank-you`.
- **Backend**: FastAPI + MongoDB (motor). Resend via `asyncio.to_thread`. Stripe via `emergentintegrations.payments.stripe`.
- **Collections**: `ideas`, `newsletter`, `contact_requests`, `payment_transactions`.

## Implemented (2026-02)
### Iteration 1
- [x] Hero, How it works, Marketplace (13 ideas), Pricing, Footer + newsletter
- [x] Buy/contact modal, sticky glassmorphism nav

### Iteration 2 (Live mode)
- [x] **Stripe Checkout**: `/api/checkout/session` (server-defined amount), `/api/checkout/status/{id}` (polling), `/api/webhook/stripe` (signature verified)
- [x] `payment_transactions` collection with idempotent `email_sent` flag (no double-send)
- [x] **Resend** email helper: order confirmation (+ PDF link), newsletter welcome, contact ack
- [x] **Individual Idea pages** `/idea/:slug` with sticky buy card + browser-chrome mockup preview (hero image, tagline, sections, tech stack)
- [x] **Thank-you page** `/thank-you?session_id=...` with polling (12 attempts × 2.5s), success/expired/error states
- [x] Cards now navigate to detail page ("Katso lisää"); detail page has "Osta heti" → CheckoutModal → Stripe redirect
- [x] Newsletter & contact forms send real Resend emails when key configured
- [x] 17/17 backend pytest + Playwright frontend tests pass; Stripe redirect verified to live `checkout.stripe.com`

## Backlog
- Add `RESEND_API_KEY` and verify production domain `conceptmarket.fi`
- Webhook URL: use explicit `WEBHOOK_BASE_URL` env var for Stripe deliverability
- Unique MongoDB index on `payment_transactions.session_id`
- Rate-limiting on public endpoints
- Migrate to FastAPI lifespan handlers (deprecation)
- Admin dashboard (orders, newsletter list)
- Order history / receipt download page for customers
