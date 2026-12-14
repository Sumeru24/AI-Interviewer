"""Google OAuth 2.0 / OpenID Connect helpers."""

from __future__ import annotations

import base64
import hashlib
import secrets
from datetime import UTC, datetime
from urllib.parse import urlencode, urlparse

import httpx
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.config import settings
from src.models.user import User

GOOGLE_AUTHORIZATION_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_SCOPES = "openid email profile"
GOOGLE_ISSUERS = {"accounts.google.com", "https://accounts.google.com"}
TOKEN_CLOCK_SKEW_SECONDS = 10


class GoogleAuthError(Exception):
    """Base error with a safe, user-facing code."""

    code = "google_failed"


class GoogleConfigurationError(GoogleAuthError):
    code = "google_not_configured"


class GoogleOAuthExchangeError(GoogleAuthError):
    code = "google_failed"


class GoogleTokenError(GoogleAuthError):
    code = "google_failed"


class GoogleEmailUnverifiedError(GoogleAuthError):
    code = "google_email_unverified"


class GoogleAccountConflictError(GoogleAuthError):
    code = "google_account_conflict"


class GoogleAccountInactiveError(GoogleAuthError):
    code = "account_inactive"


def generate_pkce_pair() -> tuple[str, str]:
    """Return a PKCE code verifier and its S256 challenge."""
    code_verifier = secrets.token_urlsafe(64)
    digest = hashlib.sha256(code_verifier.encode("ascii")).digest()
    code_challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")
    return code_verifier, code_challenge


def build_authorization_url(
    state: str, nonce: str, code_challenge: str
) -> str:
    if not settings.google_oauth_configured:
        raise GoogleConfigurationError("Google OAuth is not configured")

    params = {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": GOOGLE_SCOPES,
        "state": state,
        "nonce": nonce,
        "code_challenge": code_challenge,
        "code_challenge_method": "S256",
        "prompt": "select_account",
        "access_type": "online",
        "include_granted_scopes": "true",
    }
    return f"{GOOGLE_AUTHORIZATION_URL}?{urlencode(params)}"


async def exchange_code_for_tokens(
    code: str, code_verifier: str
) -> dict:
    """Exchange a single-use authorization code for Google tokens."""
    if not settings.google_oauth_configured:
        raise GoogleConfigurationError("Google OAuth is not configured")

    payload = {
        "code": code,
        "client_id": settings.GOOGLE_CLIENT_ID,
        "client_secret": settings.GOOGLE_CLIENT_SECRET,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "grant_type": "authorization_code",
        "code_verifier": code_verifier,
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(GOOGLE_TOKEN_URL, data=payload)
    except httpx.HTTPError as exc:
        raise GoogleOAuthExchangeError("Google token exchange failed") from exc

    if response.status_code != 200:
        # Do not log the response body: it can contain sensitive OAuth data.
        raise GoogleOAuthExchangeError("Google token exchange failed")

    try:
        data = response.json()
    except ValueError as exc:
        raise GoogleOAuthExchangeError("Google returned an invalid response") from exc

    if not isinstance(data, dict) or not data.get("id_token"):
        raise GoogleOAuthExchangeError("Google did not return an ID token")

    return data


def verify_google_id_token(raw_id_token: str, expected_nonce: str) -> dict:
    """Verify a Google ID token and return its trusted claims.

    google-auth validates the signature, issuer, audience, and expiration.
    Additional checks below cover nonce binding, verified email, and the
    authorized-party claim.
    """
    if not settings.google_oauth_configured:
        raise GoogleConfigurationError("Google OAuth is not configured")

    try:
        claims = google_id_token.verify_oauth2_token(
            raw_id_token,
            google_requests.Request(),
            settings.GOOGLE_CLIENT_ID,
            clock_skew=TOKEN_CLOCK_SKEW_SECONDS,
        )
    except Exception as exc:
        raise GoogleTokenError("Google ID token verification failed") from exc

    issuer = claims.get("iss")
    if issuer not in GOOGLE_ISSUERS:
        raise GoogleTokenError("Invalid Google token issuer")

    audience = claims.get("aud")
    if audience != settings.GOOGLE_CLIENT_ID:
        raise GoogleTokenError("Invalid Google token audience")

    authorized_party = claims.get("azp")
    if authorized_party and authorized_party != settings.GOOGLE_CLIENT_ID:
        raise GoogleTokenError("Invalid Google token authorized party")

    expiration = claims.get("exp")
    now = datetime.now(UTC).timestamp()
    if not isinstance(expiration, (int, float)) or expiration <= (
        now - TOKEN_CLOCK_SKEW_SECONDS
    ):
        raise GoogleTokenError("Google ID token has expired")

    token_nonce = claims.get("nonce")
    if not isinstance(token_nonce, str) or not secrets.compare_digest(
        token_nonce, expected_nonce
    ):
        raise GoogleTokenError("Google ID token nonce mismatch")

    if claims.get("email_verified") is not True:
        raise GoogleEmailUnverifiedError("Google email is not verified")

    subject = claims.get("sub")
    email = claims.get("email")
    if not isinstance(subject, str) or not subject:
        raise GoogleTokenError("Google token has no subject")
    if not isinstance(email, str) or not email.strip():
        raise GoogleTokenError("Google token has no email")

    return claims


def _normalized_email(claims: dict) -> str:
    email = claims.get("email")
    if not isinstance(email, str) or not email.strip():
        raise GoogleTokenError("Google token has no email")
    return email.strip().lower()


def _safe_picture_url(value: object) -> str | None:
    """Accept only absolute HTTP(S) profile picture URLs."""
    if not isinstance(value, str):
        return None
    candidate = value.strip()
    if not candidate:
        return None
    parsed = urlparse(candidate)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        return None
    return candidate[:2048]


def _apply_google_profile(
    user: User, claims: dict, *, linked: bool
) -> None:
    email = _normalized_email(claims)
    full_name = claims.get("name")
    picture = _safe_picture_url(claims.get("picture"))

    if isinstance(full_name, str) and full_name.strip():
        user.full_name = full_name.strip()[:255]
    elif not user.full_name:
        user.full_name = email.split("@", 1)[0]

    if picture:
        user.avatar_url = picture

    if isinstance(claims.get("sub"), str):
        user.google_id = claims["sub"]

    user.is_verified = True
    user.is_active = True
    user.last_login_at = datetime.now(UTC)

    if not linked and not user.auth_provider:
        user.auth_provider = "google"


async def _find_existing_user(
    db: AsyncSession, google_id: str, email: str
) -> User | None:
    result = await db.execute(select(User).where(User.google_id == google_id))
    user = result.scalar_one_or_none()
    if user:
        return user

    result = await db.execute(
        select(User).where(func.lower(User.email) == email).limit(1)
    )
    return result.scalars().first()


async def get_or_create_google_user(
    db: AsyncSession, claims: dict, *, allow_retry: bool = True
) -> User:
    """Create or link a user from verified Google ID-token claims."""
    google_id = claims.get("sub")
    if not isinstance(google_id, str) or not google_id:
        raise GoogleTokenError("Google token has no subject")

    # Defense in depth: the verification layer checks this too, but linking an
    # existing account must never happen for an unverified email.
    if claims.get("email_verified") is not True:
        raise GoogleEmailUnverifiedError("Google email is not verified")

    email = _normalized_email(claims)
    existing = await _find_existing_user(db, google_id, email)

    if existing:
        if not existing.is_active:
            raise GoogleAccountInactiveError("User account is inactive")
        if existing.google_id and existing.google_id != google_id:
            raise GoogleAccountConflictError(
                "This email is linked to another Google account"
            )

        # A verified Google email can safely link to an existing local account.
        _apply_google_profile(existing, claims, linked=bool(existing.google_id))
        await db.flush()
        return existing

    user = User(
        email=email,
        hashed_password=None,
        full_name=None,
        google_id=google_id,
        avatar_url=None,
        auth_provider="google",
        is_active=True,
        is_verified=True,
        last_login_at=datetime.now(UTC),
    )
    _apply_google_profile(user, claims, linked=False)
    db.add(user)

    try:
        await db.flush()
    except IntegrityError:
        # Another callback/registration won the race. Re-read the winning row.
        await db.rollback()
        if not allow_retry:
            raise GoogleAccountConflictError(
                "This account was created by another request"
            )
        return await get_or_create_google_user(
            db, claims, allow_retry=False
        )

    return user
