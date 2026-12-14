"""Short-lived, single-use OAuth state storage."""

from __future__ import annotations

import json

from src.core.config import settings
from src.core.redis import get_redis

STATE_KEY_PREFIX = "oauth:state:"


def _key(state: str) -> str:
    return f"{STATE_KEY_PREFIX}{state}"


async def save_oauth_state(state: str, data: dict) -> None:
    """Persist PKCE/nonce data for an in-flight Google login."""
    client = await get_redis()
    await client.set(
        _key(state),
        json.dumps(data),
        ex=settings.OAUTH_STATE_EXPIRE_MINUTES * 60,
    )


async def consume_oauth_state(state: str) -> dict | None:
    """Atomically read and delete an OAuth state entry."""
    client = await get_redis()
    raw = await client.getdel(_key(state))
    if not raw:
        return None

    try:
        data = json.loads(raw)
    except (TypeError, ValueError):
        return None

    return data if isinstance(data, dict) else None
