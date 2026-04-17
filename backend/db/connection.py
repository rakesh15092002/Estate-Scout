"""MongoClient singleton — use after wiring CRM node."""

from typing import Any

from pymongo import MongoClient
from pymongo.errors import PyMongoError

from config import settings

_client: MongoClient | None = None


def get_client() -> MongoClient:
    global _client
    if _client is None:
        _client = MongoClient(settings.mongo_uri)
    return _client


def get_db():
    return get_client()[settings.mongo_db]


def check_mongo_connection(timeout_ms: int = 10_000) -> dict[str, Any]:
    """
    Ping Atlas/local MongoDB without using the singleton (safe for health checks).
    Returns {"ok": True, "database": ...} or {"ok": False, "error": "...", "detail": "..."}.
    """
    try:
        client = MongoClient(settings.mongo_uri, serverSelectionTimeoutMS=timeout_ms)
        client.admin.command("ping")
        db_name = settings.mongo_db
        db = client[db_name]
        db.list_collection_names()
        client.close()
        return {"ok": True, "database": db_name}
    except PyMongoError as e:
        return {"ok": False, "error": type(e).__name__, "detail": str(e)[:400]}
    except Exception as e:
        return {"ok": False, "error": type(e).__name__, "detail": str(e)[:400]}
