"""Authentication endpoints."""

from __future__ import annotations

import logging
import secrets
from urllib.parse import quote, urlparse

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.responses import RedirectResponse
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool

from src.api.v1.dependencies import get_current_user as get_current_user_dep
from src.core.config import settings
from src.core.cookies import (
    ACCESS_COOKIE_NAME,
    OAUTH_STATE_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    clear_auth_cookies,
    clear_oauth_state_cookie,
    set_auth_cookies,
    set_no_store,
    set_oauth_state_cookie,
)
from src.core.database import get_db
from src.core.security import (
    decode_access_token,
    get_password_hash,
    verify_password,
)
from src.models.user import User
from src.schemas.user import Token, UserCreate, UserLogin, UserResponse
from src.services.auth.google import (
    GoogleAuthError,
    build_authorization_url,
    exchange_code_for_tokens,
    generate_pkce_pair,
    get_or_create_google_user,
    verify_google_id_token,
)
from src.services.auth.oauth_state import consume_oauth_state, save_oauth_state
from src.services.auth.sessions import (
    create_session,
    create_session_access_token,
    get_active_session_by_refresh_token,
    get_session_by_id,
    revoke_session,
    revoke_session_by_refresh_token,
    rotate_refresh_token,
    session_is_active,
    utc_now,
)

router = APIRouter()
logger = logging.getLogger(__name__)


def normalize_email(email: str) -> str:
    return email.strip().lower()


def user_response(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        avatar_url=user.avatar_url,
        auth_provider=user.auth_provider,
        is_active=user.is_active,
        is_verified=user.is_verified,
        created_at=user.created_at.isoformat(),
        last_login_at=(
            user.last_login_at.isoformat() if user.last_login_at else None
        ),
    )


def safe_next_path(value: str | None) -> str:
    """Only allow same-origin relative paths after sign-in."""
    if not value:
        return "/dashboard"
    if not value.startswith("/") or value.startswith("//") or "\\" in value:
        return "/dashboard"
    parsed = urlparse(value)
    if parsed.scheme or parsed.netloc:
        return "/dashboard"
    return value


def frontend_error_redirect(code: str) -> RedirectResponse:
    response = RedirectResponse(
        url=f"{settings.FRONTEND_URL}/login?error={quote(code)}",
        status_code=status.HTTP_303_SEE_OTHER,
    )
    clear_oauth_state_cookie(response)
    set_no_store(response)
    return response


async def issue_login_session(
    db: AsyncSession,
    user: User,
    response: Response,
) -> tuple[str, str]:
    """Create a session, issue cookies, and return access/refresh tokens."""
    session, refresh_token = await create_session(db, user.id)
    access_token = create_session_access_token(user, session)
    await db.commit()
    await db.refresh(user)

    set_auth_cookies(response, access_token, refresh_token)
    set_no_store(response)
    return access_token, refresh_token


@router.post(
    "/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED
)
async def register(
    user_data: UserCreate,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """Register a password user and start an authenticated session."""
    email = normalize_email(user_data.email)

    result = await db.execute(
        select(User).where(func.lower(User.email) == email)
    )
    existing_user = result.scalars().first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    new_user = User(
        email=email,
        hashed_password=get_password_hash(user_data.password),
        full_name=user_data.full_name,
        auth_provider="local",
        is_active=True,
        is_verified=False,  # Email verification can be added later.
        last_login_at=utc_now(),
    )

    db.add(new_user)
    try:
        await db.flush()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    await issue_login_session(db, new_user, response)
    return user_response(new_user)


@router.post("/login", response_model=Token)
async def login(
    credentials: UserLogin,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """Authenticate a password user and set HttpOnly session cookies."""
    email = normalize_email(credentials.email)
    result = await db.execute(
        select(User).where(func.lower(User.email) == email)
    )
    user = result.scalars().first()

    if (
        not user
        or not user.hashed_password
        or not verify_password(credentials.password, user.hashed_password)
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive",
        )

    user.last_login_at = utc_now()
    access_token, _ = await issue_login_session(db, user, response)

    return Token(
        access_token=access_token,
        token_type="bearer",
        user=user_response(user),
    )


@router.get("/me", response_model=UserResponse)
async def get_current_user(
    response: Response,
    user: User = Depends(get_current_user_dep),
):
    """Get the current authenticated user."""
    set_no_store(response)
    return user_response(user)


@router.post("/refresh", response_model=UserResponse)
async def refresh_session(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """Rotate the refresh token and issue a fresh access cookie."""
    refresh_token = request.cookies.get(REFRESH_COOKIE_NAME)
    if not refresh_token:
        clear_auth_cookies(response)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No refresh session",
        )

    session = await get_active_session_by_refresh_token(db, refresh_token)
    if not session:
        clear_auth_cookies(response)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired or revoked",
        )

    user = session.user
    if not user.is_active:
        await revoke_session(db, session)
        await db.commit()
        clear_auth_cookies(response)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account is inactive",
        )

    new_refresh_token = await rotate_refresh_token(db, session)
    access_token = create_session_access_token(user, session)
    await db.commit()
    await db.refresh(user)

    set_auth_cookies(response, access_token, new_refresh_token)
    set_no_store(response)
    return user_response(user)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """Revoke the current server-side session and clear all auth cookies."""
    refresh_token = request.cookies.get(REFRESH_COOKIE_NAME)
    if refresh_token:
        await revoke_session_by_refresh_token(db, refresh_token)

    access_token = request.cookies.get(ACCESS_COOKIE_NAME)
    if not access_token:
        authorization = request.headers.get("Authorization", "")
        if authorization.lower().startswith("bearer "):
            access_token = authorization[7:].strip()

    if access_token:
        payload = decode_access_token(access_token)
        if payload and payload.get("sid"):
            session = await get_session_by_id(db, str(payload["sid"]))
            if session and session_is_active(session):
                await revoke_session(db, session)

    await db.commit()
    clear_auth_cookies(response)
    set_no_store(response)


@router.get("/google/login")
async def google_login(request: Request):
    """Start the Google authorization-code flow."""
    if not settings.google_oauth_configured:
        return frontend_error_redirect("google_not_configured")

    next_path = safe_next_path(request.query_params.get("next"))
    state = secrets.token_urlsafe(32)
    nonce = secrets.token_urlsafe(32)
    code_verifier, code_challenge = generate_pkce_pair()

    try:
        await save_oauth_state(
            state,
            {
                "code_verifier": code_verifier,
                "nonce": nonce,
                "next_path": next_path,
            },
        )
        authorization_url = build_authorization_url(
            state, nonce, code_challenge
        )
    except GoogleAuthError:
        return frontend_error_redirect("google_not_configured")
    except Exception:
        logger.warning("Unable to start Google OAuth flow")
        return frontend_error_redirect("google_failed")

    redirect = RedirectResponse(
        url=authorization_url, status_code=status.HTTP_303_SEE_OTHER
    )
    set_oauth_state_cookie(redirect, state)
    set_no_store(redirect)
    return redirect


@router.get("/google/callback")
async def google_callback(
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Complete Google sign-in, link/create the user, and start a session."""
    if request.query_params.get("error"):
        error = request.query_params.get("error")
        code = "google_cancelled" if error == "access_denied" else "google_failed"
        return frontend_error_redirect(code)

    code = request.query_params.get("code")
    state = request.query_params.get("state")
    state_cookie = request.cookies.get(OAUTH_STATE_COOKIE_NAME)

    if not code or not state:
        return frontend_error_redirect("invalid_state")

    if not state_cookie or not secrets.compare_digest(state, state_cookie):
        return frontend_error_redirect("invalid_state")

    try:
        state_data = await consume_oauth_state(state)
    except Exception:
        logger.warning("Unable to consume Google OAuth state")
        return frontend_error_redirect("google_failed")

    if not state_data:
        return frontend_error_redirect("invalid_state")

    code_verifier = state_data.get("code_verifier")
    nonce = state_data.get("nonce")
    next_path = safe_next_path(state_data.get("next_path"))
    if not isinstance(code_verifier, str) or not isinstance(nonce, str):
        return frontend_error_redirect("invalid_state")

    try:
        token_data = await exchange_code_for_tokens(code, code_verifier)
        claims = await run_in_threadpool(
            verify_google_id_token, token_data["id_token"], nonce
        )
        user = await get_or_create_google_user(db, claims)
        response = RedirectResponse(
            url=(
                f"{settings.FRONTEND_URL}/auth/callback"
                f"?next={quote(next_path, safe='/')}"
            ),
            status_code=status.HTTP_303_SEE_OTHER,
        )
        await issue_login_session(db, user, response)
        clear_oauth_state_cookie(response)
        set_no_store(response)
        logger.info("Google sign-in completed for user_id=%s", user.id)
        return response
    except GoogleAuthError as exc:
        await db.rollback()
        return frontend_error_redirect(exc.code)
    except Exception:
        await db.rollback()
        logger.warning("Google OAuth callback failed")
        return frontend_error_redirect("google_failed")
