# File: `tests/test_auth_flow.py`

## 1. File Path

- Repository path: `tests/test_auth_flow.py`
- Source file line count: 624

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 8 | `from __future__ import annotations` |
| 10 | `from urllib.parse import parse_qs, urlsplit` |
| 12 | `import pytest` |
| 13 | `from httpx import ASGITransport, AsyncClient` |
| 14 | `from sqlalchemy import func, select` |
| 16 | `from src.core.database import AsyncSessionLocal` |
| 17 | `from src.core.security import hash_token` |
| 18 | `from src.models.auth_session import AuthSession` |
| 19 | `from src.models.user import User` |
| 20 | `from src.services.auth.oauth_state import consume_oauth_state, save_oauth_state` |
| 21 | `from tests.conftest import (
    ACCESS_COOKIE_NAME,
    FRONTEND_URL,
    OAUTH_STATE_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    TEST_ORIGIN,
    app,
    make_google_claims,
)` |
| 595 | `from src.core.config import settings` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 39 | Async function | `start_google_login` |
| 66 | Async function | `finish_google_login` |
| 74 | Function | `set_cookie_headers` |
| 78 | Async function | `fetch_user` |
| 86 | Async function | `count_users` |
| 92 | Async function | `fetch_sessions` |
| 100 | Async function | `register` |
| 109 | Async function | `test_register_sets_http_only_session_cookies` |
| 152 | Async function | `test_login_returns_legacy_token_and_cookie_session` |
| 188 | Async function | `test_me_requires_authentication` |
| 194 | Async function | `test_register_rejects_duplicate_email_case_insensitively` |
| 212 | Async function | `test_refresh_rotates_token_and_rejects_old_token` |
| 255 | Async function | `test_logout_revokes_session_and_clears_cookies` |
| 295 | Async function | `test_logout_with_legacy_bearer_token_revokes_session` |
| 325 | Async function | `test_cookie_authenticated_request_rejects_foreign_origin` |
| 341 | Async function | `test_google_flow_creates_account_and_persists_session` |
| 387 | Async function | `test_google_second_login_reuses_account` |
| 414 | Async function | `test_google_links_existing_local_account_after_verified_email` |
| 451 | Async function | `test_google_rejects_conflicting_google_id_for_same_email` |
| 487 | Async function | `test_google_rejects_unverified_email_claim` |
| 502 | Async function | `test_google_callback_handles_user_cancellation` |
| 516 | Async function | `test_google_callback_rejects_missing_state_cookie` |
| 529 | Async function | `test_google_callback_rejects_state_mismatch` |
| 541 | Async function | `test_google_callback_requires_code_and_state` |
| 553 | Async function | `test_google_callback_replay_is_rejected` |
| 579 | Async function | `test_oauth_state_is_single_use` |
| 594 | Async function | `test_google_login_redirects_when_not_configured` |
| 611 | Async function | `test_google_only_account_cannot_use_password_login` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""End-to-end authentication flow tests.` |
| 2 | `` |
| 3 | `The application runs against a real SQLite database and the real auth router.` |
| 4 | `Google's token exchange/verification and Redis are replaced only at the` |
| 5 | `external boundaries.` |
| 6 | `"""` |
| 7 | `` |
| 8 | `from __future__ import annotations` |
| 9 | `` |
| 10 | `from urllib.parse import parse_qs, urlsplit` |
| 11 | `` |
| 12 | `import pytest` |
| 13 | `from httpx import ASGITransport, AsyncClient` |
| 14 | `from sqlalchemy import func, select` |
| 15 | `` |
| 16 | `from src.core.database import AsyncSessionLocal` |
| 17 | `from src.core.security import hash_token` |
| 18 | `from src.models.auth_session import AuthSession` |
| 19 | `from src.models.user import User` |
| 20 | `from src.services.auth.oauth_state import consume_oauth_state, save_oauth_state` |
| 21 | `from tests.conftest import (` |
| 22 | `    ACCESS_COOKIE_NAME,` |
| 23 | `    FRONTEND_URL,` |
| 24 | `    OAUTH_STATE_COOKIE_NAME,` |
| 25 | `    REFRESH_COOKIE_NAME,` |
| 26 | `    TEST_ORIGIN,` |
| 27 | `    app,` |
| 28 | `    make_google_claims,` |
| 29 | `)` |
| 30 | `` |
| 31 | `REGISTER_PAYLOAD = {` |
| 32 | `    "email": "new.user@example.com",` |
| 33 | `    "password": "correct-horse-battery-staple",` |
| 34 | `    "full_name": "New User",` |
| 35 | `}` |
| 36 | `TEST_CODE = "test-authorization-code"` |
| 37 | `` |
| 38 | `` |
| 39 | `async def start_google_login(` |
| 40 | `    client: AsyncClient, next_path: str = "/dashboard"` |
| 41 | `) -&gt; tuple[str, dict, str]:` |
| 42 | `    response = await client.get(` |
| 43 | `        "/api/v1/auth/google/login",` |
| 44 | `        params={"next": next_path},` |
| 45 | `        follow_redirects=False,` |
| 46 | `    )` |
| 47 | `    assert response.status_code == 303` |
| 48 | `` |
| 49 | `    location = response.headers["location"]` |
| 50 | `    assert location.startswith("https://accounts.google.com/o/oauth2/v2/auth?")` |
| 51 | `    query = parse_qs(urlsplit(location).query)` |
| 52 | `    state = query["state"][0]` |
| 53 | `    nonce = query["nonce"][0]` |
| 54 | `` |
| 55 | `    assert query["client_id"] == ["test-client.apps.googleusercontent.com"]` |
| 56 | `    assert query["redirect_uri"] == [` |
| 57 | `        "http://localhost:8003/api/v1/auth/google/callback"` |
| 58 | `    ]` |
| 59 | `    assert query["response_type"] == ["code"]` |
| 60 | `    assert query["code_challenge_method"] == ["S256"]` |
| 61 | `    assert query["scope"] == ["openid email profile"]` |
| 62 | `    assert client.cookies.get(OAUTH_STATE_COOKIE_NAME) == state` |
| 63 | `    return state, query, nonce` |
| 64 | `` |
| 65 | `` |
| 66 | `async def finish_google_login(client: AsyncClient, state: str):` |
| 67 | `    return await client.get(` |
| 68 | `        "/api/v1/auth/google/callback",` |
| 69 | `        params={"code": TEST_CODE, "state": state},` |
| 70 | `        follow_redirects=False,` |
| 71 | `    )` |
| 72 | `` |
| 73 | `` |
| 74 | `def set_cookie_headers(response) -&gt; str:` |
| 75 | `    return "\n".join(response.headers.get_list("set-cookie")).lower()` |
| 76 | `` |
| 77 | `` |
| 78 | `async def fetch_user(email: str) -&gt; User \| None:` |
| 79 | `    async with AsyncSessionLocal() as session:` |
| 80 | `        result = await session.execute(` |
| 81 | `            select(User).where(func.lower(User.email) == email.lower())` |
| 82 | `        )` |
| 83 | `        return result.scalars().first()` |
| 84 | `` |
| 85 | `` |
| 86 | `async def count_users() -&gt; int:` |
| 87 | `    async with AsyncSessionLocal() as session:` |
| 88 | `        result = await session.execute(select(func.count(User.id)))` |
| 89 | `        return int(result.scalar_one())` |
| 90 | `` |
| 91 | `` |
| 92 | `async def fetch_sessions(user_id: int) -&gt; list[AuthSession]:` |
| 93 | `    async with AsyncSessionLocal() as session:` |
| 94 | `        result = await session.execute(` |
| 95 | `            select(AuthSession).where(AuthSession.user_id == user_id)` |
| 96 | `        )` |
| 97 | `        return list(result.scalars().all())` |
| 98 | `` |
| 99 | `` |
| 100 | `async def register(client: AsyncClient) -&gt; dict:` |
| 101 | `    response = await client.post(` |
| 102 | `        "/api/v1/auth/register", json=REGISTER_PAYLOAD` |
| 103 | `    )` |
| 104 | `    assert response.status_code == 201, response.text` |
| 105 | `    return response.json()` |
| 106 | `` |
| 107 | `` |
| 108 | `@pytest.mark.asyncio` |
| 109 | `async def test_register_sets_http_only_session_cookies(client):` |
| 110 | `    response = await client.post(` |
| 111 | `        "/api/v1/auth/register", json=REGISTER_PAYLOAD` |
| 112 | `    )` |
| 113 | `` |
| 114 | `    assert response.status_code == 201` |
| 115 | `    body = response.json()` |
| 116 | `    assert body["email"] == "new.user@example.com"` |
| 117 | `    assert body["full_name"] == "New User"` |
| 118 | `    assert body["auth_provider"] == "local"` |
| 119 | `    assert body["is_active"] is True` |
| 120 | `    assert "access_token" not in body` |
| 121 | `` |
| 122 | `    headers = set_cookie_headers(response)` |
| 123 | `    assert ACCESS_COOKIE_NAME in headers` |
| 124 | `    assert REFRESH_COOKIE_NAME in headers` |
| 125 | `    assert "httponly" in headers` |
| 126 | `    assert "samesite=lax" in headers` |
| 127 | `    assert "path=/api/v1" in headers` |
| 128 | `    assert "path=/api/v1/auth" in headers` |
| 129 | `` |
| 130 | `    assert client.cookies.get(ACCESS_COOKIE_NAME)` |
| 131 | `    assert client.cookies.get(REFRESH_COOKIE_NAME)` |
| 132 | `` |
| 133 | `    user = await fetch_user("new.user@example.com")` |
| 134 | `    assert user is not None` |
| 135 | `    assert user.hashed_password is not None` |
| 136 | `    assert user.hashed_password != REGISTER_PAYLOAD["password"]` |
| 137 | `    assert user.google_id is None` |
| 138 | `    assert user.auth_provider == "local"` |
| 139 | `    assert user.last_login_at is not None` |
| 140 | `` |
| 141 | `    sessions = await fetch_sessions(user.id)` |
| 142 | `    assert len(sessions) == 1` |
| 143 | `    assert sessions[0].refresh_token_hash == hash_token(` |
| 144 | `        client.cookies.get(REFRESH_COOKIE_NAME)` |
| 145 | `    )` |
| 146 | `    assert sessions[0].refresh_token_hash != client.cookies.get(` |
| 147 | `        REFRESH_COOKIE_NAME` |
| 148 | `    )` |
| 149 | `` |
| 150 | `` |
| 151 | `@pytest.mark.asyncio` |
| 152 | `async def test_login_returns_legacy_token_and_cookie_session(client):` |
| 153 | `    await register(client)` |
| 154 | `    client.cookies.clear()` |
| 155 | `` |
| 156 | `    response = await client.post(` |
| 157 | `        "/api/v1/auth/login",` |
| 158 | `        json={` |
| 159 | `            "email": "NEW.USER@example.com",` |
| 160 | `            "password": REGISTER_PAYLOAD["password"],` |
| 161 | `        },` |
| 162 | `    )` |
| 163 | `` |
| 164 | `    assert response.status_code == 200` |
| 165 | `    body = response.json()` |
| 166 | `    assert body["token_type"] == "bearer"` |
| 167 | `    assert body["access_token"]` |
| 168 | `    assert body["user"]["email"] == "new.user@example.com"` |
| 169 | `    assert client.cookies.get(ACCESS_COOKIE_NAME)` |
| 170 | `` |
| 171 | `    me = await client.get("/api/v1/auth/me")` |
| 172 | `    assert me.status_code == 200` |
| 173 | `    assert me.json()["email"] == "new.user@example.com"` |
| 174 | `` |
| 175 | `    # Legacy API clients keep working with the returned Bearer token.` |
| 176 | `    async with AsyncClient(` |
| 177 | `        transport=ASGITransport(app=app), base_url="http://test"` |
| 178 | `    ) as bearer_client:` |
| 179 | `        bearer_me = await bearer_client.get(` |
| 180 | `            "/api/v1/auth/me",` |
| 181 | `            headers={"Authorization": f"Bearer {body['access_token']}"},` |
| 182 | `        )` |
| 183 | `    assert bearer_me.status_code == 200` |
| 184 | `    assert bearer_me.json()["email"] == "new.user@example.com"` |
| 185 | `` |
| 186 | `` |
| 187 | `@pytest.mark.asyncio` |
| 188 | `async def test_me_requires_authentication(client):` |
| 189 | `    response = await client.get("/api/v1/auth/me")` |
| 190 | `    assert response.status_code == 401` |
| 191 | `` |
| 192 | `` |
| 193 | `@pytest.mark.asyncio` |
| 194 | `async def test_register_rejects_duplicate_email_case_insensitively(client):` |
| 195 | `    await register(client)` |
| 196 | `` |
| 197 | `    response = await client.post(` |
| 198 | `        "/api/v1/auth/register",` |
| 199 | `        json={` |
| 200 | `            "email": "NEW.USER@EXAMPLE.COM",` |
| 201 | `            "password": "another-secure-password",` |
| 202 | `            "full_name": "Copy Cat",` |
| 203 | `        },` |
| 204 | `    )` |
| 205 | `` |
| 206 | `    assert response.status_code == 400` |
| 207 | `    assert response.json()["detail"] == "Email already registered"` |
| 208 | `    assert await count_users() == 1` |
| 209 | `` |
| 210 | `` |
| 211 | `@pytest.mark.asyncio` |
| 212 | `async def test_refresh_rotates_token_and_rejects_old_token(client):` |
| 213 | `    await register(client)` |
| 214 | `    old_refresh = client.cookies.get(REFRESH_COOKIE_NAME)` |
| 215 | `    assert old_refresh` |
| 216 | `` |
| 217 | `    response = await client.post("/api/v1/auth/refresh")` |
| 218 | `    assert response.status_code == 200, response.text` |
| 219 | `    assert response.json()["email"] == "new.user@example.com"` |
| 220 | `` |
| 221 | `    new_refresh = client.cookies.get(REFRESH_COOKIE_NAME)` |
| 222 | `    assert new_refresh` |
| 223 | `    assert new_refresh != old_refresh` |
| 224 | `` |
| 225 | `    user = await fetch_user("new.user@example.com")` |
| 226 | `    assert user is not None` |
| 227 | `    sessions = await fetch_sessions(user.id)` |
| 228 | `    assert len(sessions) == 1` |
| 229 | `    assert sessions[0].refresh_token_hash == hash_token(new_refresh)` |
| 230 | `` |
| 231 | `    # A replayed old refresh token must not create a session.` |
| 232 | `    async with AsyncClient(` |
| 233 | `        transport=ASGITransport(app=app),` |
| 234 | `        base_url="http://test",` |
| 235 | `        headers={"Origin": TEST_ORIGIN},` |
| 236 | `        cookies={REFRESH_COOKIE_NAME: old_refresh},` |
| 237 | `    ) as stale_client:` |
| 238 | `        replay = await stale_client.post("/api/v1/auth/refresh")` |
| 239 | `    assert replay.status_code == 401` |
| 240 | `    assert "access_token" not in replay.text` |
| 241 | `` |
| 242 | `    # The rotated token remains valid.` |
| 243 | `    current_refresh = client.cookies.get(REFRESH_COOKIE_NAME)` |
| 244 | `    async with AsyncClient(` |
| 245 | `        transport=ASGITransport(app=app),` |
| 246 | `        base_url="http://test",` |
| 247 | `        headers={"Origin": TEST_ORIGIN},` |
| 248 | `        cookies={REFRESH_COOKIE_NAME: current_refresh},` |
| 249 | `    ) as current_client:` |
| 250 | `        usable = await current_client.post("/api/v1/auth/refresh")` |
| 251 | `    assert usable.status_code == 200` |
| 252 | `` |
| 253 | `` |
| 254 | `@pytest.mark.asyncio` |
| 255 | `async def test_logout_revokes_session_and_clears_cookies(client):` |
| 256 | `    await register(client)` |
| 257 | `    access_token = client.cookies.get(ACCESS_COOKIE_NAME)` |
| 258 | `    refresh_token = client.cookies.get(REFRESH_COOKIE_NAME)` |
| 259 | `    assert access_token and refresh_token` |
| 260 | `` |
| 261 | `    response = await client.post("/api/v1/auth/logout")` |
| 262 | `    assert response.status_code == 204` |
| 263 | `` |
| 264 | `    headers = set_cookie_headers(response)` |
| 265 | `    assert ACCESS_COOKIE_NAME in headers` |
| 266 | `    assert REFRESH_COOKIE_NAME in headers` |
| 267 | `    assert client.cookies.get(ACCESS_COOKIE_NAME) is None` |
| 268 | `    assert client.cookies.get(REFRESH_COOKIE_NAME) is None` |
| 269 | `` |
| 270 | `    async with AsyncClient(` |
| 271 | `        transport=ASGITransport(app=app),` |
| 272 | `        base_url="http://test",` |
| 273 | `        cookies={ACCESS_COOKIE_NAME: access_token},` |
| 274 | `    ) as revoked_client:` |
| 275 | `        me = await revoked_client.get("/api/v1/auth/me")` |
| 276 | `    assert me.status_code == 401` |
| 277 | `` |
| 278 | `    async with AsyncClient(` |
| 279 | `        transport=ASGITransport(app=app),` |
| 280 | `        base_url="http://test",` |
| 281 | `        headers={"Origin": TEST_ORIGIN},` |
| 282 | `        cookies={REFRESH_COOKIE_NAME: refresh_token},` |
| 283 | `    ) as revoked_refresh_client:` |
| 284 | `        refreshed = await revoked_refresh_client.post("/api/v1/auth/refresh")` |
| 285 | `    assert refreshed.status_code == 401` |
| 286 | `` |
| 287 | `    user = await fetch_user("new.user@example.com")` |
| 288 | `    assert user is not None` |
| 289 | `    sessions = await fetch_sessions(user.id)` |
| 290 | `    assert len(sessions) == 1` |
| 291 | `    assert sessions[0].revoked_at is not None` |
| 292 | `` |
| 293 | `` |
| 294 | `@pytest.mark.asyncio` |
| 295 | `async def test_logout_with_legacy_bearer_token_revokes_session(client):` |
| 296 | `    await register(client)` |
| 297 | `    client.cookies.clear()` |
| 298 | `` |
| 299 | `    login = await client.post(` |
| 300 | `        "/api/v1/auth/login",` |
| 301 | `        json={` |
| 302 | `            "email": REGISTER_PAYLOAD["email"],` |
| 303 | `            "password": REGISTER_PAYLOAD["password"],` |
| 304 | `        },` |
| 305 | `    )` |
| 306 | `    access_token = login.json()["access_token"]` |
| 307 | `` |
| 308 | `    async with AsyncClient(` |
| 309 | `        transport=ASGITransport(app=app), base_url="http://test"` |
| 310 | `    ) as bearer_client:` |
| 311 | `        logout = await bearer_client.post(` |
| 312 | `            "/api/v1/auth/logout",` |
| 313 | `            headers={"Authorization": f"Bearer {access_token}"},` |
| 314 | `        )` |
| 315 | `        assert logout.status_code == 204` |
| 316 | `` |
| 317 | `        me = await bearer_client.get(` |
| 318 | `            "/api/v1/auth/me",` |
| 319 | `            headers={"Authorization": f"Bearer {access_token}"},` |
| 320 | `        )` |
| 321 | `    assert me.status_code == 401` |
| 322 | `` |
| 323 | `` |
| 324 | `@pytest.mark.asyncio` |
| 325 | `async def test_cookie_authenticated_request_rejects_foreign_origin(client):` |
| 326 | `    await register(client)` |
| 327 | `` |
| 328 | `    response = await client.post(` |
| 329 | `        "/api/v1/auth/logout",` |
| 330 | `        headers={"Origin": "https://evil.example.com"},` |
| 331 | `    )` |
| 332 | `    assert response.status_code == 403` |
| 333 | `    assert response.json()["detail"] == "Cross-site request rejected"` |
| 334 | `` |
| 335 | `    # Rejected request must not clear the session.` |
| 336 | `    me = await client.get("/api/v1/auth/me")` |
| 337 | `    assert me.status_code == 200` |
| 338 | `` |
| 339 | `` |
| 340 | `@pytest.mark.asyncio` |
| 341 | `async def test_google_flow_creates_account_and_persists_session(` |
| 342 | `    client, google_boundary` |
| 343 | `):` |
| 344 | `    state, _query, nonce = await start_google_login(client)` |
| 345 | `` |
| 346 | `    response = await finish_google_login(client, state)` |
| 347 | `` |
| 348 | `    assert response.status_code == 303` |
| 349 | `    assert response.headers["location"] == (` |
| 350 | `        f"{FRONTEND_URL}/auth/callback?next=/dashboard"` |
| 351 | `    )` |
| 352 | `    assert google_boundary.exchange_calls == 1` |
| 353 | `    assert google_boundary.verify_calls == 1` |
| 354 | `    assert google_boundary.last_nonce == nonce` |
| 355 | `    assert client.cookies.get(OAUTH_STATE_COOKIE_NAME) is None` |
| 356 | `` |
| 357 | `    headers = set_cookie_headers(response)` |
| 358 | `    assert ACCESS_COOKIE_NAME in headers` |
| 359 | `    assert REFRESH_COOKIE_NAME in headers` |
| 360 | `    assert "httponly" in headers` |
| 361 | `` |
| 362 | `    me = await client.get("/api/v1/auth/me")` |
| 363 | `    assert me.status_code == 200` |
| 364 | `    profile = me.json()` |
| 365 | `    assert profile["email"] == "google.user@example.com"` |
| 366 | `    assert profile["full_name"] == "Google User"` |
| 367 | `    assert profile["avatar_url"] == "https://example.com/avatar.png"` |
| 368 | `    assert profile["auth_provider"] == "google"` |
| 369 | `    assert profile["is_verified"] is True` |
| 370 | `` |
| 371 | `    user = await fetch_user("google.user@example.com")` |
| 372 | `    assert user is not None` |
| 373 | `    assert user.google_id == "google-sub-default"` |
| 374 | `    assert user.hashed_password is None` |
| 375 | `    assert user.auth_provider == "google"` |
| 376 | `    assert user.avatar_url == "https://example.com/avatar.png"` |
| 377 | `    assert user.last_login_at is not None` |
| 378 | `` |
| 379 | `    sessions = await fetch_sessions(user.id)` |
| 380 | `    assert len(sessions) == 1` |
| 381 | `    assert sessions[0].refresh_token_hash == hash_token(` |
| 382 | `        client.cookies.get(REFRESH_COOKIE_NAME)` |
| 383 | `    )` |
| 384 | `` |
| 385 | `` |
| 386 | `@pytest.mark.asyncio` |
| 387 | `async def test_google_second_login_reuses_account(client, google_boundary):` |
| 388 | `    state, _, _ = await start_google_login(client)` |
| 389 | `    first = await finish_google_login(client, state)` |
| 390 | `    assert first.status_code == 303` |
| 391 | `` |
| 392 | `    user = await fetch_user("google.user@example.com")` |
| 393 | `    assert user is not None` |
| 394 | `    user_id = user.id` |
| 395 | `    assert await count_users() == 1` |
| 396 | `` |
| 397 | `    client.cookies.clear()` |
| 398 | `    state, _, _ = await start_google_login(client, next_path="/resumes")` |
| 399 | `    second = await finish_google_login(client, state)` |
| 400 | `` |
| 401 | `    assert second.status_code == 303` |
| 402 | `    assert second.headers["location"] == (` |
| 403 | `        f"{FRONTEND_URL}/auth/callback?next=/resumes"` |
| 404 | `    )` |
| 405 | `    assert google_boundary.exchange_calls == 2` |
| 406 | `    assert await count_users() == 1` |
| 407 | `` |
| 408 | `    me = await client.get("/api/v1/auth/me")` |
| 409 | `    assert me.status_code == 200` |
| 410 | `    assert me.json()["id"] == user_id` |
| 411 | `` |
| 412 | `` |
| 413 | `@pytest.mark.asyncio` |
| 414 | `async def test_google_links_existing_local_account_after_verified_email(` |
| 415 | `    client, google_boundary` |
| 416 | `):` |
| 417 | `    await register(client)` |
| 418 | `    local_user = await fetch_user("new.user@example.com")` |
| 419 | `    assert local_user is not None` |
| 420 | `    local_user_id = local_user.id` |
| 421 | `` |
| 422 | `    client.cookies.clear()` |
| 423 | `    google_boundary.claims = make_google_claims(` |
| 424 | `        sub="google-linked-sub",` |
| 425 | `        email="New.User@Example.com",` |
| 426 | `        name="Google Name",` |
| 427 | `        picture="https://example.com/linked.png",` |
| 428 | `    )` |
| 429 | `` |
| 430 | `    state, _, _ = await start_google_login(client)` |
| 431 | `    response = await finish_google_login(client, state)` |
| 432 | `    assert response.status_code == 303` |
| 433 | `    assert "error=" not in response.headers["location"]` |
| 434 | `` |
| 435 | `    user = await fetch_user("new.user@example.com")` |
| 436 | `    assert user is not None` |
| 437 | `    assert user.id == local_user_id` |
| 438 | `    assert await count_users() == 1` |
| 439 | `    assert user.google_id == "google-linked-sub"` |
| 440 | `    assert user.full_name == "Google Name"` |
| 441 | `    assert user.avatar_url == "https://example.com/linked.png"` |
| 442 | `    assert user.is_verified is True` |
| 443 | `` |
| 444 | `    me = await client.get("/api/v1/auth/me")` |
| 445 | `    assert me.status_code == 200` |
| 446 | `    assert me.json()["id"] == local_user_id` |
| 447 | `    assert me.json()["email"] == "new.user@example.com"` |
| 448 | `` |
| 449 | `` |
| 450 | `@pytest.mark.asyncio` |
| 451 | `async def test_google_rejects_conflicting_google_id_for_same_email(` |
| 452 | `    client, google_boundary` |
| 453 | `):` |
| 454 | `    google_boundary.claims = make_google_claims(` |
| 455 | `        sub="google-sub-first", email="conflict.user@example.com"` |
| 456 | `    )` |
| 457 | `    state, _, _ = await start_google_login(client)` |
| 458 | `    first = await finish_google_login(client, state)` |
| 459 | `    assert first.status_code == 303` |
| 460 | `` |
| 461 | `    user = await fetch_user("conflict.user@example.com")` |
| 462 | `    assert user is not None` |
| 463 | `    original_google_id = user.google_id` |
| 464 | `    original_sessions = len(await fetch_sessions(user.id))` |
| 465 | `` |
| 466 | `    client.cookies.clear()` |
| 467 | `    google_boundary.claims = make_google_claims(` |
| 468 | `        sub="google-sub-second", email="conflict.user@example.com"` |
| 469 | `    )` |
| 470 | `    state, _, _ = await start_google_login(client)` |
| 471 | `    response = await finish_google_login(client, state)` |
| 472 | `` |
| 473 | `    assert response.status_code == 303` |
| 474 | `    assert response.headers["location"].startswith(` |
| 475 | `        f"{FRONTEND_URL}/login?error=google_account_conflict"` |
| 476 | `    )` |
| 477 | `` |
| 478 | `    user = await fetch_user("conflict.user@example.com")` |
| 479 | `    assert user is not None` |
| 480 | `    assert user.google_id == original_google_id` |
| 481 | `    assert await count_users() == 1` |
| 482 | `    assert len(await fetch_sessions(user.id)) == original_sessions` |
| 483 | `    assert ACCESS_COOKIE_NAME not in set_cookie_headers(response)` |
| 484 | `` |
| 485 | `` |
| 486 | `@pytest.mark.asyncio` |
| 487 | `async def test_google_rejects_unverified_email_claim(client, google_boundary):` |
| 488 | `    google_boundary.claims = make_google_claims(email_verified=False)` |
| 489 | `` |
| 490 | `    state, _, _ = await start_google_login(client)` |
| 491 | `    response = await finish_google_login(client, state)` |
| 492 | `` |
| 493 | `    assert response.status_code == 303` |
| 494 | `    assert response.headers["location"].startswith(` |
| 495 | `        f"{FRONTEND_URL}/login?error=google_email_unverified"` |
| 496 | `    )` |
| 497 | `    assert await count_users() == 0` |
| 498 | `    assert ACCESS_COOKIE_NAME not in set_cookie_headers(response)` |
| 499 | `` |
| 500 | `` |
| 501 | `@pytest.mark.asyncio` |
| 502 | `async def test_google_callback_handles_user_cancellation(client):` |
| 503 | `    response = await client.get(` |
| 504 | `        "/api/v1/auth/google/callback",` |
| 505 | `        params={"error": "access_denied", "state": "anything"},` |
| 506 | `        follow_redirects=False,` |
| 507 | `    )` |
| 508 | `` |
| 509 | `    assert response.status_code == 303` |
| 510 | `    assert response.headers["location"].startswith(` |
| 511 | `        f"{FRONTEND_URL}/login?error=google_cancelled"` |
| 512 | `    )` |
| 513 | `` |
| 514 | `` |
| 515 | `@pytest.mark.asyncio` |
| 516 | `async def test_google_callback_rejects_missing_state_cookie(client):` |
| 517 | `    state, _, _ = await start_google_login(client)` |
| 518 | `    client.cookies.delete(OAUTH_STATE_COOKIE_NAME)` |
| 519 | `` |
| 520 | `    response = await finish_google_login(client, state)` |
| 521 | `` |
| 522 | `    assert response.status_code == 303` |
| 523 | `    assert response.headers["location"].startswith(` |
| 524 | `        f"{FRONTEND_URL}/login?error=invalid_state"` |
| 525 | `    )` |
| 526 | `` |
| 527 | `` |
| 528 | `@pytest.mark.asyncio` |
| 529 | `async def test_google_callback_rejects_state_mismatch(client):` |
| 530 | `    await start_google_login(client)` |
| 531 | `` |
| 532 | `    response = await finish_google_login(client, "attacker-controlled-state")` |
| 533 | `` |
| 534 | `    assert response.status_code == 303` |
| 535 | `    assert response.headers["location"].startswith(` |
| 536 | `        f"{FRONTEND_URL}/login?error=invalid_state"` |
| 537 | `    )` |
| 538 | `` |
| 539 | `` |
| 540 | `@pytest.mark.asyncio` |
| 541 | `async def test_google_callback_requires_code_and_state(client):` |
| 542 | `    response = await client.get(` |
| 543 | `        "/api/v1/auth/google/callback", follow_redirects=False` |
| 544 | `    )` |
| 545 | `` |
| 546 | `    assert response.status_code == 303` |
| 547 | `    assert response.headers["location"].startswith(` |
| 548 | `        f"{FRONTEND_URL}/login?error=invalid_state"` |
| 549 | `    )` |
| 550 | `` |
| 551 | `` |
| 552 | `@pytest.mark.asyncio` |
| 553 | `async def test_google_callback_replay_is_rejected(client, google_boundary):` |
| 554 | `    state, _, _ = await start_google_login(client)` |
| 555 | `    first = await finish_google_login(client, state)` |
| 556 | `    assert first.status_code == 303` |
| 557 | `` |
| 558 | `    user = await fetch_user("google.user@example.com")` |
| 559 | `    assert user is not None` |
| 560 | `    sessions_after_first = len(await fetch_sessions(user.id))` |
| 561 | `` |
| 562 | `    # Re-attach the state cookie as if an attacker replayed the callback URL.` |
| 563 | `    client.cookies.set(` |
| 564 | `        OAUTH_STATE_COOKIE_NAME,` |
| 565 | `        state,` |
| 566 | `        domain="test",` |
| 567 | `        path="/api/v1/auth/google",` |
| 568 | `    )` |
| 569 | `    replay = await finish_google_login(client, state)` |
| 570 | `` |
| 571 | `    assert replay.status_code == 303` |
| 572 | `    assert replay.headers["location"].startswith(` |
| 573 | `        f"{FRONTEND_URL}/login?error=invalid_state"` |
| 574 | `    )` |
| 575 | `    assert len(await fetch_sessions(user.id)) == sessions_after_first` |
| 576 | `` |
| 577 | `` |
| 578 | `@pytest.mark.asyncio` |
| 579 | `async def test_oauth_state_is_single_use(fake_redis):` |
| 580 | `    await save_oauth_state(` |
| 581 | `        "state-token",` |
| 582 | `        {"code_verifier": "verifier", "nonce": "nonce", "next_path": "/"},` |
| 583 | `    )` |
| 584 | `` |
| 585 | `    assert await consume_oauth_state("state-token") == {` |
| 586 | `        "code_verifier": "verifier",` |
| 587 | `        "nonce": "nonce",` |
| 588 | `        "next_path": "/",` |
| 589 | `    }` |
| 590 | `    assert await consume_oauth_state("state-token") is None` |
| 591 | `` |
| 592 | `` |
| 593 | `@pytest.mark.asyncio` |
| 594 | `async def test_google_login_redirects_when_not_configured(client, monkeypatch):` |
| 595 | `    from src.core.config import settings` |
| 596 | `` |
| 597 | `    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "")` |
| 598 | `` |
| 599 | `    response = await client.get(` |
| 600 | `        "/api/v1/auth/google/login", follow_redirects=False` |
| 601 | `    )` |
| 602 | `` |
| 603 | `    assert response.status_code == 303` |
| 604 | `    assert response.headers["location"].startswith(` |
| 605 | `        f"{FRONTEND_URL}/login?error=google_not_configured"` |
| 606 | `    )` |
| 607 | `    assert client.cookies.get(OAUTH_STATE_COOKIE_NAME) is None` |
| 608 | `` |
| 609 | `` |
| 610 | `@pytest.mark.asyncio` |
| 611 | `async def test_google_only_account_cannot_use_password_login(client):` |
| 612 | `    state, _, _ = await start_google_login(client)` |
| 613 | `    response = await finish_google_login(client, state)` |
| 614 | `    assert response.status_code == 303` |
| 615 | `` |
| 616 | `    client.cookies.clear()` |
| 617 | `    login = await client.post(` |
| 618 | `        "/api/v1/auth/login",` |
| 619 | `        json={` |
| 620 | `            "email": "google.user@example.com",` |
| 621 | `            "password": "any-password",` |
| 622 | `        },` |
| 623 | `    )` |
| 624 | `    assert login.status_code == 401` |

## 7. Variables and Data Structures

Variables, parameters, typed state, JSX props, Pydantic fields, or SQLAlchemy fields appear in the numbered source map. Read the declaration and the surrounding control flow together.

## 8. Input and Output

- Inputs may include HTTP data, user actions, state dictionaries, database entities, provider responses, or code strings.
- Outputs may include rendered UI, Pydantic/JSON responses, database mutations, graph state, Docker results, or logs.
- Exact input/output names are identified in the source map and symbol table.

## 9. Logic and Algorithms

Follow the source top-down:

1. declarations/imports establish dependencies;
2. functions/classes define behavior;
3. conditionals and loops implement decisions;
4. calls update database/AI/voice/UI state;
5. returned values become route responses or component output.

## 10. Execution Flow

Trace calls into this file from a route, page, graph, LiveKit session, or test. In frontend files, export a component/function and use it from an importing module. In backend files, FastAPI, LangGraph, or SQLAlchemy calls may invoke it.

## 11. Dependencies on Other Files

The import/dependency table is the direct evidence. Remove or change a dependency only after checking callers and circular imports.

## 12. Contribution to the Complete Project

This source unit supplies a verified implementation responsibility. It is not a standalone feature by itself; it participates in the higher-level flow described in sections 5, 7, 8, 11, and 12.

## 13. Practical Example

Use the source in context: start the relevant route/page/graph step, provide valid input, and observe the output or persisted state named in this file.

Example debugging procedure:

1. set breakpoints at its first and last meaningful lines;
2. inspect actual input;
3. step through branch decisions;
4. inspect state after the call;
5. confirm the resulting response or UI.

## 14. Possible Viva Questions

- What is the purpose of this file?
- Which system component owns this responsibility?
- Which symbols in this file are most important?
- What input does it receive?
- What output or side effect does it produce?
- Which other files does it depend on?
- What would break if this file were removed?
- What would happen if one of its external dependencies failed?
- How would you test this file?

## 15. Modification Impact

- **Remove the file:** imports or route/component registration can fail immediately.
- **Change function behavior:** callers may receive wrong state, UI, or API output.
- **Change types/schema:** Pydantic or TypeScript consumers may validate differently.
- **Change external calls:** latency, fallback, credentials, and error handling change.
- **Change persistence:** database and state conversion may become inconsistent.
