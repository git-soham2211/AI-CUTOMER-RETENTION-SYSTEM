"""
cache.py — Simple TTL-based in-memory cache using cachetools.
All route handlers call through this so repeated queries don't hit DB.
"""
import os, time
from functools import wraps
from cachetools import TTLCache

TTL = int(os.getenv("CACHE_TTL_SECONDS", 120))

# Shared global cache (thread-safe enough for async usage with GIL)
_cache: TTLCache = TTLCache(maxsize=256, ttl=TTL)


def cache_key(*args, **kwargs) -> str:
    return str(args) + str(sorted(kwargs.items()))


def cached(fn):
    """Async-compatible TTL cache decorator."""
    @wraps(fn)
    async def wrapper(*args, **kwargs):
        key = f"{fn.__name__}:{cache_key(*args, **kwargs)}"
        if key in _cache:
            return _cache[key]
        result = await fn(*args, **kwargs)
        _cache[key] = result
        return result
    return wrapper


def invalidate():
    """Clear the entire cache (called by scheduler after refresh)."""
    _cache.clear()
