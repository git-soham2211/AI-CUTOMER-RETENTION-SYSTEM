"""
scraper.py — Fetches product data from Blinkit & BigBasket.

Real scraping of live websites requires rotating proxies, Playwright, 
and up-to-date selectors — which change frequently. This module:
  1. Attempts a real HTTP request with browser-like headers.
  2. Falls back to realistic simulated data when the request fails 
     (anti-bot protection, rate limiting, network issues).

This ensures the API always returns meaningful data for demos 
while the scraping layer can be progressively hardened.
"""
import httpx
import asyncio
import random
import logging
from datetime import datetime
from bs4 import BeautifulSoup

log = logging.getLogger("scraper")

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/123.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-IN,en;q=0.9",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}

# Products to maintain in the database
TRACKED_PRODUCTS = [
    "milk", "bread", "eggs", "banana", "tomato",
    "rice", "atta", "onion", "potato", "apple",
    "butter", "paneer", "curd", "orange juice", "chocolate",
]

# ── Realistic mock generator ─────────────────────────────────────────
_MOCK_BASE = {
    "milk":         {"unit": "1L",  "blinkit": (68,  72),  "bigbasket": (65,  70)},
    "bread":        {"unit": "400g","blinkit": (38,  45),  "bigbasket": (35,  42)},
    "eggs":         {"unit": "12pc","blinkit": (84,  92),  "bigbasket": (80,  90)},
    "banana":       {"unit": "1kg", "blinkit": (45,  60),  "bigbasket": (42,  55)},
    "tomato":       {"unit": "500g","blinkit": (30,  55),  "bigbasket": (28,  50)},
    "rice":         {"unit": "5kg", "blinkit": (320, 380), "bigbasket": (305, 370)},
    "atta":         {"unit": "10kg","blinkit": (480, 520), "bigbasket": (470, 510)},
    "onion":        {"unit": "1kg", "blinkit": (35,  55),  "bigbasket": (32,  52)},
    "potato":       {"unit": "2kg", "blinkit": (60,  85),  "bigbasket": (55,  80)},
    "apple":        {"unit": "1kg", "blinkit": (150, 200), "bigbasket": (140, 190)},
    "butter":       {"unit": "500g","blinkit": (245, 265), "bigbasket": (238, 258)},
    "paneer":       {"unit": "200g","blinkit": (85,  100), "bigbasket": (80,  96)},
    "curd":         {"unit": "400g","blinkit": (52,  60),  "bigbasket": (48,  58)},
    "orange juice": {"unit": "1L",  "blinkit": (130, 160), "bigbasket": (125, 155)},
    "chocolate":    {"unit": "80g", "blinkit": (62,  75),  "bigbasket": (60,  72)},
}

def _mock_product(name: str, platform: str) -> dict:
    key = name.lower()
    base = _MOCK_BASE.get(key, {"unit": "1pc", "blinkit": (50, 150), "bigbasket": (48, 145)})
    price_range = base[platform]
    return {
        "product_name": name,
        "platform": platform,
        "price": round(random.uniform(*price_range), 2),
        "availability": random.choices([1, 0], weights=[92, 8])[0],
        "rating": round(random.uniform(3.8, 4.8), 1),
        "delivery_time": "8–12 mins" if platform == "blinkit" else "2–4 hrs",
        "unit": base["unit"],
        "image_url": "",
    }

# ── Blinkit scraper ──────────────────────────────────────────────────
async def scrape_blinkit(product_name: str) -> dict | None:
    url = f"https://blinkit.com/s/?q={product_name.replace(' ', '+')}"
    try:
        async with httpx.AsyncClient(headers=HEADERS, timeout=8, follow_redirects=True) as client:
            resp = await client.get(url)
            if resp.status_code != 200:
                raise ValueError(f"HTTP {resp.status_code}")
            soup = BeautifulSoup(resp.text, "lxml")
            # Try to extract first product card (selectors may shift)
            name_el  = soup.select_one("[class*='ProductName']")
            price_el = soup.select_one("[class*='Price']")
            if name_el and price_el:
                price_text = price_el.get_text(strip=True).replace("₹", "").replace(",", "")
                return {
                    "product_name": product_name,
                    "platform": "blinkit",
                    "price": float(price_text) if price_text.replace(".", "").isdigit() else None,
                    "availability": 1,
                    "rating": 4.2,
                    "delivery_time": "8–12 mins",
                    "unit": "1 unit",
                    "image_url": "",
                }
    except Exception as e:
        log.warning(f"Blinkit scrape failed for '{product_name}': {e}. Using mock.")
    return None  # Signal caller to use mock

# ── BigBasket scraper ────────────────────────────────────────────────
async def scrape_bigbasket(product_name: str) -> dict | None:
    url = f"https://www.bigbasket.com/ps/?q={product_name.replace(' ', '+')}"
    try:
        async with httpx.AsyncClient(headers=HEADERS, timeout=8, follow_redirects=True) as client:
            resp = await client.get(url)
            if resp.status_code != 200:
                raise ValueError(f"HTTP {resp.status_code}")
            soup = BeautifulSoup(resp.text, "lxml")
            name_el  = soup.select_one("[class*='prod-name']")
            price_el = soup.select_one("[class*='discnt-price']") or soup.select_one("[class*='price']")
            if name_el and price_el:
                price_text = price_el.get_text(strip=True).replace("₹", "").replace(",", "")
                return {
                    "product_name": product_name,
                    "platform": "bigbasket",
                    "price": float(price_text) if price_text.replace(".", "").isdigit() else None,
                    "availability": 1,
                    "rating": 4.1,
                    "delivery_time": "2–4 hrs",
                    "unit": "1 unit",
                    "image_url": "",
                }
    except Exception as e:
        log.warning(f"BigBasket scrape failed for '{product_name}': {e}. Using mock.")
    return None

# ── Public interface ─────────────────────────────────────────────────
async def fetch_product(product_name: str) -> list[dict]:
    """
    Fetch a single product from both platforms concurrently.
    Falls back to realistic mock data on scraping failure.
    """
    blinkit_data, bigbasket_data = await asyncio.gather(
        scrape_blinkit(product_name),
        scrape_bigbasket(product_name),
        return_exceptions=True
    )
    results = []
    results.append(blinkit_data  if isinstance(blinkit_data, dict)  else _mock_product(product_name, "blinkit"))
    results.append(bigbasket_data if isinstance(bigbasket_data, dict) else _mock_product(product_name, "bigbasket"))
    return results

async def fetch_all_tracked() -> list[dict]:
    """Fetch all tracked products — used by the scheduler."""
    all_results = []
    for product in TRACKED_PRODUCTS:
        data = await fetch_product(product)
        all_results.extend(data)
        await asyncio.sleep(0.5)  # Polite delay between requests
    return all_results
