"""HttpOnly cookie helpers for authentication sessions."""

from fastapi import Response

from src.core.config import settings

ACCESS_COOKIE_NAME = "interviewai_access_token"
REFRESH_COOKIE_NAME = "interviewai_refresh_token"
OAUTH_STATE_COOKIE_NAME = "interviewai_oauth_state"

ACCESS_COOKIE_PATH = "/api/v1"
REFRESH_COOKIE_PATH = "/api/v1/auth"
OAUTH_STATE_COOKIE_PATH = "/api/v1/auth/google"


def _cookie_domain() -> str | None:
    return settings.COOKIE_DOMAIN or None


def set_auth_cookies(
    response: Response, access_token: str, refresh_token: str
) -> None:
    """Set the access and refresh cookies on a response."""
    secure = settings.cookie_secure
    samesite = settings.COOKIE_SAMESITE

    response.set_cookie(
        key=ACCESS_COOKIE_NAME,
        value=access_token,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path=ACCESS_COOKIE_PATH,
        domain=_cookie_domain(),
        secure=secure,
        httponly=True,
        samesite=samesite,
    )
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path=REFRESH_COOKIE_PATH,
        domain=_cookie_domain(),
        secure=secure,
        httponly=True,
        samesite=samesite,
    )


def clear_auth_cookies(response: Response) -> None:
    """Clear access, refresh, and transient OAuth cookies."""
    secure = settings.cookie_secure
    samesite = settings.COOKIE_SAMESITE

    response.delete_cookie(
        key=ACCESS_COOKIE_NAME,
        path=ACCESS_COOKIE_PATH,
        domain=_cookie_domain(),
        secure=secure,
        httponly=True,
        samesite=samesite,
    )
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        path=REFRESH_COOKIE_PATH,
        domain=_cookie_domain(),
        secure=secure,
        httponly=True,
        samesite=samesite,
    )
    clear_oauth_state_cookie(response)


def set_oauth_state_cookie(response: Response, state: str) -> None:
    """Bind the OAuth state value to this browser.

    SameSite=Lax is required so the cookie is sent on Google's top-level
    redirect back to the API, even when the frontend and API are cross-site.
    """
    response.set_cookie(
        key=OAUTH_STATE_COOKIE_NAME,
        value=state,
        max_age=settings.OAUTH_STATE_EXPIRE_MINUTES * 60,
        path=OAUTH_STATE_COOKIE_PATH,
        domain=_cookie_domain(),
        secure=settings.cookie_secure,
        httponly=True,
        samesite="lax",
    )


def clear_oauth_state_cookie(response: Response) -> None:
    response.delete_cookie(
        key=OAUTH_STATE_COOKIE_NAME,
        path=OAUTH_STATE_COOKIE_PATH,
        domain=_cookie_domain(),
        secure=settings.cookie_secure,
        httponly=True,
        samesite="lax",
    )


def set_no_store(response: Response) -> None:
    """Prevent browsers and proxies from caching auth responses."""
    response.headers["Cache-Control"] = "no-store"
    response.headers["Pragma"] = "no-cache"
