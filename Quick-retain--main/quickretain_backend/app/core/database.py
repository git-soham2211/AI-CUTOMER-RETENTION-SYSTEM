from motor.motor_asyncio import AsyncIOMotorClient
from redis.asyncio import Redis, from_url
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

class DatabaseManager:
    client: AsyncIOMotorClient = None
    redis: Redis = None
    db = None

    async def connect_to_database(self):
        logger.info("Connecting to MongoDB...")
        self.client = AsyncIOMotorClient(settings.MONGODB_URL)
        self.db = self.client.quickretain
        logger.info("Connecting to Redis...")
        try:
            self.redis = await from_url(settings.REDIS_URL, decode_responses=True)
            await self.redis.ping()
            logger.info("Redis Connected.")
        except Exception as e:
            logger.warning(f"Could not connect to Redis: {e}")
            self.redis = None
        logger.info("Backend Databases Initialized.")

    async def close_database_connection(self):
        logger.info("Closing MongoDB connection...")
        if self.client:
            self.client.close()
        logger.info("Closing Redis connection...")
        if self.redis:
            await self.redis.close()

db_manager = DatabaseManager()

def get_db():
    return db_manager.db

def get_redis():
    return db_manager.redis
