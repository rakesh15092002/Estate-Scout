"""
Document shapes (reference). Persist as dicts in MongoDB collections:
- listings: property cards + paths to screenshot / lease draft
- user_profile: preferences (e.g. pet friendly)
"""

# Example listing document keys used by the frontend / CRM node:
LISTING_KEYS = (
    "title",
    "address",
    "price",
    "description",
    "bedrooms",
    "bathrooms",
    "sqft",
    "amenities",
    "screenshot",
    "folder",
    "addedAt",
)
