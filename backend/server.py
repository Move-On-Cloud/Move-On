from fastapi import FastAPI, APIRouter, HTTPException, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import asyncio
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone

import resend
from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout,
    CheckoutSessionRequest,
    CheckoutSessionResponse,
    CheckoutStatusResponse,
)


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

STRIPE_API_KEY = os.environ.get("STRIPE_API_KEY", "")
RESEND_API_KEY = os.environ.get("RESEND_API_KEY", "")
SENDER_EMAIL = os.environ.get("SENDER_EMAIL", "onboarding@resend.dev")
FRONTEND_URL = os.environ.get("FRONTEND_URL", "")

if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY

app = FastAPI(title="ConceptMarket API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# ---------- Models ----------
class Idea(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    slug: str
    category: str
    difficulty: str
    revenue_potential: str
    price: int
    tier: str
    short_description: str
    description: str
    features: List[str]
    accent: str
    download_url: str = ""
    preview: Dict[str, Any] = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class NewsletterSignup(BaseModel):
    email: EmailStr


class ContactRequest(BaseModel):
    name: str
    email: EmailStr
    message: Optional[str] = ""
    idea_id: Optional[str] = None
    idea_title: Optional[str] = None


class CheckoutRequest(BaseModel):
    idea_id: str
    origin_url: str
    customer_email: Optional[EmailStr] = None
    customer_name: Optional[str] = None


# ---------- Seed Data ----------
SEED_IDEAS: List[dict] = [
    {
        "title": "Drop-servicing -toimisto", "slug": "drop-servicing-toimisto",
        "category": "Palvelut", "difficulty": "Helppo",
        "revenue_potential": "1 000 – 5 000 €/kk", "price": 50, "tier": "easy",
        "short_description": "Välitä digipalveluja ja ulkoista toteutus.",
        "description": "Rakenna brändi, jonka kautta myyt videoeditointia, copywritingia tai graafista suunnittelua. Me toimitamme valmiin palvelukuvauksen, hintamallin ja konversio-optimoidun sivupohjan.",
        "features": ["Palvelukuvaukset valmiina", "Hinnoittelumalli", "Landing-pohja"],
        "accent": "green",
        "download_url": "https://www.africau.edu/images/default/sample.pdf",
        "preview": {
            "tagline": "Premium digipalvelut, ulkoistettuna.",
            "hero_image": "https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=1400&auto=format&fit=crop",
            "highlights": ["Booking-kalenteri", "Hinnoittelutaulukko", "Asiakaspalautteet-sektio"],
            "stack": ["Next.js", "Tailwind", "Calendly"],
        },
    },
    {
        "title": "Mikro-SaaS: Kuitti-skanneri", "slug": "mikro-saas-kuitti-skanneri",
        "category": "SaaS", "difficulty": "Vaativa",
        "revenue_potential": "5 000 – 25 000 €/kk", "price": 249, "tier": "high",
        "short_description": "Tekoälypohjainen kuittien lukija freelancereille.",
        "description": "Kohdistettu pieniin tilitoimistoihin ja yrittäjiin. Saat valmiin tekoälyn promptipohjat, käyttöliittymäpohjan ja onboarding-flown.",
        "features": ["AI-promptit valmiina", "Pricing-page valmis", "Dashboard-pohja"],
        "accent": "blue",
        "download_url": "https://www.africau.edu/images/default/sample.pdf",
        "preview": {
            "tagline": "Lopeta kuittien naputtelu. Aloita skannaaminen.",
            "hero_image": "https://images.unsplash.com/photo-1554224155-6726b3ff858f?q=80&w=1400&auto=format&fit=crop",
            "highlights": ["AI-skannaus dashboard", "OCR-tulosnäkymä", "Stripe-tilausmalli"],
            "stack": ["React", "FastAPI", "OpenAI Vision"],
        },
    },
    {
        "title": "Niche-verkkokauppa: Saunatuotteet", "slug": "niche-verkkokauppa-saunatuotteet",
        "category": "Verkkokauppa", "difficulty": "Keskitaso",
        "revenue_potential": "3 000 – 15 000 €/kk", "price": 199, "tier": "high",
        "short_description": "Premium-saunatarvikkeet kansainvälisille markkinoille.",
        "description": "Suomalainen sauna-perintö on globaali trendi. Saat tavarantoimittajalistan, brändäyspaketin ja Shopify-yhteensopivan sivupohjan.",
        "features": ["Toimittajalista", "Tuotekuvaukset", "Brändi-identiteetti"],
        "accent": "green",
        "download_url": "https://www.africau.edu/images/default/sample.pdf",
        "preview": {
            "tagline": "Finnish sauna heritage. Global market.",
            "hero_image": "https://images.unsplash.com/photo-1604881991720-f91add269bed?q=80&w=1400&auto=format&fit=crop",
            "highlights": ["Tuotegalleria", "Kansainvälinen toimitus", "Tarinakerronta brändistä"],
            "stack": ["Shopify", "Klaviyo", "Printify"],
        },
    },
    {
        "title": "AI-työkalu: LinkedIn-postaukset", "slug": "ai-tyokalu-linkedin",
        "category": "SaaS", "difficulty": "Vaativa",
        "revenue_potential": "4 000 – 20 000 €/kk", "price": 149, "tier": "high",
        "short_description": "Generoi viraalisti toimivia LinkedIn-postauksia.",
        "description": "Kohdistettu B2B-myyjille ja konsulteille. Sisältää AI-promptit, monetisaatiomallin ja kasvustrategian.",
        "features": ["Prompt-kirjasto", "Stripe-integraatio-ohje", "Funnel-pohja"],
        "accent": "blue",
        "download_url": "https://www.africau.edu/images/default/sample.pdf",
        "preview": {
            "tagline": "10x LinkedIn-postauksesi. Tekoälyn voimalla.",
            "hero_image": "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=1400&auto=format&fit=crop",
            "highlights": ["Postausgeneraattori", "Tone-valitsin", "Aikataulutus"],
            "stack": ["Next.js", "OpenAI", "Buffer API"],
        },
    },
    {
        "title": "Lokaali siivouspalvelu", "slug": "lokaali-siivouspalvelu",
        "category": "Palvelut", "difficulty": "Helppo",
        "revenue_potential": "2 000 – 8 000 €/kk", "price": 50, "tier": "easy",
        "short_description": "Asuntojen end-of-tenancy -siivoukset.",
        "description": "Kysyntä on jatkuvaa. Toimitamme markkinointimateriaalit, varauslomakkeen ja hinnoittelukalkulaattorin.",
        "features": ["Booking-lomake", "Hintakalkulaattori", "Some-mainospohjat"],
        "accent": "green",
        "download_url": "https://www.africau.edu/images/default/sample.pdf",
        "preview": {
            "tagline": "Muuttosiivous helposti varattuna.",
            "hero_image": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=1400&auto=format&fit=crop",
            "highlights": ["Booking-flow", "Hinta-kalkulaattori", "Asiakaspalautteet"],
            "stack": ["WordPress", "WooCommerce Bookings"],
        },
    },
    {
        "title": "Newsletter: Sijoittajan viikko", "slug": "newsletter-sijoittajan-viikko",
        "category": "Media", "difficulty": "Keskitaso",
        "revenue_potential": "1 500 – 10 000 €/kk", "price": 100, "tier": "high",
        "short_description": "Maksullinen uutiskirje yksityissijoittajille.",
        "description": "Valmis sisältökalenteri 12 viikoksi, monetisointimalli ja landing page tilauksille.",
        "features": ["Sisältökalenteri", "Beehiiv-pohja", "Pricing-stratgia"],
        "accent": "blue",
        "download_url": "https://www.africau.edu/images/default/sample.pdf",
        "preview": {
            "tagline": "Viikoittainen markkinakatsaus suomeksi.",
            "hero_image": "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=1400&auto=format&fit=crop",
            "highlights": ["Tilauslandingi", "Sisältö-arkisto", "Member-only -alue"],
            "stack": ["Beehiiv", "Stripe", "Ghost"],
        },
    },
    {
        "title": "Print-on-Demand: Suomi-aiheet", "slug": "print-on-demand-suomi",
        "category": "Verkkokauppa", "difficulty": "Helppo",
        "revenue_potential": "800 – 4 000 €/kk", "price": 50, "tier": "easy",
        "short_description": "T-paitoja ja julisteita Suomi-teemoilla.",
        "description": "Saat 30 valmista design-konseptia, Printful-integraatio-ohjeet ja markkinointistrategian.",
        "features": ["30 design-konseptia", "Printful-ohjeet", "Ads-mallit"],
        "accent": "green",
        "download_url": "https://www.africau.edu/images/default/sample.pdf",
        "preview": {
            "tagline": "Suomi-printit globaaleille markkinoille.",
            "hero_image": "https://images.unsplash.com/photo-1622445275576-721325763afe?q=80&w=1400&auto=format&fit=crop",
            "highlights": ["Tuotekatalogi", "POD-integraatio", "Some-funnel"],
            "stack": ["Shopify", "Printful"],
        },
    },
    {
        "title": "Verkkokurssi: Excel-mestariksi", "slug": "verkkokurssi-excel",
        "category": "Koulutus", "difficulty": "Keskitaso",
        "revenue_potential": "3 000 – 12 000 €/kk", "price": 149, "tier": "high",
        "short_description": "Premium-kurssi toimistotyöntekijöille.",
        "description": "Sisältää kurssirungon, myyntisivun ja sähköpostiautomaation. Kohdeyleisö validoitu.",
        "features": ["Kurssirunko 8h", "Myyntisivu", "Email-funnel"],
        "accent": "blue",
        "download_url": "https://www.africau.edu/images/default/sample.pdf",
        "preview": {
            "tagline": "Opi Excel kuin ammattilainen, 8 tunnissa.",
            "hero_image": "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=1400&auto=format&fit=crop",
            "highlights": ["Kurssirunko 12 moduulia", "Drip-email-flow", "Sertifikaatti"],
            "stack": ["Teachable", "ConvertKit"],
        },
    },
    {
        "title": "Lemmikkien dog-walking -alusta", "slug": "dog-walking-alusta",
        "category": "Marketplace", "difficulty": "Vaativa",
        "revenue_potential": "5 000 – 30 000 €/kk", "price": 249, "tier": "high",
        "short_description": "Yhdistä koiranulkoiluttajat ja omistajat.",
        "description": "Two-sided marketplace -pohja, joka skaalautuu kaupunkikohtaisesti. Sisältää matching-logiikan ja maksupohjan.",
        "features": ["Matching-logiikka", "Maksupohja", "Mobiilioptimointi"],
        "accent": "green",
        "download_url": "https://www.africau.edu/images/default/sample.pdf",
        "preview": {
            "tagline": "Luotettava ulkoiluttaja, vain klikin päässä.",
            "hero_image": "https://images.unsplash.com/photo-1450778869180-41d0601e046e?q=80&w=1400&auto=format&fit=crop",
            "highlights": ["Sijaintipohjainen haku", "Reviews & ratings", "Stripe Connect"],
            "stack": ["Next.js", "Postgres", "Stripe Connect"],
        },
    },
    {
        "title": "Affiliate-vertailusivusto: VPN", "slug": "affiliate-vpn-vertailu",
        "category": "Sisältö", "difficulty": "Keskitaso",
        "revenue_potential": "2 000 – 15 000 €/kk", "price": 100, "tier": "high",
        "short_description": "SEO-vetoinen vertailusivusto.",
        "description": "Saat avainsanatutkimuksen, 20 artikkelirunkoa ja affiliate-kumppanit listattuna.",
        "features": ["20 artikkelirunkoa", "Keyword-lista", "Affiliate-linkit"],
        "accent": "blue",
        "download_url": "https://www.africau.edu/images/default/sample.pdf",
        "preview": {
            "tagline": "Vertaa, valitse ja ansaitse komissiosta.",
            "hero_image": "https://images.unsplash.com/photo-1563013544-824ae1b704d3?q=80&w=1400&auto=format&fit=crop",
            "highlights": ["Vertailutaulukko", "Arvostelut", "SEO-optimoitu"],
            "stack": ["Astro", "MDX"],
        },
    },
    {
        "title": "Mobiilipesu-palvelu autoille", "slug": "mobiilipesu-autot",
        "category": "Palvelut", "difficulty": "Helppo",
        "revenue_potential": "2 500 – 9 000 €/kk", "price": 50, "tier": "easy",
        "short_description": "Tulemme paikalle ja pesemme auton.",
        "description": "Premium-konsepti yrityksille ja kotitalouksille. Toimitamme reittioptimoinnin ja varausjärjestelmän.",
        "features": ["Varausjärjestelmä", "Reittioptimointi", "Hinnoittelumalli"],
        "accent": "green",
        "download_url": "https://www.africau.edu/images/default/sample.pdf",
        "preview": {
            "tagline": "Puhdas auto, ilman vaivaa.",
            "hero_image": "https://images.unsplash.com/photo-1605164599901-db7f68c4b1ed?q=80&w=1400&auto=format&fit=crop",
            "highlights": ["Online-booking", "Mobiilioptimointi", "Yritystilit"],
            "stack": ["Webflow", "Stripe"],
        },
    },
    {
        "title": "AI-juristi: Sopimuspohjat", "slug": "ai-juristi-sopimukset",
        "category": "SaaS", "difficulty": "Vaativa",
        "revenue_potential": "6 000 – 35 000 €/kk", "price": 249, "tier": "high",
        "short_description": "Generoi suomenkielisiä sopimuksia AI:lla.",
        "description": "Kohdistettu pienyrityksille ja freelancereille. Sisältää oikeudelliset templatet ja AI-promptit.",
        "features": ["20 sopimuspohjaa", "AI-promptit", "Subscription-malli"],
        "accent": "blue",
        "download_url": "https://www.africau.edu/images/default/sample.pdf",
        "preview": {
            "tagline": "Sopimukset minuuteissa, ei viikoissa.",
            "hero_image": "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=1400&auto=format&fit=crop",
            "highlights": ["Sopimusgeneraattori", "Versionhallinta", "Sähköinen allekirjoitus"],
            "stack": ["Next.js", "OpenAI", "DocuSign"],
        },
    },
    {
        "title": "Podcast-tuotantostudio", "slug": "podcast-tuotantostudio",
        "category": "Palvelut", "difficulty": "Keskitaso",
        "revenue_potential": "3 000 – 14 000 €/kk", "price": 149, "tier": "high",
        "short_description": "Done-for-you podcast-tuotanto yrityksille.",
        "description": "Editointi, jakelu ja markkinointi yhtenä pakettina. Saat hinnoittelumallin ja myyntisivun.",
        "features": ["Palvelupaketit", "Myyntisivu", "Asiakaspolku"],
        "accent": "green",
        "download_url": "https://www.africau.edu/images/default/sample.pdf",
        "preview": {
            "tagline": "Yrityksesi podcast – tuotettu puolestasi.",
            "hero_image": "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&w=1400&auto=format&fit=crop",
            "highlights": ["Palvelutasot", "Casestudyt", "Booking-CTA"],
            "stack": ["Framer", "Cal.com"],
        },
    },
]


# ---------- Email helper ----------
async def send_email_async(to: str, subject: str, html: str) -> bool:
    if not RESEND_API_KEY:
        logger.warning(f"RESEND_API_KEY not configured. Skipping email to {to}. Subject: {subject}")
        return False
    try:
        params = {"from": SENDER_EMAIL, "to": [to], "subject": subject, "html": html}
        await asyncio.to_thread(resend.Emails.send, params)
        logger.info(f"Email sent to {to}: {subject}")
        return True
    except Exception as e:
        logger.error(f"Resend send failed for {to}: {e}")
        return False


def order_email_html(name: str, idea_title: str, price: int, download_url: str) -> str:
    return f"""
    <div style="font-family: -apple-system, Segoe UI, Arial, sans-serif; background:#020617; padding:40px 0; color:#F8FAFC;">
      <table style="max-width:600px;margin:0 auto;background:#0F172A;border-radius:16px;padding:32px;border:1px solid #1E293B;">
        <tr><td>
          <h1 style="font-size:24px;color:#4ADE80;margin:0 0 8px;">Kiitos ostoksesta, {name}!</h1>
          <p style="color:#94A3B8;font-size:14px;margin:0 0 24px;">Tilauksesi on vahvistettu ja konseptipaketti on valmiina ladattavaksi.</p>
          <div style="background:#020617;border:1px solid #1E293B;border-radius:12px;padding:20px;margin:16px 0;">
            <p style="margin:0;color:#64748B;font-size:12px;text-transform:uppercase;letter-spacing:2px;">Tilaus</p>
            <p style="margin:8px 0 0;font-size:20px;font-weight:700;">{idea_title}</p>
            <p style="margin:8px 0 0;color:#4ADE80;font-weight:700;">{price} €</p>
          </div>
          <a href="{download_url}" style="display:inline-block;background:#4ADE80;color:#020617;padding:14px 28px;border-radius:999px;text-decoration:none;font-weight:800;margin:16px 0;">Lataa konseptipaketti (PDF)</a>
          <p style="color:#94A3B8;font-size:13px;line-height:1.6;margin:24px 0 0;">Tarvitsetko apua? Vastaa tähän viestiin ja autamme sinua launchaamaan parissa tunnissa.</p>
          <p style="color:#64748B;font-size:12px;margin:32px 0 0;">© ConceptMarket • Helsinki, Suomi</p>
        </td></tr>
      </table>
    </div>
    """


# ---------- Routes: Ideas ----------
@api_router.get("/")
async def root():
    return {"message": "ConceptMarket API", "status": "ok"}


@api_router.get("/ideas", response_model=List[Idea])
async def list_ideas(tier: Optional[str] = None, category: Optional[str] = None):
    query: Dict[str, Any] = {}
    if tier:
        query["tier"] = tier
    if category:
        query["category"] = category
    docs = await db.ideas.find(query, {"_id": 0}).to_list(500)
    for d in docs:
        if isinstance(d.get("created_at"), str):
            d["created_at"] = datetime.fromisoformat(d["created_at"])
    return docs


@api_router.get("/ideas/slug/{slug}", response_model=Idea)
async def get_idea_by_slug(slug: str):
    doc = await db.ideas.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Idea not found")
    if isinstance(doc.get("created_at"), str):
        doc["created_at"] = datetime.fromisoformat(doc["created_at"])
    return doc


@api_router.get("/ideas/{idea_id}", response_model=Idea)
async def get_idea(idea_id: str):
    doc = await db.ideas.find_one({"id": idea_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Idea not found")
    if isinstance(doc.get("created_at"), str):
        doc["created_at"] = datetime.fromisoformat(doc["created_at"])
    return doc


# ---------- Routes: Newsletter & Contact ----------
@api_router.post("/newsletter")
async def newsletter_signup(payload: NewsletterSignup):
    existing = await db.newsletter.find_one({"email": payload.email})
    if existing:
        return {"ok": True, "message": "Tilaus on jo voimassa."}
    rec = {
        "id": str(uuid.uuid4()),
        "email": payload.email,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.newsletter.insert_one(rec)

    html = """
    <div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;background:#020617;padding:32px;color:#F8FAFC;">
      <div style="max-width:560px;margin:0 auto;background:#0F172A;border:1px solid #1E293B;border-radius:16px;padding:32px;">
        <h2 style="color:#4ADE80;margin:0 0 12px;">Tervetuloa ConceptMarketin uutiskirjeen tilaajaksi!</h2>
        <p style="color:#94A3B8;line-height:1.6;">Saat joka maanantai 3 uutta validoitua bisnesideaa suoraan inboxiisi. Tutkittua, suomeksi, ilmaiseksi.</p>
      </div>
    </div>
    """
    asyncio.create_task(send_email_async(payload.email, "Tervetuloa ConceptMarketiin", html))

    return {"ok": True, "message": "Kiitos tilauksesta!"}


@api_router.post("/contact")
async def contact_submit(payload: ContactRequest):
    rec = {
        "id": str(uuid.uuid4()),
        "name": payload.name,
        "email": payload.email,
        "message": payload.message or "",
        "idea_id": payload.idea_id,
        "idea_title": payload.idea_title,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.contact_requests.insert_one(rec)

    # Confirmation to user
    html = f"""
    <div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;background:#020617;padding:32px;color:#F8FAFC;">
      <div style="max-width:560px;margin:0 auto;background:#0F172A;border:1px solid #1E293B;border-radius:16px;padding:32px;">
        <h2 style="color:#4ADE80;margin:0 0 12px;">Kiitos viestistäsi, {payload.name}!</h2>
        <p style="color:#94A3B8;line-height:1.6;">Vastaamme viestiisi 24 tunnin sisällä. {('Aiheena: ' + payload.idea_title) if payload.idea_title else ''}</p>
      </div>
    </div>
    """
    asyncio.create_task(send_email_async(payload.email, "Viestisi on vastaanotettu", html))

    return {"ok": True, "message": "Viestisi on vastaanotettu!"}


# ---------- Routes: Stripe Checkout ----------
def get_stripe(http_request: Request) -> StripeCheckout:
    host_url = str(http_request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    return StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)


@api_router.post("/checkout/session")
async def create_checkout(payload: CheckoutRequest, http_request: Request):
    # SECURITY: amount is fetched from DB, never from frontend
    idea = await db.ideas.find_one({"id": payload.idea_id}, {"_id": 0})
    if not idea:
        raise HTTPException(404, "Idea not found")

    amount = float(idea["price"])
    currency = "eur"
    success_url = f"{payload.origin_url.rstrip('/')}/thank-you?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{payload.origin_url.rstrip('/')}/idea/{idea['slug']}"

    metadata = {
        "idea_id": idea["id"],
        "idea_slug": idea["slug"],
        "idea_title": idea["title"],
        "customer_email": payload.customer_email or "",
        "customer_name": payload.customer_name or "",
    }

    stripe_checkout = get_stripe(http_request)
    req = CheckoutSessionRequest(
        amount=amount, currency=currency,
        success_url=success_url, cancel_url=cancel_url,
        metadata=metadata,
    )
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(req)

    tx = {
        "id": str(uuid.uuid4()),
        "session_id": session.session_id,
        "idea_id": idea["id"],
        "idea_title": idea["title"],
        "amount": amount,
        "currency": currency,
        "customer_email": payload.customer_email or "",
        "customer_name": payload.customer_name or "",
        "payment_status": "initiated",
        "status": "open",
        "email_sent": False,
        "metadata": metadata,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.payment_transactions.insert_one(tx)

    return {"url": session.url, "session_id": session.session_id}


@api_router.get("/checkout/status/{session_id}")
async def checkout_status(session_id: str, http_request: Request):
    tx = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not tx:
        raise HTTPException(404, "Transaction not found")

    stripe_checkout = get_stripe(http_request)
    status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)

    new_payment_status = status.payment_status
    new_status = status.status

    if tx["payment_status"] != new_payment_status or tx.get("status") != new_status:
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {
                "payment_status": new_payment_status,
                "status": new_status,
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }},
        )

    # Idempotent email send on first 'paid'
    if new_payment_status == "paid" and not tx.get("email_sent"):
        # Re-fetch to avoid race
        latest = await db.payment_transactions.find_one_and_update(
            {"session_id": session_id, "email_sent": {"$ne": True}},
            {"$set": {"email_sent": True}},
            return_document=True,
        )
        if latest:
            idea = await db.ideas.find_one({"id": tx["idea_id"]}, {"_id": 0})
            recipient = tx.get("customer_email") or (status.metadata or {}).get("customer_email") or ""
            name = tx.get("customer_name") or (status.metadata or {}).get("customer_name") or "asiakas"
            if recipient and idea:
                html = order_email_html(name, idea["title"], int(idea["price"]), idea.get("download_url", ""))
                await send_email_async(recipient, f"Tilausvahvistus: {idea['title']}", html)

    return {
        "session_id": session_id,
        "payment_status": new_payment_status,
        "status": new_status,
        "amount": tx["amount"],
        "currency": tx["currency"],
        "idea_title": tx["idea_title"],
        "customer_email": tx.get("customer_email", ""),
    }


@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    signature = request.headers.get("Stripe-Signature", "")
    stripe_checkout = get_stripe(request)
    try:
        event = await stripe_checkout.handle_webhook(body, signature)
    except Exception as e:
        logger.error(f"Webhook handling failed: {e}")
        raise HTTPException(400, "Invalid webhook")

    session_id = event.session_id
    if event.payment_status == "paid" and session_id:
        tx = await db.payment_transactions.find_one_and_update(
            {"session_id": session_id, "email_sent": {"$ne": True}},
            {"$set": {
                "payment_status": "paid",
                "status": "complete",
                "email_sent": True,
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }},
            return_document=True,
        )
        if tx:
            idea = await db.ideas.find_one({"id": tx["idea_id"]}, {"_id": 0})
            recipient = tx.get("customer_email") or (event.metadata or {}).get("customer_email") or ""
            name = tx.get("customer_name") or (event.metadata or {}).get("customer_name") or "asiakas"
            if recipient and idea:
                html = order_email_html(name, idea["title"], int(idea["price"]), idea.get("download_url", ""))
                await send_email_async(recipient, f"Tilausvahvistus: {idea['title']}", html)

    return {"received": True}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def seed_ideas():
    # If existing docs are missing new fields, refresh seed
    count = await db.ideas.count_documents({})
    sample = await db.ideas.find_one({}, {"_id": 0})
    needs_reseed = (count == 0) or (sample is not None and "preview" not in sample)
    if needs_reseed:
        await db.ideas.delete_many({})
        docs = []
        for raw in SEED_IDEAS:
            idea = Idea(**raw)
            d = idea.model_dump()
            d["created_at"] = d["created_at"].isoformat()
            docs.append(d)
        if docs:
            await db.ideas.insert_many(docs)
            logger.info(f"Seeded {len(docs)} ideas")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
