import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import db_manager
from app.api import auth, customers, ml, analytics, logistics

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    await db_manager.connect_to_database()
    yield
    # Shutdown actions
    await db_manager.close_database_connection()

app = FastAPI(title=settings.PROJECT_NAME, lifespan=lifespan)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Application Routers Inclusion
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(customers.router, prefix="/customers", tags=["Customers"])
app.include_router(ml.router, prefix="/ml", tags=["Machine Learning"])
app.include_router(analytics.router, prefix="/analytics", tags=["Analytics Dashboard"])
app.include_router(logistics.router, prefix="/logistics", tags=["Operations"])

@app.get("/")
async def root():
    return {"message": f"Welcome to {settings.PROJECT_NAME} API. Please go to /docs for Swagger UI documentation."}
