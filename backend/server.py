from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="ConceptMarket API")
api_router = APIRouter(prefix="/api")


# ---------- Models ----------
class Idea(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    slug: str
    category: str
    difficulty: str  # "Helppo", "Keskitaso", "Vaativa"
    revenue_potential: str
    price: int
    tier: str  # "easy" or "high"
    short_description: str
    description: str
    features: List[str]
    accent: str  # "green" | "blue"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class NewsletterSignup(BaseModel):
    email: EmailStr


class NewsletterRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ContactRequest(BaseModel):
    name: str
    email: EmailStr
    message: Optional[str] = ""
    idea_id: Optional[str] = None
    idea_title: Optional[str] = None


class ContactRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    message: str = ""
    idea_id: Optional[str] = None
    idea_title: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ---------- Seed Data ----------
SEED_IDEAS: List[dict] = [
    {
        "title": "Drop-servicing -toimisto",
        "slug": "drop-servicing-toimisto",
        "category": "Palvelut",
        "difficulty": "Helppo",
        "revenue_potential": "1 000 – 5 000 €/kk",
        "price": 50,
        "tier": "easy",
        "short_description": "Välitä digipalveluja ja ulkoista toteutus.",
        "description": "Rakenna brändi, jonka kautta myyt videoeditointia, copywritingia tai graafista suunnittelua. Me toimitamme valmiin palvelukuvauksen, hintamallin ja konversio-optimoidun sivupohjan.",
        "features": ["Palvelukuvaukset valmiina", "Hinnoittelumalli", "Landing-pohja"],
        "accent": "green",
    },
    {
        "title": "Mikro-SaaS: Kuitti-skanneri",
        "slug": "mikro-saas-kuitti-skanneri",
        "category": "SaaS",
        "difficulty": "Vaativa",
        "revenue_potential": "5 000 – 25 000 €/kk",
        "price": 249,
        "tier": "high",
        "short_description": "Tekoälypohjainen kuittien lukija freelancereille.",
        "description": "Kohdistettu pieniin tilitoimistoihin ja yrittäjiin. Saat valmiin tekoälyn promptipohjat, käyttöliittymäpohjan ja onboarding-flown.",
        "features": ["AI-promptit valmiina", "Pricing-page valmis", "Dashboard-pohja"],
        "accent": "blue",
    },
    {
        "title": "Niche-verkkokauppa: Saunatuotteet",
        "slug": "niche-verkkokauppa-saunatuotteet",
        "category": "Verkkokauppa",
        "difficulty": "Keskitaso",
        "revenue_potential": "3 000 – 15 000 €/kk",
        "price": 199,
        "tier": "high",
        "short_description": "Premium-saunatarvikkeet kansainvälisille markkinoille.",
        "description": "Suomalainen sauna-perintö on globaali trendi. Saat tavarantoimittajalistan, brändäyspaketin ja Shopify-yhteensopivan sivupohjan.",
        "features": ["Toimittajalista", "Tuotekuvaukset", "Brändi-identiteetti"],
        "accent": "green",
    },
    {
        "title": "AI-työkalu: LinkedIn-postaukset",
        "slug": "ai-tyokalu-linkedin",
        "category": "SaaS",
        "difficulty": "Vaativa",
        "revenue_potential": "4 000 – 20 000 €/kk",
        "price": 149,
        "tier": "high",
        "short_description": "Generoi viraalisti toimivia LinkedIn-postauksia.",
        "description": "Kohdistettu B2B-myyjille ja konsulteille. Sisältää AI-promptit, monetisaatiomallin ja kasvustrategian.",
        "features": ["Prompt-kirjasto", "Stripe-integraatio-ohje", "Funnel-pohja"],
        "accent": "blue",
    },
    {
        "title": "Lokaali siivouspalvelu",
        "slug": "lokaali-siivouspalvelu",
        "category": "Palvelut",
        "difficulty": "Helppo",
        "revenue_potential": "2 000 – 8 000 €/kk",
        "price": 50,
        "tier": "easy",
        "short_description": "Asuntojen end-of-tenancy -siivoukset.",
        "description": "Kysyntä on jatkuvaa. Toimitamme markkinointimateriaalit, varauslomakkeen ja hinnoittelukalkulaattorin.",
        "features": ["Booking-lomake", "Hintakalkulaattori", "Some-mainospohjat"],
        "accent": "green",
    },
    {
        "title": "Newsletter: Sijoittajan viikko",
        "slug": "newsletter-sijoittajan-viikko",
        "category": "Media",
        "difficulty": "Keskitaso",
        "revenue_potential": "1 500 – 10 000 €/kk",
        "price": 100,
        "tier": "high",
        "short_description": "Maksullinen uutiskirje yksityissijoittajille.",
        "description": "Valmis sisältökalenteri 12 viikoksi, monetisointimalli ja landing page tilauksille.",
        "features": ["Sisältökalenteri", "Beehiiv-pohja", "Pricing-stratgia"],
        "accent": "blue",
    },
    {
        "title": "Print-on-Demand: Suomi-aiheet",
        "slug": "print-on-demand-suomi",
        "category": "Verkkokauppa",
        "difficulty": "Helppo",
        "revenue_potential": "800 – 4 000 €/kk",
        "price": 50,
        "tier": "easy",
        "short_description": "T-paitoja ja julisteita Suomi-teemoilla.",
        "description": "Saat 30 valmista design-konseptia, Printful-integraatio-ohjeet ja markkinointistrategian.",
        "features": ["30 design-konseptia", "Printful-ohjeet", "Ads-mallit"],
        "accent": "green",
    },
    {
        "title": "Verkkokurssi: Excel-mestariksi",
        "slug": "verkkokurssi-excel",
        "category": "Koulutus",
        "difficulty": "Keskitaso",
        "revenue_potential": "3 000 – 12 000 €/kk",
        "price": 149,
        "tier": "high",
        "short_description": "Premium-kurssi toimistotyöntekijöille.",
        "description": "Sisältää kurssirungon, myyntisivun ja sähköpostiautomaation. Kohdeyleisö validoitu.",
        "features": ["Kurssirunko 8h", "Myyntisivu", "Email-funnel"],
        "accent": "blue",
    },
    {
        "title": "Lemmikkien dog-walking -alusta",
        "slug": "dog-walking-alusta",
        "category": "Marketplace",
        "difficulty": "Vaativa",
        "revenue_potential": "5 000 – 30 000 €/kk",
        "price": 249,
        "tier": "high",
        "short_description": "Yhdistä koiranulkoiluttajat ja omistajat.",
        "description": "Two-sided marketplace -pohja, joka skaalautuu kaupunkikohtaisesti. Sisältää matching-logiikan ja maksupohjan.",
        "features": ["Matching-logiikka", "Maksupohja", "Mobiilioptimointi"],
        "accent": "green",
    },
    {
        "title": "Affiliate-vertailusivusto: VPN",
        "slug": "affiliate-vpn-vertailu",
        "category": "Sisältö",
        "difficulty": "Keskitaso",
        "revenue_potential": "2 000 – 15 000 €/kk",
        "price": 100,
        "tier": "high",
        "short_description": "SEO-vetoinen vertailusivusto.",
        "description": "Saat avainsanatutkimuksen, 20 artikkelirunkoa ja affiliate-kumppanit listattuna.",
        "features": ["20 artikkelirunkoa", "Keyword-lista", "Affiliate-linkit"],
        "accent": "blue",
    },
    {
        "title": "Mobiilipesu-palvelu autoille",
        "slug": "mobiilipesu-autot",
        "category": "Palvelut",
        "difficulty": "Helppo",
        "revenue_potential": "2 500 – 9 000 €/kk",
        "price": 50,
        "tier": "easy",
        "short_description": "Tulemme paikalle ja pesemme auton.",
        "description": "Premium-konsepti yrityksille ja kotitalouksille. Toimitamme reittioptimoinnin ja varausjärjestelmän.",
        "features": ["Varausjärjestelmä", "Reittioptimointi", "Hinnoittelumalli"],
        "accent": "green",
    },
    {
        "title": "AI-juristi: Sopimuspohjat",
        "slug": "ai-juristi-sopimukset",
        "category": "SaaS",
        "difficulty": "Vaativa",
        "revenue_potential": "6 000 – 35 000 €/kk",
        "price": 249,
        "tier": "high",
        "short_description": "Generoi suomenkielisiä sopimuksia AI:lla.",
        "description": "Kohdistettu pienyrityksille ja freelancereille. Sisältää oikeudelliset templatet ja AI-promptit.",
        "features": ["20 sopimuspohjaa", "AI-promptit", "Subscription-malli"],
        "accent": "blue",
    },
    {
        "title": "Podcast-tuotantostudio",
        "slug": "podcast-tuotantostudio",
        "category": "Palvelut",
        "difficulty": "Keskitaso",
        "revenue_potential": "3 000 – 14 000 €/kk",
        "price": 149,
        "tier": "high",
        "short_description": "Done-for-you podcast-tuotanto yrityksille.",
        "description": "Editointi, jakelu ja markkinointi yhtenä pakettina. Saat hinnoittelumallin ja myyntisivun.",
        "features": ["Palvelupaketit", "Myyntisivu", "Asiakaspolku"],
        "accent": "green",
    },
]


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"message": "ConceptMarket API", "status": "ok"}


@api_router.get("/ideas", response_model=List[Idea])
async def list_ideas(tier: Optional[str] = None, category: Optional[str] = None):
    query = {}
    if tier:
        query["tier"] = tier
    if category:
        query["category"] = category
    docs = await db.ideas.find(query, {"_id": 0}).to_list(500)
    for d in docs:
        if isinstance(d.get("created_at"), str):
            d["created_at"] = datetime.fromisoformat(d["created_at"])
    return docs


@api_router.get("/ideas/{idea_id}", response_model=Idea)
async def get_idea(idea_id: str):
    doc = await db.ideas.find_one({"id": idea_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Idea not found")
    if isinstance(doc.get("created_at"), str):
        doc["created_at"] = datetime.fromisoformat(doc["created_at"])
    return doc


@api_router.post("/newsletter")
async def newsletter_signup(payload: NewsletterSignup):
    existing = await db.newsletter.find_one({"email": payload.email})
    if existing:
        return {"ok": True, "message": "Tilaus on jo voimassa."}
    record = NewsletterRecord(email=payload.email)
    doc = record.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.newsletter.insert_one(doc)
    return {"ok": True, "message": "Kiitos tilauksesta!"}


@api_router.post("/contact")
async def contact_submit(payload: ContactRequest):
    record = ContactRecord(**payload.model_dump())
    doc = record.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.contact_requests.insert_one(doc)
    return {"ok": True, "message": "Viestisi on vastaanotettu!"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def seed_ideas():
    """Insert seed ideas if collection is empty."""
    count = await db.ideas.count_documents({})
    if count == 0:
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
