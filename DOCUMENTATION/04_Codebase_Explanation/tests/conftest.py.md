# File: `tests/conftest.py`

## 1. File Path

- Repository path: `tests/conftest.py`
- Source file line count: 202

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 8 | `from __future__ import annotations` |
| 10 | `import atexit` |
| 11 | `import os` |
| 12 | `import shutil` |
| 13 | `import tempfile` |
| 14 | `from datetime import UTC, datetime, timedelta` |
| 15 | `from pathlib import Path` |
| 17 | `import pytest` |
| 18 | `import pytest_asyncio` |
| 47 | `from fastapi import FastAPI` |
| 48 | `from fastapi.middleware.cors import CORSMiddleware` |
| 49 | `from httpx import ASGITransport, AsyncClient` |
| 51 | `import src.models` |
| 52 | `from src.api.v1.endpoints import auth as auth_endpoints` |
| 53 | `from src.core.config import settings` |
| 54 | `from src.core.database import Base, engine` |
| 55 | `from src.core.middleware import OriginCheckMiddleware` |
| 113 | `from fakeredis.aioredis import FakeRedis` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 64 | Function | `_cleanup_temp_dir` |
| 74 | Function | `build_test_app` |
| 97 | Function | `anyio_backend` |
| 102 | Async function | `reset_database` |
| 111 | Async function | `fake_redis` |
| 117 | Async function | `_get_fake_redis` |
| 129 | Async function | `client` |
| 139 | Function | `make_google_claims` |
| 161 | Class | `GoogleBoundary` |
| 164 | Function | `__init__` |
| 172 | Async function | `exchange_code_for_tokens` |
| 180 | Function | `verify_google_id_token` |
| 190 | Function | `google_boundary` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Shared test configuration.` |
| 2 | `` |
| 3 | `Tests run against a real SQLite database and the real FastAPI auth router.` |
| 4 | `Only the external Google network calls and Redis are mocked, at their` |
| 5 | `boundaries, so application auth logic is exercised end to end.` |
| 6 | `"""` |
| 7 | `` |
| 8 | `from __future__ import annotations` |
| 9 | `` |
| 10 | `import atexit` |
| 11 | `import os` |
| 12 | `import shutil` |
| 13 | `import tempfile` |
| 14 | `from datetime import UTC, datetime, timedelta` |
| 15 | `from pathlib import Path` |
| 16 | `` |
| 17 | `import pytest` |
| 18 | `import pytest_asyncio` |
| 19 | `` |
| 20 | `# Configure settings before any application module is imported.` |
| 21 | `TEST_TEMP_DIR = Path(tempfile.mkdtemp(prefix="interviewai-auth-tests-"))` |
| 22 | `DATABASE_PATH = TEST_TEMP_DIR / "test.db"` |
| 23 | `` |
| 24 | `os.environ.update(` |
| 25 | `    {` |
| 26 | `        "ENVIRONMENT": "test",` |
| 27 | `        "LOG_LEVEL": "WARNING",` |
| 28 | `        "DATABASE_URL": f"sqlite+aiosqlite:///{DATABASE_PATH.as_posix()}",` |
| 29 | `        "REDIS_URL": "redis://localhost:6379/15",` |
| 30 | `        "SECRET_KEY": "test-secret-key-do-not-use-in-production",` |
| 31 | `        "ALGORITHM": "HS256",` |
| 32 | `        "ACCESS_TOKEN_EXPIRE_MINUTES": "30",` |
| 33 | `        "REFRESH_TOKEN_EXPIRE_DAYS": "7",` |
| 34 | `        "OAUTH_STATE_EXPIRE_MINUTES": "10",` |
| 35 | `        "FRONTEND_URL": "http://localhost:3001",` |
| 36 | `        "CORS_ORIGINS": "http://localhost:3001",` |
| 37 | `        "COOKIE_SECURE": "false",` |
| 38 | `        "COOKIE_SAMESITE": "lax",` |
| 39 | `        "GOOGLE_CLIENT_ID": "test-client.apps.googleusercontent.com",` |
| 40 | `        "GOOGLE_CLIENT_SECRET": "test-google-client-secret",` |
| 41 | `        "GOOGLE_REDIRECT_URI": (` |
| 42 | `            "http://localhost:8003/api/v1/auth/google/callback"` |
| 43 | `        ),` |
| 44 | `    }` |
| 45 | `)` |
| 46 | `` |
| 47 | `from fastapi import FastAPI` |
| 48 | `from fastapi.middleware.cors import CORSMiddleware` |
| 49 | `from httpx import ASGITransport, AsyncClient` |
| 50 | `` |
| 51 | `import src.models  # noqa: F401  (register all SQLAlchemy models)` |
| 52 | `from src.api.v1.endpoints import auth as auth_endpoints` |
| 53 | `from src.core.config import settings` |
| 54 | `from src.core.database import Base, engine` |
| 55 | `from src.core.middleware import OriginCheckMiddleware` |
| 56 | `` |
| 57 | `TEST_ORIGIN = "http://localhost:3001"` |
| 58 | `FRONTEND_URL = "http://localhost:3001"` |
| 59 | `ACCESS_COOKIE_NAME = "interviewai_access_token"` |
| 60 | `REFRESH_COOKIE_NAME = "interviewai_refresh_token"` |
| 61 | `OAUTH_STATE_COOKIE_NAME = "interviewai_oauth_state"` |
| 62 | `` |
| 63 | `` |
| 64 | `def _cleanup_temp_dir() -&gt; None:` |
| 65 | `    try:` |
| 66 | `        shutil.rmtree(TEST_TEMP_DIR, ignore_errors=True)` |
| 67 | `    except OSError:` |
| 68 | `        pass` |
| 69 | `` |
| 70 | `` |
| 71 | `atexit.register(_cleanup_temp_dir)` |
| 72 | `` |
| 73 | `` |
| 74 | `def build_test_app() -&gt; FastAPI:` |
| 75 | `    """Build the auth-only app used by the tests."""` |
| 76 | `    test_app = FastAPI()` |
| 77 | `` |
| 78 | `    test_app.add_middleware(OriginCheckMiddleware)` |
| 79 | `    test_app.add_middleware(` |
| 80 | `        CORSMiddleware,` |
| 81 | `        allow_origins=settings.allowed_origins,` |
| 82 | `        allow_credentials=True,` |
| 83 | `        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],` |
| 84 | `        allow_headers=["*"],` |
| 85 | `    )` |
| 86 | `` |
| 87 | `    test_app.include_router(` |
| 88 | `        auth_endpoints.router, prefix="/api/v1/auth", tags=["authentication"]` |
| 89 | `    )` |
| 90 | `    return test_app` |
| 91 | `` |
| 92 | `` |
| 93 | `app = build_test_app()` |
| 94 | `` |
| 95 | `` |
| 96 | `@pytest.fixture` |
| 97 | `def anyio_backend() -&gt; str:` |
| 98 | `    return "asyncio"` |
| 99 | `` |
| 100 | `` |
| 101 | `@pytest_asyncio.fixture(autouse=True)` |
| 102 | `async def reset_database():` |
| 103 | `    """Give every test a clean schema and no leftover rows."""` |
| 104 | `    async with engine.begin() as conn:` |
| 105 | `        await conn.run_sync(Base.metadata.drop_all)` |
| 106 | `        await conn.run_sync(Base.metadata.create_all)` |
| 107 | `    yield` |
| 108 | `` |
| 109 | `` |
| 110 | `@pytest_asyncio.fixture(autouse=True)` |
| 111 | `async def fake_redis(monkeypatch):` |
| 112 | `    """Replace the Redis boundary with an in-process Redis implementation."""` |
| 113 | `    from fakeredis.aioredis import FakeRedis` |
| 114 | `` |
| 115 | `    fake = FakeRedis(decode_responses=True)` |
| 116 | `` |
| 117 | `    async def _get_fake_redis():` |
| 118 | `        return fake` |
| 119 | `` |
| 120 | `    monkeypatch.setattr(` |
| 121 | `        "src.services.auth.oauth_state.get_redis", _get_fake_redis` |
| 122 | `    )` |
| 123 | `    yield fake` |
| 124 | `    await fake.flushall()` |
| 125 | `    await fake.aclose()` |
| 126 | `` |
| 127 | `` |
| 128 | `@pytest_asyncio.fixture` |
| 129 | `async def client():` |
| 130 | `    transport = ASGITransport(app=app)` |
| 131 | `    async with AsyncClient(` |
| 132 | `        transport=transport,` |
| 133 | `        base_url="http://test",` |
| 134 | `        headers={"Origin": TEST_ORIGIN},` |
| 135 | `    ) as test_client:` |
| 136 | `        yield test_client` |
| 137 | `` |
| 138 | `` |
| 139 | `def make_google_claims(**overrides) -&gt; dict:` |
| 140 | `    """Return trusted claims shaped like Google's verified ID token."""` |
| 141 | `    now = datetime.now(UTC)` |
| 142 | `    claims = {` |
| 143 | `        "iss": "https://accounts.google.com",` |
| 144 | `        "aud": settings.GOOGLE_CLIENT_ID,` |
| 145 | `        "azp": settings.GOOGLE_CLIENT_ID,` |
| 146 | `        "sub": "google-sub-default",` |
| 147 | `        "email": "google.user@example.com",` |
| 148 | `        "email_verified": True,` |
| 149 | `        "name": "Google User",` |
| 150 | `        "given_name": "Google",` |
| 151 | `        "family_name": "User",` |
| 152 | `        "picture": "https://example.com/avatar.png",` |
| 153 | `        "iat": int(now.timestamp()),` |
| 154 | `        "exp": int((now + timedelta(hours=1)).timestamp()),` |
| 155 | `        "nonce": "test-nonce",` |
| 156 | `    }` |
| 157 | `    claims.update(overrides)` |
| 158 | `    return claims` |
| 159 | `` |
| 160 | `` |
| 161 | `class GoogleBoundary:` |
| 162 | `    """Replace the Google token exchange and signature verification network."""` |
| 163 | `` |
| 164 | `    def __init__(self, claims: dict \| None = None) -&gt; None:` |
| 165 | `        self.claims = claims or make_google_claims()` |
| 166 | `        self.exchange_calls = 0` |
| 167 | `        self.verify_calls = 0` |
| 168 | `        self.last_nonce: str \| None = None` |
| 169 | `        self.verify_error: Exception \| None = None` |
| 170 | `        self.exchange_error: Exception \| None = None` |
| 171 | `` |
| 172 | `    async def exchange_code_for_tokens(self, code: str, code_verifier: str):` |
| 173 | `        self.exchange_calls += 1` |
| 174 | `        assert code == "test-authorization-code"` |
| 175 | `        assert code_verifier` |
| 176 | `        if self.exchange_error:` |
| 177 | `            raise self.exchange_error` |
| 178 | `        return {"id_token": "test-id-token", "access_token": "unused"}` |
| 179 | `` |
| 180 | `    def verify_google_id_token(self, raw_id_token: str, expected_nonce: str):` |
| 181 | `        self.verify_calls += 1` |
| 182 | `        assert raw_id_token == "test-id-token"` |
| 183 | `        self.last_nonce = expected_nonce` |
| 184 | `        if self.verify_error:` |
| 185 | `            raise self.verify_error` |
| 186 | `        return dict(self.claims)` |
| 187 | `` |
| 188 | `` |
| 189 | `@pytest.fixture` |
| 190 | `def google_boundary(monkeypatch) -&gt; GoogleBoundary:` |
| 191 | `    boundary = GoogleBoundary()` |
| 192 | `    monkeypatch.setattr(` |
| 193 | `        auth_endpoints,` |
| 194 | `        "exchange_code_for_tokens",` |
| 195 | `        boundary.exchange_code_for_tokens,` |
| 196 | `    )` |
| 197 | `    monkeypatch.setattr(` |
| 198 | `        auth_endpoints,` |
| 199 | `        "verify_google_id_token",` |
| 200 | `        boundary.verify_google_id_token,` |
| 201 | `    )` |
| 202 | `    return boundary` |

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
