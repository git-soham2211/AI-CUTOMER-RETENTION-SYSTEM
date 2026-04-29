"""
main.py — FastAPI application for Blinkit vs BigBasket product comparison.

Endpoints:
  GET /compare?product_name=<name>  → side-by-side JSON comparison
  GET /products                     → all products (latest snapshot each)
  GET /trends?product_name=<name>   → historical price trend data
  POST /refresh?product_name=<name> → manually trigger a scrape

Run:
  uvicorn main:app --reload --port 8001
"""
import logging
import os
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

load_dotenv()
logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")

from database import init_db, get_latest_for_product, get_all_latest_products, get_price_trend, upsert_product
from scraper import fetch_product, fetch_all_tracked
from scheduler import start_scheduler
from cache import cached, invalidate


# ── Startup / Shutdown ───────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Init DB schema
    init_db()
    logging.info("Database initialised.")

    # Seed DB on first run if empty
    products = await get_all_latest_products()
    if not products:
        logging.info("Seeding database with initial product snapshots…")
        data = await fetch_all_tracked()
        for p in data:
            await upsert_product(p)
        logging.info(f"Seeded {len(data)} product rows.")

    start_scheduler()
    yield
    logging.info("Shutting down comparison service.")


# ── App ─────────────────────────────────────────────────────────────
app = FastAPI(
    title="Blinkit vs BigBasket Comparison API",
    description="Real-time product price & availability comparison across two quick-commerce platforms.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Helper ───────────────────────────────────────────────────────────
def _build_comparison(rows: list[dict]):
    """Structure raw DB rows into a clean side-by-side comparison dict."""
    platforms = {r["platform"]: r for r in rows}
    blinkit  = platforms.get("blinkit")
    bigbasket = platforms.get("bigbasket")

    if not (blinkit or bigbasket):
        return None

    def platform_block(r):
        if not r:
            return {"available": False}
        return {
            "price":         r.get("price"),
            "availability":  bool(r.get("availability", 1)),
            "rating":        r.get("rating"),
            "delivery_time": r.get("delivery_time"),
            "unit":          r.get("unit"),
            "last_updated":  r.get("timestamp"),
        }

    product_name = (blinkit or bigbasket)["product_name"]

    comparison = {
        "product_name": product_name,
        "blinkit":      platform_block(blinkit),
        "bigbasket":    platform_block(bigbasket),
        "analysis": {},
    }

    # Price analysis
    if blinkit and bigbasket and blinkit.get("price") and bigbasket.get("price"):
        bl_p, bb_p = blinkit["price"], bigbasket["price"]
        diff = round(abs(bl_p - bb_p), 2)
        cheaper = "blinkit" if bl_p < bb_p else "bigbasket"
        comparison["analysis"] = {
            "price_difference": diff,
            "cheaper_on":       cheaper,
            "blinkit_price":    bl_p,
            "bigbasket_price":  bb_p,
            "saving_percent":   round(diff / max(bl_p, bb_p) * 100, 1),
        }

    return comparison


# ── Routes ───────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
async def root():
    return {"service": "Blinkit vs BigBasket Comparison API", "status": "running", "version": "1.0.0"}


@app.get("/compare", tags=["Comparison"])
@cached
async def compare(product_name: str = Query(..., description="Product name to compare, e.g. 'milk'")):
    """
    Returns a side-by-side JSON comparison of a product across Blinkit and BigBasket.
    Results are cached for CACHE_TTL_SECONDS seconds.
    """
    rows = await get_latest_for_product(product_name)
    if not rows:
        # Live fetch if not yet in DB
        data = await fetch_product(product_name)
        for p in data:
            await upsert_product(p)
        rows = await get_latest_for_product(product_name)

    result = _build_comparison(rows)
    if not result:
        raise HTTPException(status_code=404, detail=f"Product '{product_name}' not found.")

    return JSONResponse(result)


@app.get("/products", tags=["Products"])
@cached
async def list_products():
    """
    Returns a list of all tracked products with their latest data from both platforms.
    """
    rows = await get_all_latest_products()
    # Group by product_name
    grouped: dict[str, dict] = {}
    for r in rows:
        name = r["product_name"]
        if name not in grouped:
            grouped[name] = {"product_name": name, "platforms": {}}
        grouped[name]["platforms"][r["platform"]] = {
            "price":        r.get("price"),
            "availability": bool(r.get("availability", 1)),
            "rating":       r.get("rating"),
            "delivery_time":r.get("delivery_time"),
            "unit":         r.get("unit"),
            "last_updated": r.get("timestamp"),
        }
    return list(grouped.values())


@app.get("/trends", tags=["Analytics"])
@cached
async def price_trends(
    product_name: str = Query(..., description="Product name"),
    limit: int = Query(50, ge=5, le=200)
):
    """
    Returns historical price snapshots for a product across both platforms.
    Use this to build a price trend chart.
    """
    rows = await get_price_trend(product_name, limit)
    if not rows:
        raise HTTPException(status_code=404, detail=f"No trend data for '{product_name}'.")

    # Separate by platform for charting
    from collections import defaultdict
    trend: dict[str, list] = defaultdict(list)
    for r in reversed(rows):  # chronological order
        trend[r["platform"]].append({
            "timestamp": r["timestamp"],
            "price":     r["price"],
        })

    return {
        "product_name": product_name,
        "blinkit":      trend.get("blinkit", []),
        "bigbasket":    trend.get("bigbasket", []),
    }


@app.post("/refresh", tags=["Admin"])
async def refresh_product(product_name: Optional[str] = Query(None, description="Leave blank to refresh all")):
    """
    Manually trigger a live scrape and database refresh.
    Clears the cache after refresh.
    """
    if product_name:
        data = await fetch_product(product_name)
        for p in data:
            await upsert_product(p)
        invalidate()
        return {"status": "refreshed", "product": product_name, "rows_inserted": len(data)}
    else:
        data = await fetch_all_tracked()
        for p in data:
            await upsert_product(p)
        invalidate()
        return {"status": "refreshed", "message": "All tracked products refreshed.", "rows_inserted": len(data)}
