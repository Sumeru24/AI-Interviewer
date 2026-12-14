"""Database-backed authentication session operations."""

from __future__ import annotations

import secrets
from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from src.core.config import settings
from src.core.security import create_access_token, hash_token
from src.models.auth_session import AuthSession
from src.models.user import User


def utc_now() -> datetime:
    return datetime.now(UTC)


def ensure_aware(value: datetime) -> datetime:
    """Normalize timestamps returned as naive by some test databases."""
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value


def session_is_active(session: AuthSession) -> bool:
    now = utc_now()
    if session.revoked_at is not None:
        return False
    return ensure_aware(session.expires_at) > now


async def create_session(
    db: AsyncSession,
    user_id: int,
    *,
    refresh_expires_days: int | None = None,
) -> tuple[AuthSession, str]:
    """Create a new session and return it with its plaintext refresh token."""
    refresh_token = secrets.token_urlsafe(48)
    expires_days = refresh_expires_days or settings.REFRESH_TOKEN_EXPIRE_DAYS

    session = AuthSession(
        id=secrets.token_urlsafe(32),
        user_id=user_id,
        refresh_token_hash=hash_token(refresh_token),
        expires_at=utc_now() + timedelta(days=expires_days),
    )
    db.add(session)
    await db.flush()
    return session, refresh_token


def create_session_access_token(user: User, session: AuthSession) -> str:
    """Issue a short-lived JWT bound to the server-side session."""
    return create_access_token(
        data={
            "sub": str(user.id),
            "email": user.email,
            "sid": session.id,
        }
    )


async def get_session_by_id(
    db: AsyncSession, session_id: str
) -> AuthSession | None:
    result = await db.execute(
        select(AuthSession).where(AuthSession.id == session_id)
    )
    return result.scalar_one_or_none()


async def get_active_session_by_refresh_token(
    db: AsyncSession, refresh_token: str
) -> AuthSession | None:
    result = await db.execute(
        select(AuthSession)
        .options(selectinload(AuthSession.user))
        .where(AuthSession.refresh_token_hash == hash_token(refresh_token))
    )
    session = result.scalar_one_or_none()
    if not session or not session_is_active(session):
        return None
    return session


async def rotate_refresh_token(
    db: AsyncSession, session: AuthSession
) -> str:
    """Replace a session's refresh token and return the new plaintext token."""
    refresh_token = secrets.token_urlsafe(48)
    session.refresh_token_hash = hash_token(refresh_token)
    session.last_used_at = utc_now()
    await db.flush()
    return refresh_token


async def revoke_session(db: AsyncSession, session: AuthSession) -> None:
    if session.revoked_at is None:
        session.revoked_at = utc_now()
        await db.flush()


async def revoke_session_by_refresh_token(
    db: AsyncSession, refresh_token: str
) -> bool:
    result = await db.execute(
        select(AuthSession).where(
            AuthSession.refresh_token_hash == hash_token(refresh_token)
        )
    )
    session = result.scalar_one_or_none()
    if not session:
        return False
    await revoke_session(db, session)
    return True
