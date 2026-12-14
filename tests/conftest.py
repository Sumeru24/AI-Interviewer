"""Shared test configuration.

Tests run against a real SQLite database and the real FastAPI auth router.
Only the external Google network calls and Redis are mocked, at their
boundaries, so application auth logic is exercised end to end.
"""

from __future__ import annotations

import atexit
import os
import shutil
import tempfile
from datetime import UTC, datetime, timedelta
from pathlib import Path

import pytest
import pytest_asyncio

# Configure settings before any application module is imported.
TEST_TEMP_DIR = Path(tempfile.mkdtemp(prefix="interviewai-auth-tests-"))
DATABASE_PATH = TEST_TEMP_DIR / "test.db"

os.environ.update(
    {
        "ENVIRONMENT": "test",
        "LOG_LEVEL": "WARNING",
        "DATABASE_URL": f"sqlite+aiosqlite:///{DATABASE_PATH.as_posix()}",
        "REDIS_URL": "redis://localhost:6379/15",
        "SECRET_KEY": "test-secret-key-do-not-use-in-production",
        "ALGORITHM": "HS256",
        "ACCESS_TOKEN_EXPIRE_MINUTES": "30",
        "REFRESH_TOKEN_EXPIRE_DAYS": "7",
        "OAUTH_STATE_EXPIRE_MINUTES": "10",
        "FRONTEND_URL": "http://localhost:3001",
        "CORS_ORIGINS": "http://localhost:3001",
        "COOKIE_SECURE": "false",
        "COOKIE_SAMESITE": "lax",
        "GOOGLE_CLIENT_ID": "test-client.apps.googleusercontent.com",
        "GOOGLE_CLIENT_SECRET": "test-google-client-secret",
        "GOOGLE_REDIRECT_URI": (
            "http://localhost:8003/api/v1/auth/google/callback"
        ),
    }
)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from httpx import ASGITransport, AsyncClient

import src.models  # noqa: F401  (register all SQLAlchemy models)
from src.api.v1.endpoints import auth as auth_endpoints
from src.core.config import settings
from src.core.database import Base, engine
from src.core.middleware import OriginCheckMiddleware

TEST_ORIGIN = "http://localhost:3001"
FRONTEND_URL = "http://localhost:3001"
ACCESS_COOKIE_NAME = "interviewai_access_token"
REFRESH_COOKIE_NAME = "interviewai_refresh_token"
OAUTH_STATE_COOKIE_NAME = "interviewai_oauth_state"


def _cleanup_temp_dir() -> None:
    try:
        shutil.rmtree(TEST_TEMP_DIR, ignore_errors=True)
    except OSError:
        pass


atexit.register(_cleanup_temp_dir)


def build_test_app() -> FastAPI:
    """Build the auth-only app used by the tests."""
    test_app = FastAPI()

    test_app.add_middleware(OriginCheckMiddleware)
    test_app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["*"],
    )

    test_app.include_router(
        auth_endpoints.router, prefix="/api/v1/auth", tags=["authentication"]
    )
    return test_app


app = build_test_app()


@pytest.fixture
def anyio_backend() -> str:
    return "asyncio"


@pytest_asyncio.fixture(autouse=True)
async def reset_database():
    """Give every test a clean schema and no leftover rows."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    yield


@pytest_asyncio.fixture(autouse=True)
async def fake_redis(monkeypatch):
    """Replace the Redis boundary with an in-process Redis implementation."""
    from fakeredis.aioredis import FakeRedis

    fake = FakeRedis(decode_responses=True)

    async def _get_fake_redis():
        return fake

    monkeypatch.setattr(
        "src.services.auth.oauth_state.get_redis", _get_fake_redis
    )
    yield fake
    await fake.flushall()
    await fake.aclose()


@pytest_asyncio.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(
        transport=transport,
        base_url="http://test",
        headers={"Origin": TEST_ORIGIN},
    ) as test_client:
        yield test_client


def make_google_claims(**overrides) -> dict:
    """Return trusted claims shaped like Google's verified ID token."""
    now = datetime.now(UTC)
    claims = {
        "iss": "https://accounts.google.com",
        "aud": settings.GOOGLE_CLIENT_ID,
        "azp": settings.GOOGLE_CLIENT_ID,
        "sub": "google-sub-default",
        "email": "google.user@example.com",
        "email_verified": True,
        "name": "Google User",
        "given_name": "Google",
        "family_name": "User",
        "picture": "https://example.com/avatar.png",
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(hours=1)).timestamp()),
        "nonce": "test-nonce",
    }
    claims.update(overrides)
    return claims


class GoogleBoundary:
    """Replace the Google token exchange and signature verification network."""

    def __init__(self, claims: dict | None = None) -> None:
        self.claims = claims or make_google_claims()
        self.exchange_calls = 0
        self.verify_calls = 0
        self.last_nonce: str | None = None
        self.verify_error: Exception | None = None
        self.exchange_error: Exception | None = None

    async def exchange_code_for_tokens(self, code: str, code_verifier: str):
        self.exchange_calls += 1
        assert code == "test-authorization-code"
        assert code_verifier
        if self.exchange_error:
            raise self.exchange_error
        return {"id_token": "test-id-token", "access_token": "unused"}

    def verify_google_id_token(self, raw_id_token: str, expected_nonce: str):
        self.verify_calls += 1
        assert raw_id_token == "test-id-token"
        self.last_nonce = expected_nonce
        if self.verify_error:
            raise self.verify_error
        return dict(self.claims)


@pytest.fixture
def google_boundary(monkeypatch) -> GoogleBoundary:
    boundary = GoogleBoundary()
    monkeypatch.setattr(
        auth_endpoints,
        "exchange_code_for_tokens",
        boundary.exchange_code_for_tokens,
    )
    monkeypatch.setattr(
        auth_endpoints,
        "verify_google_id_token",
        boundary.verify_google_id_token,
    )
    return boundary
