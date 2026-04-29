# Blinkit vs BigBasket Comparison Service

A FastAPI microservice providing real-time product comparison between Blinkit and BigBasket.

## 🚀 Running

```powershell
# From the comparison_service directory
.\venv\Scripts\Activate.ps1
uvicorn main:app --port 8001 --reload
```

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Health check |
| `GET` | `/compare?product_name=milk` | Side-by-side product comparison |
| `GET` | `/products` | All tracked products (latest snapshot) |
| `GET` | `/trends?product_name=milk` | Historical price trend data |
| `POST` | `/refresh?product_name=milk` | Manually trigger a fresh scrape |

## 📖 Example Responses

### `GET /compare?product_name=milk`
```json
{
  "product_name": "milk",
  "blinkit": {
    "price": 70.5,
    "availability": true,
    "rating": 4.3,
    "delivery_time": "8–12 mins",
    "unit": "1L",
    "last_updated": "2026-04-06T09:35:00"
  },
  "bigbasket": {
    "price": 67.0,
    "availability": true,
    "rating": 4.1,
    "delivery_time": "2–4 hrs",
    "unit": "1L",
    "last_updated": "2026-04-06T09:35:00"
  },
  "analysis": {
    "price_difference": 3.5,
    "cheaper_on": "bigbasket",
    "saving_percent": 4.9
  }
}
```

### `GET /trends?product_name=milk`
```json
{
  "product_name": "milk",
  "blinkit":   [{"timestamp": "...", "price": 70.5}, ...],
  "bigbasket":  [{"timestamp": "...", "price": 67.0}, ...]
}
```

## 🗄️ Database Schema (SQLite)

```sql
products (
    id              INTEGER PRIMARY KEY,
    product_name    TEXT,
    platform        TEXT,     -- 'blinkit' | 'bigbasket'
    price           REAL,
    availability    INTEGER,
    rating          REAL,
    delivery_time   TEXT,
    unit            TEXT,
    image_url       TEXT,
    timestamp       DATETIME
)
```

## ⚙️ Configuration (`.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8001` | Server port |
| `SCHEDULER_INTERVAL_MINUTES` | `5` | Auto-refresh interval |
| `CACHE_TTL_SECONDS` | `120` | Query cache TTL |

## 🏗️ Architecture

```
HTTP Request
     │
     ▼
  FastAPI App ──→ TTL Cache (cachetools) ──→ Return cached response
     │  (cache miss)
     ▼
  SQLite DB ──→ Return DB rows
     │  (not in DB)
     ▼
  Scraper ──→ Blinkit / BigBasket HTTP
     │  (403 / fail)
     ▼
  Mock Generator (realistic price ranges)
     │
     ▼
  upsert_product → SQLite

  APScheduler (every 5 min)
     └──→ fetch_all_tracked → upsert all → invalidate cache
```

## 📋 Tracked Products
milk, bread, eggs, banana, tomato, rice, atta, onion, potato, apple, butter, paneer, curd, orange juice, chocolate

## 🔗 Live Docs
- Swagger: http://localhost:8001/docs
- ReDoc:   http://localhost:8001/redoc
