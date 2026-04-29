import sqlite3
import aiosqlite
import os
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), "products.db")

# ── Schema ──────────────────────────────────────────────────────────
CREATE_TABLE = """
CREATE TABLE IF NOT EXISTS products (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    product_name    TEXT    NOT NULL,
    platform        TEXT    NOT NULL CHECK(platform IN ('blinkit','bigbasket')),
    price           REAL,
    availability    INTEGER DEFAULT 1,
    rating          REAL,
    delivery_time   TEXT,
    unit            TEXT,
    image_url       TEXT,
    timestamp       DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_name    ON products(product_name);
CREATE INDEX IF NOT EXISTS idx_ts      ON products(timestamp);
CREATE INDEX IF NOT EXISTS idx_platform ON products(platform);
"""

def init_db():
    """Synchronous init called at startup."""
    with sqlite3.connect(DB_PATH) as conn:
        conn.executescript(CREATE_TABLE)
        conn.commit()

async def upsert_product(data: dict):
    """Insert a new snapshot row (time-series: never overwrite)."""
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            """INSERT INTO products
               (product_name, platform, price, availability, rating, delivery_time, unit, image_url, timestamp)
               VALUES (:product_name, :platform, :price, :availability, :rating, :delivery_time, :unit, :image_url, :timestamp)""",
            {**data, "timestamp": datetime.utcnow().isoformat()}
        )
        await db.commit()

async def get_latest_for_product(product_name: str) -> list[dict]:
    """Return the most recent row per platform for a given product name (fuzzy)."""
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute(
            """SELECT * FROM (
                   SELECT *, ROW_NUMBER() OVER (
                       PARTITION BY platform ORDER BY timestamp DESC
                   ) rn
                   FROM products
                   WHERE lower(product_name) LIKE lower(:name)
               ) WHERE rn = 1""",
            {"name": f"%{product_name}%"}
        )
        rows = await cursor.fetchall()
        return [dict(r) for r in rows]

async def get_all_latest_products() -> list[dict]:
    """Most recent snapshot per product+platform combination."""
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute(
            """SELECT * FROM (
                   SELECT *, ROW_NUMBER() OVER (
                       PARTITION BY product_name, platform ORDER BY timestamp DESC
                   ) rn
                   FROM products
               ) WHERE rn = 1
               ORDER BY product_name"""
        )
        rows = await cursor.fetchall()
        return [dict(r) for r in rows]

async def get_price_trend(product_name: str, limit: int = 50) -> list[dict]:
    """Return all historical price snapshots for trend charting."""
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute(
            """SELECT product_name, platform, price, timestamp
               FROM products
               WHERE lower(product_name) LIKE lower(:name)
               ORDER BY timestamp DESC
               LIMIT :limit""",
            {"name": f"%{product_name}%", "limit": limit}
        )
        rows = await cursor.fetchall()
        return [dict(r) for r in rows]
