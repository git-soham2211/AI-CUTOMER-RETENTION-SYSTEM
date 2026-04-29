"""
scheduler.py — Runs a background job every N minutes to refresh
all tracked products in the database and bust the query cache.
"""
import logging
import asyncio
import os
from apscheduler.schedulers.asyncio import AsyncIOScheduler

from scraper import fetch_all_tracked
from database import upsert_product
from cache import invalidate

log = logging.getLogger("scheduler")

INTERVAL = int(os.getenv("SCHEDULER_INTERVAL_MINUTES", 5))

scheduler = AsyncIOScheduler()


async def refresh_all():
    log.info("Scheduler: Starting data refresh for all tracked products…")
    try:
        products = await fetch_all_tracked()
        for p in products:
            await upsert_product(p)
        invalidate()
        log.info(f"Scheduler: Refreshed {len(products)} product snapshots. Cache cleared.")
    except Exception as e:
        log.exception(f"Scheduler refresh failed: {e}")


def start_scheduler():
    scheduler.add_job(
        lambda: asyncio.ensure_future(refresh_all()),
        trigger="interval",
        minutes=INTERVAL,
        id="refresh_all_products",
        replace_existing=True,
    )
    scheduler.start()
    log.info(f"Scheduler started — refreshing data every {INTERVAL} minute(s).")
