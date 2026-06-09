"""Backend tests for ConceptMarket API"""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://launch-pad-252.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"


# ---------- Root ----------
def test_root():
    r = requests.get(f"{API}/")
    assert r.status_code == 200
    d = r.json()
    assert d.get("message") == "ConceptMarket API"
    assert d.get("status") == "ok"


# ---------- Ideas ----------
def test_list_ideas_seeded():
    r = requests.get(f"{API}/ideas")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) >= 13, f"Expected >=13 seeded ideas, got {len(data)}"
    # Validate schema of first item
    i = data[0]
    for key in ["id", "title", "slug", "category", "difficulty", "revenue_potential",
                "price", "tier", "short_description", "description", "features", "accent"]:
        assert key in i, f"missing {key}"
    assert isinstance(i["price"], int)
    assert i["tier"] in ("easy", "high")
    assert isinstance(i["features"], list)


def test_filter_tier_easy():
    r = requests.get(f"{API}/ideas", params={"tier": "easy"})
    assert r.status_code == 200
    data = r.json()
    assert len(data) > 0
    assert all(i["tier"] == "easy" for i in data)


def test_filter_tier_high():
    r = requests.get(f"{API}/ideas", params={"tier": "high"})
    assert r.status_code == 200
    data = r.json()
    assert len(data) > 0
    assert all(i["tier"] == "high" for i in data)


def test_get_idea_by_id():
    r = requests.get(f"{API}/ideas")
    first = r.json()[0]
    r2 = requests.get(f"{API}/ideas/{first['id']}")
    assert r2.status_code == 200
    assert r2.json()["id"] == first["id"]
    assert r2.json()["title"] == first["title"]


def test_get_idea_invalid_404():
    r = requests.get(f"{API}/ideas/{uuid.uuid4()}")
    assert r.status_code == 404


# ---------- Newsletter ----------
def test_newsletter_valid_and_idempotent():
    email = f"test_{uuid.uuid4().hex[:8]}@example.com"
    r1 = requests.post(f"{API}/newsletter", json={"email": email})
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1.get("ok") is True
    # duplicate
    r2 = requests.post(f"{API}/newsletter", json={"email": email})
    assert r2.status_code == 200
    d2 = r2.json()
    assert d2.get("ok") is True
    assert "jo" in (d2.get("message") or "").lower() or d2.get("message")


def test_newsletter_invalid_email():
    r = requests.post(f"{API}/newsletter", json={"email": "not-an-email"})
    assert r.status_code == 422


# ---------- Contact ----------
def test_contact_submit():
    ideas = requests.get(f"{API}/ideas").json()
    first = ideas[0]
    payload = {
        "name": "Test User",
        "email": f"test_{uuid.uuid4().hex[:8]}@example.com",
        "message": "Hello",
        "idea_id": first["id"],
        "idea_title": first["title"],
    }
    r = requests.post(f"{API}/contact", json=payload)
    assert r.status_code == 200
    assert r.json().get("ok") is True


def test_contact_invalid_email():
    r = requests.post(f"{API}/contact", json={"name": "X", "email": "bad", "message": ""})
    assert r.status_code == 422


# ---------- Ideas: new fields & slug endpoint ----------
def test_ideas_have_preview_and_download_url():
    r = requests.get(f"{API}/ideas")
    assert r.status_code == 200
    data = r.json()
    assert len(data) == 13, f"Expected exactly 13 ideas, got {len(data)}"
    for i in data:
        assert "download_url" in i
        assert "preview" in i
        assert isinstance(i["preview"], dict)
        for k in ("tagline", "hero_image", "highlights", "stack"):
            assert k in i["preview"], f"preview missing {k} for {i['slug']}"
        assert isinstance(i["preview"]["highlights"], list)
        assert isinstance(i["preview"]["stack"], list)


def test_get_idea_by_slug_valid():
    r = requests.get(f"{API}/ideas/slug/drop-servicing-toimisto")
    assert r.status_code == 200
    d = r.json()
    assert d["slug"] == "drop-servicing-toimisto"
    assert d["title"] == "Drop-servicing -toimisto"
    assert "preview" in d


def test_get_idea_by_slug_invalid():
    r = requests.get(f"{API}/ideas/slug/this-does-not-exist-xyz")
    assert r.status_code == 404


# ---------- Stripe Checkout ----------
def test_checkout_session_valid():
    ideas = requests.get(f"{API}/ideas").json()
    idea = ideas[0]
    payload = {
        "idea_id": idea["id"],
        "origin_url": BASE_URL,
        "customer_email": "TEST_buyer@example.com",
        "customer_name": "TEST Buyer",
    }
    r = requests.post(f"{API}/checkout/session", json=payload)
    assert r.status_code == 200, r.text
    d = r.json()
    assert "url" in d and d["url"].startswith("https://checkout.stripe.com"), d
    assert "session_id" in d and d["session_id"]

    # Verify status endpoint
    sid = d["session_id"]
    s = requests.get(f"{API}/checkout/status/{sid}")
    assert s.status_code == 200, s.text
    sd = s.json()
    assert sd["session_id"] == sid
    assert sd["payment_status"] in ("unpaid", "no_payment_required", "paid")
    assert sd["status"] in ("open", "complete", "expired")
    assert sd["currency"] == "eur"
    assert sd["amount"] == float(idea["price"])
    assert sd["idea_title"] == idea["title"]
    assert "customer_email" in sd


def test_checkout_session_invalid_idea():
    payload = {
        "idea_id": str(uuid.uuid4()),
        "origin_url": BASE_URL,
    }
    r = requests.post(f"{API}/checkout/session", json=payload)
    assert r.status_code == 404


def test_checkout_status_unknown_session():
    r = requests.get(f"{API}/checkout/status/cs_test_unknown_{uuid.uuid4().hex[:8]}")
    assert r.status_code == 404


# ---------- Stripe Webhook ----------
def test_stripe_webhook_invalid_signature():
    r = requests.post(
        f"{API}/webhook/stripe",
        data=b'{"type":"checkout.session.completed"}',
        headers={"Stripe-Signature": "t=0,v1=invalid", "Content-Type": "application/json"},
    )
    # Invalid signature should return 400 (per the route's handler)
    assert r.status_code == 400
