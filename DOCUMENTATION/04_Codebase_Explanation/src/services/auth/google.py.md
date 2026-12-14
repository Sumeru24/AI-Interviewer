# File: `src/services/auth/google.py`

## 1. File Path

- Repository path: `src/services/auth/google.py`
- Source file line count: 299

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from __future__ import annotations` |
| 5 | `import base64` |
| 6 | `import hashlib` |
| 7 | `import secrets` |
| 8 | `from datetime import UTC, datetime` |
| 9 | `from urllib.parse import urlencode, urlparse` |
| 11 | `import httpx` |
| 12 | `from google.auth.transport import requests as google_requests` |
| 13 | `from google.oauth2 import id_token as google_id_token` |
| 14 | `from sqlalchemy import func, select` |
| 15 | `from sqlalchemy.exc import IntegrityError` |
| 16 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 18 | `from src.core.config import settings` |
| 19 | `from src.models.user import User` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 28 | Class | `GoogleAuthError` |
| 34 | Class | `GoogleConfigurationError` |
| 38 | Class | `GoogleOAuthExchangeError` |
| 42 | Class | `GoogleTokenError` |
| 46 | Class | `GoogleEmailUnverifiedError` |
| 50 | Class | `GoogleAccountConflictError` |
| 54 | Class | `GoogleAccountInactiveError` |
| 58 | Function | `generate_pkce_pair` |
| 66 | Function | `build_authorization_url` |
| 88 | Async function | `exchange_code_for_tokens` |
| 125 | Function | `verify_google_id_token` |
| 183 | Function | `_normalized_email` |
| 190 | Function | `_safe_picture_url` |
| 203 | Function | `_apply_google_profile` |
| 229 | Async function | `_find_existing_user` |
| 243 | Async function | `get_or_create_google_user` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Google OAuth 2.0 / OpenID Connect helpers."""` |
| 2 | `` |
| 3 | `from __future__ import annotations` |
| 4 | `` |
| 5 | `import base64` |
| 6 | `import hashlib` |
| 7 | `import secrets` |
| 8 | `from datetime import UTC, datetime` |
| 9 | `from urllib.parse import urlencode, urlparse` |
| 10 | `` |
| 11 | `import httpx` |
| 12 | `from google.auth.transport import requests as google_requests` |
| 13 | `from google.oauth2 import id_token as google_id_token` |
| 14 | `from sqlalchemy import func, select` |
| 15 | `from sqlalchemy.exc import IntegrityError` |
| 16 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 17 | `` |
| 18 | `from src.core.config import settings` |
| 19 | `from src.models.user import User` |
| 20 | `` |
| 21 | `GOOGLE_AUTHORIZATION_URL = "https://accounts.google.com/o/oauth2/v2/auth"` |
| 22 | `GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"` |
| 23 | `GOOGLE_SCOPES = "openid email profile"` |
| 24 | `GOOGLE_ISSUERS = {"accounts.google.com", "https://accounts.google.com"}` |
| 25 | `TOKEN_CLOCK_SKEW_SECONDS = 10` |
| 26 | `` |
| 27 | `` |
| 28 | `class GoogleAuthError(Exception):` |
| 29 | `    """Base error with a safe, user-facing code."""` |
| 30 | `` |
| 31 | `    code = "google_failed"` |
| 32 | `` |
| 33 | `` |
| 34 | `class GoogleConfigurationError(GoogleAuthError):` |
| 35 | `    code = "google_not_configured"` |
| 36 | `` |
| 37 | `` |
| 38 | `class GoogleOAuthExchangeError(GoogleAuthError):` |
| 39 | `    code = "google_failed"` |
| 40 | `` |
| 41 | `` |
| 42 | `class GoogleTokenError(GoogleAuthError):` |
| 43 | `    code = "google_failed"` |
| 44 | `` |
| 45 | `` |
| 46 | `class GoogleEmailUnverifiedError(GoogleAuthError):` |
| 47 | `    code = "google_email_unverified"` |
| 48 | `` |
| 49 | `` |
| 50 | `class GoogleAccountConflictError(GoogleAuthError):` |
| 51 | `    code = "google_account_conflict"` |
| 52 | `` |
| 53 | `` |
| 54 | `class GoogleAccountInactiveError(GoogleAuthError):` |
| 55 | `    code = "account_inactive"` |
| 56 | `` |
| 57 | `` |
| 58 | `def generate_pkce_pair() -&gt; tuple[str, str]:` |
| 59 | `    """Return a PKCE code verifier and its S256 challenge."""` |
| 60 | `    code_verifier = secrets.token_urlsafe(64)` |
| 61 | `    digest = hashlib.sha256(code_verifier.encode("ascii")).digest()` |
| 62 | `    code_challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")` |
| 63 | `    return code_verifier, code_challenge` |
| 64 | `` |
| 65 | `` |
| 66 | `def build_authorization_url(` |
| 67 | `    state: str, nonce: str, code_challenge: str` |
| 68 | `) -&gt; str:` |
| 69 | `    if not settings.google_oauth_configured:` |
| 70 | `        raise GoogleConfigurationError("Google OAuth is not configured")` |
| 71 | `` |
| 72 | `    params = {` |
| 73 | `        "client_id": settings.GOOGLE_CLIENT_ID,` |
| 74 | `        "redirect_uri": settings.GOOGLE_REDIRECT_URI,` |
| 75 | `        "response_type": "code",` |
| 76 | `        "scope": GOOGLE_SCOPES,` |
| 77 | `        "state": state,` |
| 78 | `        "nonce": nonce,` |
| 79 | `        "code_challenge": code_challenge,` |
| 80 | `        "code_challenge_method": "S256",` |
| 81 | `        "prompt": "select_account",` |
| 82 | `        "access_type": "online",` |
| 83 | `        "include_granted_scopes": "true",` |
| 84 | `    }` |
| 85 | `    return f"{GOOGLE_AUTHORIZATION_URL}?{urlencode(params)}"` |
| 86 | `` |
| 87 | `` |
| 88 | `async def exchange_code_for_tokens(` |
| 89 | `    code: str, code_verifier: str` |
| 90 | `) -&gt; dict:` |
| 91 | `    """Exchange a single-use authorization code for Google tokens."""` |
| 92 | `    if not settings.google_oauth_configured:` |
| 93 | `        raise GoogleConfigurationError("Google OAuth is not configured")` |
| 94 | `` |
| 95 | `    payload = {` |
| 96 | `        "code": code,` |
| 97 | `        "client_id": settings.GOOGLE_CLIENT_ID,` |
| 98 | `        "client_secret": settings.GOOGLE_CLIENT_SECRET,` |
| 99 | `        "redirect_uri": settings.GOOGLE_REDIRECT_URI,` |
| 100 | `        "grant_type": "authorization_code",` |
| 101 | `        "code_verifier": code_verifier,` |
| 102 | `    }` |
| 103 | `` |
| 104 | `    try:` |
| 105 | `        async with httpx.AsyncClient(timeout=10.0) as client:` |
| 106 | `            response = await client.post(GOOGLE_TOKEN_URL, data=payload)` |
| 107 | `    except httpx.HTTPError as exc:` |
| 108 | `        raise GoogleOAuthExchangeError("Google token exchange failed") from exc` |
| 109 | `` |
| 110 | `    if response.status_code != 200:` |
| 111 | `        # Do not log the response body: it can contain sensitive OAuth data.` |
| 112 | `        raise GoogleOAuthExchangeError("Google token exchange failed")` |
| 113 | `` |
| 114 | `    try:` |
| 115 | `        data = response.json()` |
| 116 | `    except ValueError as exc:` |
| 117 | `        raise GoogleOAuthExchangeError("Google returned an invalid response") from exc` |
| 118 | `` |
| 119 | `    if not isinstance(data, dict) or not data.get("id_token"):` |
| 120 | `        raise GoogleOAuthExchangeError("Google did not return an ID token")` |
| 121 | `` |
| 122 | `    return data` |
| 123 | `` |
| 124 | `` |
| 125 | `def verify_google_id_token(raw_id_token: str, expected_nonce: str) -&gt; dict:` |
| 126 | `    """Verify a Google ID token and return its trusted claims.` |
| 127 | `` |
| 128 | `    google-auth validates the signature, issuer, audience, and expiration.` |
| 129 | `    Additional checks below cover nonce binding, verified email, and the` |
| 130 | `    authorized-party claim.` |
| 131 | `    """` |
| 132 | `    if not settings.google_oauth_configured:` |
| 133 | `        raise GoogleConfigurationError("Google OAuth is not configured")` |
| 134 | `` |
| 135 | `    try:` |
| 136 | `        claims = google_id_token.verify_oauth2_token(` |
| 137 | `            raw_id_token,` |
| 138 | `            google_requests.Request(),` |
| 139 | `            settings.GOOGLE_CLIENT_ID,` |
| 140 | `            clock_skew=TOKEN_CLOCK_SKEW_SECONDS,` |
| 141 | `        )` |
| 142 | `    except Exception as exc:` |
| 143 | `        raise GoogleTokenError("Google ID token verification failed") from exc` |
| 144 | `` |
| 145 | `    issuer = claims.get("iss")` |
| 146 | `    if issuer not in GOOGLE_ISSUERS:` |
| 147 | `        raise GoogleTokenError("Invalid Google token issuer")` |
| 148 | `` |
| 149 | `    audience = claims.get("aud")` |
| 150 | `    if audience != settings.GOOGLE_CLIENT_ID:` |
| 151 | `        raise GoogleTokenError("Invalid Google token audience")` |
| 152 | `` |
| 153 | `    authorized_party = claims.get("azp")` |
| 154 | `    if authorized_party and authorized_party != settings.GOOGLE_CLIENT_ID:` |
| 155 | `        raise GoogleTokenError("Invalid Google token authorized party")` |
| 156 | `` |
| 157 | `    expiration = claims.get("exp")` |
| 158 | `    now = datetime.now(UTC).timestamp()` |
| 159 | `    if not isinstance(expiration, (int, float)) or expiration &lt;= (` |
| 160 | `        now - TOKEN_CLOCK_SKEW_SECONDS` |
| 161 | `    ):` |
| 162 | `        raise GoogleTokenError("Google ID token has expired")` |
| 163 | `` |
| 164 | `    token_nonce = claims.get("nonce")` |
| 165 | `    if not isinstance(token_nonce, str) or not secrets.compare_digest(` |
| 166 | `        token_nonce, expected_nonce` |
| 167 | `    ):` |
| 168 | `        raise GoogleTokenError("Google ID token nonce mismatch")` |
| 169 | `` |
| 170 | `    if claims.get("email_verified") is not True:` |
| 171 | `        raise GoogleEmailUnverifiedError("Google email is not verified")` |
| 172 | `` |
| 173 | `    subject = claims.get("sub")` |
| 174 | `    email = claims.get("email")` |
| 175 | `    if not isinstance(subject, str) or not subject:` |
| 176 | `        raise GoogleTokenError("Google token has no subject")` |
| 177 | `    if not isinstance(email, str) or not email.strip():` |
| 178 | `        raise GoogleTokenError("Google token has no email")` |
| 179 | `` |
| 180 | `    return claims` |
| 181 | `` |
| 182 | `` |
| 183 | `def _normalized_email(claims: dict) -&gt; str:` |
| 184 | `    email = claims.get("email")` |
| 185 | `    if not isinstance(email, str) or not email.strip():` |
| 186 | `        raise GoogleTokenError("Google token has no email")` |
| 187 | `    return email.strip().lower()` |
| 188 | `` |
| 189 | `` |
| 190 | `def _safe_picture_url(value: object) -&gt; str \| None:` |
| 191 | `    """Accept only absolute HTTP(S) profile picture URLs."""` |
| 192 | `    if not isinstance(value, str):` |
| 193 | `        return None` |
| 194 | `    candidate = value.strip()` |
| 195 | `    if not candidate:` |
| 196 | `        return None` |
| 197 | `    parsed = urlparse(candidate)` |
| 198 | `    if parsed.scheme not in {"http", "https"} or not parsed.netloc:` |
| 199 | `        return None` |
| 200 | `    return candidate[:2048]` |
| 201 | `` |
| 202 | `` |
| 203 | `def _apply_google_profile(` |
| 204 | `    user: User, claims: dict, *, linked: bool` |
| 205 | `) -&gt; None:` |
| 206 | `    email = _normalized_email(claims)` |
| 207 | `    full_name = claims.get("name")` |
| 208 | `    picture = _safe_picture_url(claims.get("picture"))` |
| 209 | `` |
| 210 | `    if isinstance(full_name, str) and full_name.strip():` |
| 211 | `        user.full_name = full_name.strip()[:255]` |
| 212 | `    elif not user.full_name:` |
| 213 | `        user.full_name = email.split("@", 1)[0]` |
| 214 | `` |
| 215 | `    if picture:` |
| 216 | `        user.avatar_url = picture` |
| 217 | `` |
| 218 | `    if isinstance(claims.get("sub"), str):` |
| 219 | `        user.google_id = claims["sub"]` |
| 220 | `` |
| 221 | `    user.is_verified = True` |
| 222 | `    user.is_active = True` |
| 223 | `    user.last_login_at = datetime.now(UTC)` |
| 224 | `` |
| 225 | `    if not linked and not user.auth_provider:` |
| 226 | `        user.auth_provider = "google"` |
| 227 | `` |
| 228 | `` |
| 229 | `async def _find_existing_user(` |
| 230 | `    db: AsyncSession, google_id: str, email: str` |
| 231 | `) -&gt; User \| None:` |
| 232 | `    result = await db.execute(select(User).where(User.google_id == google_id))` |
| 233 | `    user = result.scalar_one_or_none()` |
| 234 | `    if user:` |
| 235 | `        return user` |
| 236 | `` |
| 237 | `    result = await db.execute(` |
| 238 | `        select(User).where(func.lower(User.email) == email).limit(1)` |
| 239 | `    )` |
| 240 | `    return result.scalars().first()` |
| 241 | `` |
| 242 | `` |
| 243 | `async def get_or_create_google_user(` |
| 244 | `    db: AsyncSession, claims: dict, *, allow_retry: bool = True` |
| 245 | `) -&gt; User:` |
| 246 | `    """Create or link a user from verified Google ID-token claims."""` |
| 247 | `    google_id = claims.get("sub")` |
| 248 | `    if not isinstance(google_id, str) or not google_id:` |
| 249 | `        raise GoogleTokenError("Google token has no subject")` |
| 250 | `` |
| 251 | `    # Defense in depth: the verification layer checks this too, but linking an` |
| 252 | `    # existing account must never happen for an unverified email.` |
| 253 | `    if claims.get("email_verified") is not True:` |
| 254 | `        raise GoogleEmailUnverifiedError("Google email is not verified")` |
| 255 | `` |
| 256 | `    email = _normalized_email(claims)` |
| 257 | `    existing = await _find_existing_user(db, google_id, email)` |
| 258 | `` |
| 259 | `    if existing:` |
| 260 | `        if not existing.is_active:` |
| 261 | `            raise GoogleAccountInactiveError("User account is inactive")` |
| 262 | `        if existing.google_id and existing.google_id != google_id:` |
| 263 | `            raise GoogleAccountConflictError(` |
| 264 | `                "This email is linked to another Google account"` |
| 265 | `            )` |
| 266 | `` |
| 267 | `        # A verified Google email can safely link to an existing local account.` |
| 268 | `        _apply_google_profile(existing, claims, linked=bool(existing.google_id))` |
| 269 | `        await db.flush()` |
| 270 | `        return existing` |
| 271 | `` |
| 272 | `    user = User(` |
| 273 | `        email=email,` |
| 274 | `        hashed_password=None,` |
| 275 | `        full_name=None,` |
| 276 | `        google_id=google_id,` |
| 277 | `        avatar_url=None,` |
| 278 | `        auth_provider="google",` |
| 279 | `        is_active=True,` |
| 280 | `        is_verified=True,` |
| 281 | `        last_login_at=datetime.now(UTC),` |
| 282 | `    )` |
| 283 | `    _apply_google_profile(user, claims, linked=False)` |
| 284 | `    db.add(user)` |
| 285 | `` |
| 286 | `    try:` |
| 287 | `        await db.flush()` |
| 288 | `    except IntegrityError:` |
| 289 | `        # Another callback/registration won the race. Re-read the winning row.` |
| 290 | `        await db.rollback()` |
| 291 | `        if not allow_retry:` |
| 292 | `            raise GoogleAccountConflictError(` |
| 293 | `                "This account was created by another request"` |
| 294 | `            )` |
| 295 | `        return await get_or_create_google_user(` |
| 296 | `            db, claims, allow_retry=False` |
| 297 | `        )` |
| 298 | `` |
| 299 | `    return user` |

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
