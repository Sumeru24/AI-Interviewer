"""End-to-end authentication flow tests.

The application runs against a real SQLite database and the real auth router.
Google's token exchange/verification and Redis are replaced only at the
external boundaries.
"""

from __future__ import annotations

from urllib.parse import parse_qs, urlsplit

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import func, select

from src.core.database import AsyncSessionLocal
from src.core.security import hash_token
from src.models.auth_session import AuthSession
from src.models.user import User
from src.services.auth.oauth_state import consume_oauth_state, save_oauth_state
from tests.conftest import (
    ACCESS_COOKIE_NAME,
    FRONTEND_URL,
    OAUTH_STATE_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    TEST_ORIGIN,
    app,
    make_google_claims,
)

REGISTER_PAYLOAD = {
    "email": "new.user@example.com",
    "password": "correct-horse-battery-staple",
    "full_name": "New User",
}
TEST_CODE = "test-authorization-code"


async def start_google_login(
    client: AsyncClient, next_path: str = "/dashboard"
) -> tuple[str, dict, str]:
    response = await client.get(
        "/api/v1/auth/google/login",
        params={"next": next_path},
        follow_redirects=False,
    )
    assert response.status_code == 303

    location = response.headers["location"]
    assert location.startswith("https://accounts.google.com/o/oauth2/v2/auth?")
    query = parse_qs(urlsplit(location).query)
    state = query["state"][0]
    nonce = query["nonce"][0]

    assert query["client_id"] == ["test-client.apps.googleusercontent.com"]
    assert query["redirect_uri"] == [
        "http://localhost:8003/api/v1/auth/google/callback"
    ]
    assert query["response_type"] == ["code"]
    assert query["code_challenge_method"] == ["S256"]
    assert query["scope"] == ["openid email profile"]
    assert client.cookies.get(OAUTH_STATE_COOKIE_NAME) == state
    return state, query, nonce


async def finish_google_login(client: AsyncClient, state: str):
    return await client.get(
        "/api/v1/auth/google/callback",
        params={"code": TEST_CODE, "state": state},
        follow_redirects=False,
    )


def set_cookie_headers(response) -> str:
    return "\n".join(response.headers.get_list("set-cookie")).lower()


async def fetch_user(email: str) -> User | None:
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(User).where(func.lower(User.email) == email.lower())
        )
        return result.scalars().first()


async def count_users() -> int:
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count(User.id)))
        return int(result.scalar_one())


async def fetch_sessions(user_id: int) -> list[AuthSession]:
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(AuthSession).where(AuthSession.user_id == user_id)
        )
        return list(result.scalars().all())


async def register(client: AsyncClient) -> dict:
    response = await client.post(
        "/api/v1/auth/register", json=REGISTER_PAYLOAD
    )
    assert response.status_code == 201, response.text
    return response.json()


@pytest.mark.asyncio
async def test_register_sets_http_only_session_cookies(client):
    response = await client.post(
        "/api/v1/auth/register", json=REGISTER_PAYLOAD
    )

    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "new.user@example.com"
    assert body["full_name"] == "New User"
    assert body["auth_provider"] == "local"
    assert body["is_active"] is True
    assert "access_token" not in body

    headers = set_cookie_headers(response)
    assert ACCESS_COOKIE_NAME in headers
    assert REFRESH_COOKIE_NAME in headers
    assert "httponly" in headers
    assert "samesite=lax" in headers
    assert "path=/api/v1" in headers
    assert "path=/api/v1/auth" in headers

    assert client.cookies.get(ACCESS_COOKIE_NAME)
    assert client.cookies.get(REFRESH_COOKIE_NAME)

    user = await fetch_user("new.user@example.com")
    assert user is not None
    assert user.hashed_password is not None
    assert user.hashed_password != REGISTER_PAYLOAD["password"]
    assert user.google_id is None
    assert user.auth_provider == "local"
    assert user.last_login_at is not None

    sessions = await fetch_sessions(user.id)
    assert len(sessions) == 1
    assert sessions[0].refresh_token_hash == hash_token(
        client.cookies.get(REFRESH_COOKIE_NAME)
    )
    assert sessions[0].refresh_token_hash != client.cookies.get(
        REFRESH_COOKIE_NAME
    )


@pytest.mark.asyncio
async def test_login_returns_legacy_token_and_cookie_session(client):
    await register(client)
    client.cookies.clear()

    response = await client.post(
        "/api/v1/auth/login",
        json={
            "email": "NEW.USER@example.com",
            "password": REGISTER_PAYLOAD["password"],
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]
    assert body["user"]["email"] == "new.user@example.com"
    assert client.cookies.get(ACCESS_COOKIE_NAME)

    me = await client.get("/api/v1/auth/me")
    assert me.status_code == 200
    assert me.json()["email"] == "new.user@example.com"

    # Legacy API clients keep working with the returned Bearer token.
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as bearer_client:
        bearer_me = await bearer_client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {body['access_token']}"},
        )
    assert bearer_me.status_code == 200
    assert bearer_me.json()["email"] == "new.user@example.com"


@pytest.mark.asyncio
async def test_me_requires_authentication(client):
    response = await client.get("/api/v1/auth/me")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_register_rejects_duplicate_email_case_insensitively(client):
    await register(client)

    response = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "NEW.USER@EXAMPLE.COM",
            "password": "another-secure-password",
            "full_name": "Copy Cat",
        },
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Email already registered"
    assert await count_users() == 1


@pytest.mark.asyncio
async def test_refresh_rotates_token_and_rejects_old_token(client):
    await register(client)
    old_refresh = client.cookies.get(REFRESH_COOKIE_NAME)
    assert old_refresh

    response = await client.post("/api/v1/auth/refresh")
    assert response.status_code == 200, response.text
    assert response.json()["email"] == "new.user@example.com"

    new_refresh = client.cookies.get(REFRESH_COOKIE_NAME)
    assert new_refresh
    assert new_refresh != old_refresh

    user = await fetch_user("new.user@example.com")
    assert user is not None
    sessions = await fetch_sessions(user.id)
    assert len(sessions) == 1
    assert sessions[0].refresh_token_hash == hash_token(new_refresh)

    # A replayed old refresh token must not create a session.
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
        headers={"Origin": TEST_ORIGIN},
        cookies={REFRESH_COOKIE_NAME: old_refresh},
    ) as stale_client:
        replay = await stale_client.post("/api/v1/auth/refresh")
    assert replay.status_code == 401
    assert "access_token" not in replay.text

    # The rotated token remains valid.
    current_refresh = client.cookies.get(REFRESH_COOKIE_NAME)
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
        headers={"Origin": TEST_ORIGIN},
        cookies={REFRESH_COOKIE_NAME: current_refresh},
    ) as current_client:
        usable = await current_client.post("/api/v1/auth/refresh")
    assert usable.status_code == 200


@pytest.mark.asyncio
async def test_logout_revokes_session_and_clears_cookies(client):
    await register(client)
    access_token = client.cookies.get(ACCESS_COOKIE_NAME)
    refresh_token = client.cookies.get(REFRESH_COOKIE_NAME)
    assert access_token and refresh_token

    response = await client.post("/api/v1/auth/logout")
    assert response.status_code == 204

    headers = set_cookie_headers(response)
    assert ACCESS_COOKIE_NAME in headers
    assert REFRESH_COOKIE_NAME in headers
    assert client.cookies.get(ACCESS_COOKIE_NAME) is None
    assert client.cookies.get(REFRESH_COOKIE_NAME) is None

    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
        cookies={ACCESS_COOKIE_NAME: access_token},
    ) as revoked_client:
        me = await revoked_client.get("/api/v1/auth/me")
    assert me.status_code == 401

    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
        headers={"Origin": TEST_ORIGIN},
        cookies={REFRESH_COOKIE_NAME: refresh_token},
    ) as revoked_refresh_client:
        refreshed = await revoked_refresh_client.post("/api/v1/auth/refresh")
    assert refreshed.status_code == 401

    user = await fetch_user("new.user@example.com")
    assert user is not None
    sessions = await fetch_sessions(user.id)
    assert len(sessions) == 1
    assert sessions[0].revoked_at is not None


@pytest.mark.asyncio
async def test_logout_with_legacy_bearer_token_revokes_session(client):
    await register(client)
    client.cookies.clear()

    login = await client.post(
        "/api/v1/auth/login",
        json={
            "email": REGISTER_PAYLOAD["email"],
            "password": REGISTER_PAYLOAD["password"],
        },
    )
    access_token = login.json()["access_token"]

    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as bearer_client:
        logout = await bearer_client.post(
            "/api/v1/auth/logout",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        assert logout.status_code == 204

        me = await bearer_client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {access_token}"},
        )
    assert me.status_code == 401


@pytest.mark.asyncio
async def test_cookie_authenticated_request_rejects_foreign_origin(client):
    await register(client)

    response = await client.post(
        "/api/v1/auth/logout",
        headers={"Origin": "https://evil.example.com"},
    )
    assert response.status_code == 403
    assert response.json()["detail"] == "Cross-site request rejected"

    # Rejected request must not clear the session.
    me = await client.get("/api/v1/auth/me")
    assert me.status_code == 200


@pytest.mark.asyncio
async def test_google_flow_creates_account_and_persists_session(
    client, google_boundary
):
    state, _query, nonce = await start_google_login(client)

    response = await finish_google_login(client, state)

    assert response.status_code == 303
    assert response.headers["location"] == (
        f"{FRONTEND_URL}/auth/callback?next=/dashboard"
    )
    assert google_boundary.exchange_calls == 1
    assert google_boundary.verify_calls == 1
    assert google_boundary.last_nonce == nonce
    assert client.cookies.get(OAUTH_STATE_COOKIE_NAME) is None

    headers = set_cookie_headers(response)
    assert ACCESS_COOKIE_NAME in headers
    assert REFRESH_COOKIE_NAME in headers
    assert "httponly" in headers

    me = await client.get("/api/v1/auth/me")
    assert me.status_code == 200
    profile = me.json()
    assert profile["email"] == "google.user@example.com"
    assert profile["full_name"] == "Google User"
    assert profile["avatar_url"] == "https://example.com/avatar.png"
    assert profile["auth_provider"] == "google"
    assert profile["is_verified"] is True

    user = await fetch_user("google.user@example.com")
    assert user is not None
    assert user.google_id == "google-sub-default"
    assert user.hashed_password is None
    assert user.auth_provider == "google"
    assert user.avatar_url == "https://example.com/avatar.png"
    assert user.last_login_at is not None

    sessions = await fetch_sessions(user.id)
    assert len(sessions) == 1
    assert sessions[0].refresh_token_hash == hash_token(
        client.cookies.get(REFRESH_COOKIE_NAME)
    )


@pytest.mark.asyncio
async def test_google_second_login_reuses_account(client, google_boundary):
    state, _, _ = await start_google_login(client)
    first = await finish_google_login(client, state)
    assert first.status_code == 303

    user = await fetch_user("google.user@example.com")
    assert user is not None
    user_id = user.id
    assert await count_users() == 1

    client.cookies.clear()
    state, _, _ = await start_google_login(client, next_path="/resumes")
    second = await finish_google_login(client, state)

    assert second.status_code == 303
    assert second.headers["location"] == (
        f"{FRONTEND_URL}/auth/callback?next=/resumes"
    )
    assert google_boundary.exchange_calls == 2
    assert await count_users() == 1

    me = await client.get("/api/v1/auth/me")
    assert me.status_code == 200
    assert me.json()["id"] == user_id


@pytest.mark.asyncio
async def test_google_links_existing_local_account_after_verified_email(
    client, google_boundary
):
    await register(client)
    local_user = await fetch_user("new.user@example.com")
    assert local_user is not None
    local_user_id = local_user.id

    client.cookies.clear()
    google_boundary.claims = make_google_claims(
        sub="google-linked-sub",
        email="New.User@Example.com",
        name="Google Name",
        picture="https://example.com/linked.png",
    )

    state, _, _ = await start_google_login(client)
    response = await finish_google_login(client, state)
    assert response.status_code == 303
    assert "error=" not in response.headers["location"]

    user = await fetch_user("new.user@example.com")
    assert user is not None
    assert user.id == local_user_id
    assert await count_users() == 1
    assert user.google_id == "google-linked-sub"
    assert user.full_name == "Google Name"
    assert user.avatar_url == "https://example.com/linked.png"
    assert user.is_verified is True

    me = await client.get("/api/v1/auth/me")
    assert me.status_code == 200
    assert me.json()["id"] == local_user_id
    assert me.json()["email"] == "new.user@example.com"


@pytest.mark.asyncio
async def test_google_rejects_conflicting_google_id_for_same_email(
    client, google_boundary
):
    google_boundary.claims = make_google_claims(
        sub="google-sub-first", email="conflict.user@example.com"
    )
    state, _, _ = await start_google_login(client)
    first = await finish_google_login(client, state)
    assert first.status_code == 303

    user = await fetch_user("conflict.user@example.com")
    assert user is not None
    original_google_id = user.google_id
    original_sessions = len(await fetch_sessions(user.id))

    client.cookies.clear()
    google_boundary.claims = make_google_claims(
        sub="google-sub-second", email="conflict.user@example.com"
    )
    state, _, _ = await start_google_login(client)
    response = await finish_google_login(client, state)

    assert response.status_code == 303
    assert response.headers["location"].startswith(
        f"{FRONTEND_URL}/login?error=google_account_conflict"
    )

    user = await fetch_user("conflict.user@example.com")
    assert user is not None
    assert user.google_id == original_google_id
    assert await count_users() == 1
    assert len(await fetch_sessions(user.id)) == original_sessions
    assert ACCESS_COOKIE_NAME not in set_cookie_headers(response)


@pytest.mark.asyncio
async def test_google_rejects_unverified_email_claim(client, google_boundary):
    google_boundary.claims = make_google_claims(email_verified=False)

    state, _, _ = await start_google_login(client)
    response = await finish_google_login(client, state)

    assert response.status_code == 303
    assert response.headers["location"].startswith(
        f"{FRONTEND_URL}/login?error=google_email_unverified"
    )
    assert await count_users() == 0
    assert ACCESS_COOKIE_NAME not in set_cookie_headers(response)


@pytest.mark.asyncio
async def test_google_callback_handles_user_cancellation(client):
    response = await client.get(
        "/api/v1/auth/google/callback",
        params={"error": "access_denied", "state": "anything"},
        follow_redirects=False,
    )

    assert response.status_code == 303
    assert response.headers["location"].startswith(
        f"{FRONTEND_URL}/login?error=google_cancelled"
    )


@pytest.mark.asyncio
async def test_google_callback_rejects_missing_state_cookie(client):
    state, _, _ = await start_google_login(client)
    client.cookies.delete(OAUTH_STATE_COOKIE_NAME)

    response = await finish_google_login(client, state)

    assert response.status_code == 303
    assert response.headers["location"].startswith(
        f"{FRONTEND_URL}/login?error=invalid_state"
    )


@pytest.mark.asyncio
async def test_google_callback_rejects_state_mismatch(client):
    await start_google_login(client)

    response = await finish_google_login(client, "attacker-controlled-state")

    assert response.status_code == 303
    assert response.headers["location"].startswith(
        f"{FRONTEND_URL}/login?error=invalid_state"
    )


@pytest.mark.asyncio
async def test_google_callback_requires_code_and_state(client):
    response = await client.get(
        "/api/v1/auth/google/callback", follow_redirects=False
    )

    assert response.status_code == 303
    assert response.headers["location"].startswith(
        f"{FRONTEND_URL}/login?error=invalid_state"
    )


@pytest.mark.asyncio
async def test_google_callback_replay_is_rejected(client, google_boundary):
    state, _, _ = await start_google_login(client)
    first = await finish_google_login(client, state)
    assert first.status_code == 303

    user = await fetch_user("google.user@example.com")
    assert user is not None
    sessions_after_first = len(await fetch_sessions(user.id))

    # Re-attach the state cookie as if an attacker replayed the callback URL.
    client.cookies.set(
        OAUTH_STATE_COOKIE_NAME,
        state,
        domain="test",
        path="/api/v1/auth/google",
    )
    replay = await finish_google_login(client, state)

    assert replay.status_code == 303
    assert replay.headers["location"].startswith(
        f"{FRONTEND_URL}/login?error=invalid_state"
    )
    assert len(await fetch_sessions(user.id)) == sessions_after_first


@pytest.mark.asyncio
async def test_oauth_state_is_single_use(fake_redis):
    await save_oauth_state(
        "state-token",
        {"code_verifier": "verifier", "nonce": "nonce", "next_path": "/"},
    )

    assert await consume_oauth_state("state-token") == {
        "code_verifier": "verifier",
        "nonce": "nonce",
        "next_path": "/",
    }
    assert await consume_oauth_state("state-token") is None


@pytest.mark.asyncio
async def test_google_login_redirects_when_not_configured(client, monkeypatch):
    from src.core.config import settings

    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "")

    response = await client.get(
        "/api/v1/auth/google/login", follow_redirects=False
    )

    assert response.status_code == 303
    assert response.headers["location"].startswith(
        f"{FRONTEND_URL}/login?error=google_not_configured"
    )
    assert client.cookies.get(OAUTH_STATE_COOKIE_NAME) is None


@pytest.mark.asyncio
async def test_google_only_account_cannot_use_password_login(client):
    state, _, _ = await start_google_login(client)
    response = await finish_google_login(client, state)
    assert response.status_code == 303

    client.cookies.clear()
    login = await client.post(
        "/api/v1/auth/login",
        json={
            "email": "google.user@example.com",
            "password": "any-password",
        },
    )
    assert login.status_code == 401
