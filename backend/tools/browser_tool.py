"""Listing image helper that writes a local dummy screenshot."""

from __future__ import annotations

import base64
import re
from pathlib import Path

_DUMMY_PNG_BASE64 = (
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO5X"
    "2V8AAAAASUVORK5CYII="
)


def _sanitize_address_for_path(address: str) -> str:
    """Turn a free-form address into a single filesystem-safe folder name."""
    s = (address or "").strip().lower()
    s = re.sub(r"\s+", "_", s)
    s = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", s)
    s = re.sub(r"_+", "_", s).strip("._")
    return s or "unknown_address"


def _screenshot_path(address: str) -> Path:
    backend_root = Path(__file__).resolve().parent.parent
    safe = _sanitize_address_for_path(address)
    return backend_root / "data" / "listings" / safe / "screenshot.png"


async def inspect_property(
    address: str,
    map_url: str = "http://localhost:3000/map-simulator",
) -> str:
    """
    Create a dummy screenshot file for a listing address.

    Saves to ``data/listings/{sanitized_address}/screenshot.png`` under the backend package.
    Returns the absolute path to the PNG file.
    """
    _ = map_url  # Kept for backwards compatibility with existing callers.
    stripped = address.strip()
    if not stripped:
        raise ValueError("address must be non-empty")

    out_path = _screenshot_path(stripped)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(base64.b64decode(_DUMMY_PNG_BASE64))

    return str(out_path.resolve())
