"""Shared dependencies for API endpoints."""

from typing import Annotated

from fastapi import Depends, HTTPException, Request, Security, status
from fastapi.security import (
    APIKeyCookie,
    HTTPAuthorizationCredentials,
    HTTPBearer,
)
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.cookies import ACCESS_COOKIE_NAME
from src.core.database import get_db
from src.core.security import ACCESS_TOKEN_TYPE, decode_access_token
from src.models.user import User
from src.services.auth.sessions import get_session_by_id, session_is_active

bearer_scheme = HTTPBearer(auto_error=False)
cookie_scheme = APIKeyCookie(name=ACCESS_COOKIE_NAME, auto_error=False)


def unauthorized(detail: str = "Not authenticated") -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


async def get_current_user(
    request: Request,
    cookie_token: Annotated[
        str | None, Security(cookie_scheme)
    ] = None,
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Security(bearer_scheme)
    ] = None,
    db: AsyncSession = Depends(get_db),
) -> User:
    """Resolve the current user from an HttpOnly cookie or legacy Bearer token."""
    token = cookie_token or (
        credentials.credentials if credentials is not None else None
    )
    if not token:
        raise unauthorized()

    payload = decode_access_token(token)
    if not payload:
        raise unauthorized("Invalid or expired token")

    token_type = payload.get("type")
    if token_type not in (None, ACCESS_TOKEN_TYPE):
        raise unauthorized("Invalid token type")

    try:
        user_id = int(payload.get("sub"))
    except (TypeError, ValueError):
        raise unauthorized("Invalid token subject")

    session_id = payload.get("sid")
    if session_id:
        session = await get_session_by_id(db, str(session_id))
        if not session or session.user_id != user_id or not session_is_active(session):
            raise unauthorized("Session expired or revoked")

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user:
        raise unauthorized()

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive",
        )

    return user
