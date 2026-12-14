"""Security middleware for cookie-authenticated requests."""

from urllib.parse import urlsplit

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from src.core.config import settings
from src.core.cookies import ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME

SAFE_METHODS = {"GET", "HEAD", "OPTIONS", "TRACE"}


def _origin_from_referer(referer: str) -> str | None:
    parsed = urlsplit(referer)
    if not parsed.scheme or not parsed.netloc:
        return None
    return f"{parsed.scheme}://{parsed.netloc}"


class OriginCheckMiddleware(BaseHTTPMiddleware):
    """Reject cross-site unsafe requests that carry auth cookies.

    SameSite cookies are the first line of defense. This check additionally
    protects deployments that must use SameSite=None for cross-site cookies.
    """

    async def dispatch(self, request: Request, call_next):
        if request.method in SAFE_METHODS:
            return await call_next(request)

        has_auth_cookie = bool(
            request.cookies.get(ACCESS_COOKIE_NAME)
            or request.cookies.get(REFRESH_COOKIE_NAME)
        )
        if not has_auth_cookie:
            return await call_next(request)

        allowed_origins = set(settings.allowed_origins)
        origin = request.headers.get("origin")
        referer = request.headers.get("referer")

        if origin:
            request_origin = origin.rstrip("/")
        elif referer:
            request_origin = _origin_from_referer(referer)
        else:
            request_origin = None

        if not request_origin or request_origin not in allowed_origins:
            return JSONResponse(
                status_code=403,
                content={
                    "detail": "Cross-site request rejected",
                },
            )

        return await call_next(request)
