"""MongoDB `listings` collection — serialize documents for the API."""

from datetime import datetime
from typing import Any

from bson import ObjectId
from pymongo.collection import Collection

from db.connection import get_db

LISTINGS_COLLECTION = "listings"


def get_listings_collection() -> Collection:
    return get_db()[LISTINGS_COLLECTION]


def doc_to_property(doc: dict[str, Any]) -> dict[str, Any]:
    """Map a Mongo listing document to the shape expected by the frontend."""
    if not doc:
        return {}

    raw_id = doc.get("_id", doc.get("id"))
    if isinstance(raw_id, ObjectId):
        prop_id = str(raw_id)
    else:
        prop_id = str(raw_id) if raw_id is not None else ""

    out: dict[str, Any] = {}
    for key, val in doc.items():
        if key in ("_id", "id"):
            continue
        out[key] = val

    out["id"] = prop_id

    if "leaseFolder" not in out and "folder" in out:
        out["leaseFolder"] = out.get("folder")
    if "pet_friendly" in out and "petFriendly" not in out:
        out["petFriendly"] = bool(out.pop("pet_friendly"))
    elif "pet_friendly" in out:
        out.pop("pet_friendly", None)

    added = out.get("addedAt")
    if isinstance(added, datetime):
        out["addedAt"] = added.isoformat()

    out.setdefault("amenities", [])
    out.setdefault("screenshot", "")
    out.setdefault("status", "available")
    out.setdefault("source", "default")

    return out
