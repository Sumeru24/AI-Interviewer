# File: `src/api/v1/endpoints/auth.py`

## 1. File Path

- Repository path: `src/api/v1/endpoints/auth.py`
- Source file line count: 384

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from __future__ import annotations` |
| 5 | `import logging` |
| 6 | `import secrets` |
| 7 | `from urllib.parse import quote, urlparse` |
| 9 | `from fastapi import APIRouter, Depends, HTTPException, Request, Response, status` |
| 10 | `from fastapi.responses import RedirectResponse` |
| 11 | `from sqlalchemy import func, select` |
| 12 | `from sqlalchemy.exc import IntegrityError` |
| 13 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 14 | `from starlette.concurrency import run_in_threadpool` |
| 16 | `from src.api.v1.dependencies import get_current_user as get_current_user_dep` |
| 17 | `from src.core.config import settings` |
| 18 | `from src.core.cookies import (
    ACCESS_COOKIE_NAME,
    OAUTH_STATE_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    clear_auth_cookies,
    clear_oauth_state_cookie,
    set_auth_cookies,
    set_no_store,
    set_oauth_state_cookie,
)` |
| 28 | `from src.core.database import get_db` |
| 29 | `from src.core.security import (
    decode_access_token,
    get_password_hash,
    verify_password,
)` |
| 34 | `from src.models.user import User` |
| 35 | `from src.schemas.user import Token, UserCreate, UserLogin, UserResponse` |
| 36 | `from src.services.auth.google import (
    GoogleAuthError,
    build_authorization_url,
    exchange_code_for_tokens,
    generate_pkce_pair,
    get_or_create_google_user,
    verify_google_id_token,
)` |
| 44 | `from src.services.auth.oauth_state import consume_oauth_state, save_oauth_state` |
| 45 | `from src.services.auth.sessions import (
    create_session,
    create_session_access_token,
    get_active_session_by_refresh_token,
    get_session_by_id,
    revoke_session,
    revoke_session_by_refresh_token,
    rotate_refresh_token,
    session_is_active,
    utc_now,
)` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 61 | Function | `normalize_email` |
| 65 | Function | `user_response` |
| 81 | Function | `safe_next_path` |
| 93 | Function | `frontend_error_redirect` |
| 103 | Async function | `issue_login_session` |
| 122 | Async function | `register` |
| 166 | Async function | `login` |
| 206 | Async function | `get_current_user` |
| 216 | Async function | `refresh_session` |
| 259 | Async function | `logout` |
| 288 | Async function | `google_login` |
| 325 | Async function | `google_callback` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Authentication endpoints."""` |
| 2 | `` |
| 3 | `from __future__ import annotations` |
| 4 | `` |
| 5 | `import logging` |
| 6 | `import secrets` |
| 7 | `from urllib.parse import quote, urlparse` |
| 8 | `` |
| 9 | `from fastapi import APIRouter, Depends, HTTPException, Request, Response, status` |
| 10 | `from fastapi.responses import RedirectResponse` |
| 11 | `from sqlalchemy import func, select` |
| 12 | `from sqlalchemy.exc import IntegrityError` |
| 13 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 14 | `from starlette.concurrency import run_in_threadpool` |
| 15 | `` |
| 16 | `from src.api.v1.dependencies import get_current_user as get_current_user_dep` |
| 17 | `from src.core.config import settings` |
| 18 | `from src.core.cookies import (` |
| 19 | `    ACCESS_COOKIE_NAME,` |
| 20 | `    OAUTH_STATE_COOKIE_NAME,` |
| 21 | `    REFRESH_COOKIE_NAME,` |
| 22 | `    clear_auth_cookies,` |
| 23 | `    clear_oauth_state_cookie,` |
| 24 | `    set_auth_cookies,` |
| 25 | `    set_no_store,` |
| 26 | `    set_oauth_state_cookie,` |
| 27 | `)` |
| 28 | `from src.core.database import get_db` |
| 29 | `from src.core.security import (` |
| 30 | `    decode_access_token,` |
| 31 | `    get_password_hash,` |
| 32 | `    verify_password,` |
| 33 | `)` |
| 34 | `from src.models.user import User` |
| 35 | `from src.schemas.user import Token, UserCreate, UserLogin, UserResponse` |
| 36 | `from src.services.auth.google import (` |
| 37 | `    GoogleAuthError,` |
| 38 | `    build_authorization_url,` |
| 39 | `    exchange_code_for_tokens,` |
| 40 | `    generate_pkce_pair,` |
| 41 | `    get_or_create_google_user,` |
| 42 | `    verify_google_id_token,` |
| 43 | `)` |
| 44 | `from src.services.auth.oauth_state import consume_oauth_state, save_oauth_state` |
| 45 | `from src.services.auth.sessions import (` |
| 46 | `    create_session,` |
| 47 | `    create_session_access_token,` |
| 48 | `    get_active_session_by_refresh_token,` |
| 49 | `    get_session_by_id,` |
| 50 | `    revoke_session,` |
| 51 | `    revoke_session_by_refresh_token,` |
| 52 | `    rotate_refresh_token,` |
| 53 | `    session_is_active,` |
| 54 | `    utc_now,` |
| 55 | `)` |
| 56 | `` |
| 57 | `router = APIRouter()` |
| 58 | `logger = logging.getLogger(__name__)` |
| 59 | `` |
| 60 | `` |
| 61 | `def normalize_email(email: str) -&gt; str:` |
| 62 | `    return email.strip().lower()` |
| 63 | `` |
| 64 | `` |
| 65 | `def user_response(user: User) -&gt; UserResponse:` |
| 66 | `    return UserResponse(` |
| 67 | `        id=user.id,` |
| 68 | `        email=user.email,` |
| 69 | `        full_name=user.full_name,` |
| 70 | `        avatar_url=user.avatar_url,` |
| 71 | `        auth_provider=user.auth_provider,` |
| 72 | `        is_active=user.is_active,` |
| 73 | `        is_verified=user.is_verified,` |
| 74 | `        created_at=user.created_at.isoformat(),` |
| 75 | `        last_login_at=(` |
| 76 | `            user.last_login_at.isoformat() if user.last_login_at else None` |
| 77 | `        ),` |
| 78 | `    )` |
| 79 | `` |
| 80 | `` |
| 81 | `def safe_next_path(value: str \| None) -&gt; str:` |
| 82 | `    """Only allow same-origin relative paths after sign-in."""` |
| 83 | `    if not value:` |
| 84 | `        return "/dashboard"` |
| 85 | `    if not value.startswith("/") or value.startswith("//") or "\\" in value:` |
| 86 | `        return "/dashboard"` |
| 87 | `    parsed = urlparse(value)` |
| 88 | `    if parsed.scheme or parsed.netloc:` |
| 89 | `        return "/dashboard"` |
| 90 | `    return value` |
| 91 | `` |
| 92 | `` |
| 93 | `def frontend_error_redirect(code: str) -&gt; RedirectResponse:` |
| 94 | `    response = RedirectResponse(` |
| 95 | `        url=f"{settings.FRONTEND_URL}/login?error={quote(code)}",` |
| 96 | `        status_code=status.HTTP_303_SEE_OTHER,` |
| 97 | `    )` |
| 98 | `    clear_oauth_state_cookie(response)` |
| 99 | `    set_no_store(response)` |
| 100 | `    return response` |
| 101 | `` |
| 102 | `` |
| 103 | `async def issue_login_session(` |
| 104 | `    db: AsyncSession,` |
| 105 | `    user: User,` |
| 106 | `    response: Response,` |
| 107 | `) -&gt; tuple[str, str]:` |
| 108 | `    """Create a session, issue cookies, and return access/refresh tokens."""` |
| 109 | `    session, refresh_token = await create_session(db, user.id)` |
| 110 | `    access_token = create_session_access_token(user, session)` |
| 111 | `    await db.commit()` |
| 112 | `    await db.refresh(user)` |
| 113 | `` |
| 114 | `    set_auth_cookies(response, access_token, refresh_token)` |
| 115 | `    set_no_store(response)` |
| 116 | `    return access_token, refresh_token` |
| 117 | `` |
| 118 | `` |
| 119 | `@router.post(` |
| 120 | `    "/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED` |
| 121 | `)` |
| 122 | `async def register(` |
| 123 | `    user_data: UserCreate,` |
| 124 | `    response: Response,` |
| 125 | `    db: AsyncSession = Depends(get_db),` |
| 126 | `):` |
| 127 | `    """Register a password user and start an authenticated session."""` |
| 128 | `    email = normalize_email(user_data.email)` |
| 129 | `` |
| 130 | `    result = await db.execute(` |
| 131 | `        select(User).where(func.lower(User.email) == email)` |
| 132 | `    )` |
| 133 | `    existing_user = result.scalars().first()` |
| 134 | `` |
| 135 | `    if existing_user:` |
| 136 | `        raise HTTPException(` |
| 137 | `            status_code=status.HTTP_400_BAD_REQUEST,` |
| 138 | `            detail="Email already registered",` |
| 139 | `        )` |
| 140 | `` |
| 141 | `    new_user = User(` |
| 142 | `        email=email,` |
| 143 | `        hashed_password=get_password_hash(user_data.password),` |
| 144 | `        full_name=user_data.full_name,` |
| 145 | `        auth_provider="local",` |
| 146 | `        is_active=True,` |
| 147 | `        is_verified=False,  # Email verification can be added later.` |
| 148 | `        last_login_at=utc_now(),` |
| 149 | `    )` |
| 150 | `` |
| 151 | `    db.add(new_user)` |
| 152 | `    try:` |
| 153 | `        await db.flush()` |
| 154 | `    except IntegrityError:` |
| 155 | `        await db.rollback()` |
| 156 | `        raise HTTPException(` |
| 157 | `            status_code=status.HTTP_400_BAD_REQUEST,` |
| 158 | `            detail="Email already registered",` |
| 159 | `        )` |
| 160 | `` |
| 161 | `    await issue_login_session(db, new_user, response)` |
| 162 | `    return user_response(new_user)` |
| 163 | `` |
| 164 | `` |
| 165 | `@router.post("/login", response_model=Token)` |
| 166 | `async def login(` |
| 167 | `    credentials: UserLogin,` |
| 168 | `    response: Response,` |
| 169 | `    db: AsyncSession = Depends(get_db),` |
| 170 | `):` |
| 171 | `    """Authenticate a password user and set HttpOnly session cookies."""` |
| 172 | `    email = normalize_email(credentials.email)` |
| 173 | `    result = await db.execute(` |
| 174 | `        select(User).where(func.lower(User.email) == email)` |
| 175 | `    )` |
| 176 | `    user = result.scalars().first()` |
| 177 | `` |
| 178 | `    if (` |
| 179 | `        not user` |
| 180 | `        or not user.hashed_password` |
| 181 | `        or not verify_password(credentials.password, user.hashed_password)` |
| 182 | `    ):` |
| 183 | `        raise HTTPException(` |
| 184 | `            status_code=status.HTTP_401_UNAUTHORIZED,` |
| 185 | `            detail="Incorrect email or password",` |
| 186 | `            headers={"WWW-Authenticate": "Bearer"},` |
| 187 | `        )` |
| 188 | `` |
| 189 | `    if not user.is_active:` |
| 190 | `        raise HTTPException(` |
| 191 | `            status_code=status.HTTP_403_FORBIDDEN,` |
| 192 | `            detail="User account is inactive",` |
| 193 | `        )` |
| 194 | `` |
| 195 | `    user.last_login_at = utc_now()` |
| 196 | `    access_token, _ = await issue_login_session(db, user, response)` |
| 197 | `` |
| 198 | `    return Token(` |
| 199 | `        access_token=access_token,` |
| 200 | `        token_type="bearer",` |
| 201 | `        user=user_response(user),` |
| 202 | `    )` |
| 203 | `` |
| 204 | `` |
| 205 | `@router.get("/me", response_model=UserResponse)` |
| 206 | `async def get_current_user(` |
| 207 | `    response: Response,` |
| 208 | `    user: User = Depends(get_current_user_dep),` |
| 209 | `):` |
| 210 | `    """Get the current authenticated user."""` |
| 211 | `    set_no_store(response)` |
| 212 | `    return user_response(user)` |
| 213 | `` |
| 214 | `` |
| 215 | `@router.post("/refresh", response_model=UserResponse)` |
| 216 | `async def refresh_session(` |
| 217 | `    request: Request,` |
| 218 | `    response: Response,` |
| 219 | `    db: AsyncSession = Depends(get_db),` |
| 220 | `):` |
| 221 | `    """Rotate the refresh token and issue a fresh access cookie."""` |
| 222 | `    refresh_token = request.cookies.get(REFRESH_COOKIE_NAME)` |
| 223 | `    if not refresh_token:` |
| 224 | `        clear_auth_cookies(response)` |
| 225 | `        raise HTTPException(` |
| 226 | `            status_code=status.HTTP_401_UNAUTHORIZED,` |
| 227 | `            detail="No refresh session",` |
| 228 | `        )` |
| 229 | `` |
| 230 | `    session = await get_active_session_by_refresh_token(db, refresh_token)` |
| 231 | `    if not session:` |
| 232 | `        clear_auth_cookies(response)` |
| 233 | `        raise HTTPException(` |
| 234 | `            status_code=status.HTTP_401_UNAUTHORIZED,` |
| 235 | `            detail="Session expired or revoked",` |
| 236 | `        )` |
| 237 | `` |
| 238 | `    user = session.user` |
| 239 | `    if not user.is_active:` |
| 240 | `        await revoke_session(db, session)` |
| 241 | `        await db.commit()` |
| 242 | `        clear_auth_cookies(response)` |
| 243 | `        raise HTTPException(` |
| 244 | `            status_code=status.HTTP_401_UNAUTHORIZED,` |
| 245 | `            detail="User account is inactive",` |
| 246 | `        )` |
| 247 | `` |
| 248 | `    new_refresh_token = await rotate_refresh_token(db, session)` |
| 249 | `    access_token = create_session_access_token(user, session)` |
| 250 | `    await db.commit()` |
| 251 | `    await db.refresh(user)` |
| 252 | `` |
| 253 | `    set_auth_cookies(response, access_token, new_refresh_token)` |
| 254 | `    set_no_store(response)` |
| 255 | `    return user_response(user)` |
| 256 | `` |
| 257 | `` |
| 258 | `@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)` |
| 259 | `async def logout(` |
| 260 | `    request: Request,` |
| 261 | `    response: Response,` |
| 262 | `    db: AsyncSession = Depends(get_db),` |
| 263 | `):` |
| 264 | `    """Revoke the current server-side session and clear all auth cookies."""` |
| 265 | `    refresh_token = request.cookies.get(REFRESH_COOKIE_NAME)` |
| 266 | `    if refresh_token:` |
| 267 | `        await revoke_session_by_refresh_token(db, refresh_token)` |
| 268 | `` |
| 269 | `    access_token = request.cookies.get(ACCESS_COOKIE_NAME)` |
| 270 | `    if not access_token:` |
| 271 | `        authorization = request.headers.get("Authorization", "")` |
| 272 | `        if authorization.lower().startswith("bearer "):` |
| 273 | `            access_token = authorization[7:].strip()` |
| 274 | `` |
| 275 | `    if access_token:` |
| 276 | `        payload = decode_access_token(access_token)` |
| 277 | `        if payload and payload.get("sid"):` |
| 278 | `            session = await get_session_by_id(db, str(payload["sid"]))` |
| 279 | `            if session and session_is_active(session):` |
| 280 | `                await revoke_session(db, session)` |
| 281 | `` |
| 282 | `    await db.commit()` |
| 283 | `    clear_auth_cookies(response)` |
| 284 | `    set_no_store(response)` |
| 285 | `` |
| 286 | `` |
| 287 | `@router.get("/google/login")` |
| 288 | `async def google_login(request: Request):` |
| 289 | `    """Start the Google authorization-code flow."""` |
| 290 | `    if not settings.google_oauth_configured:` |
| 291 | `        return frontend_error_redirect("google_not_configured")` |
| 292 | `` |
| 293 | `    next_path = safe_next_path(request.query_params.get("next"))` |
| 294 | `    state = secrets.token_urlsafe(32)` |
| 295 | `    nonce = secrets.token_urlsafe(32)` |
| 296 | `    code_verifier, code_challenge = generate_pkce_pair()` |
| 297 | `` |
| 298 | `    try:` |
| 299 | `        await save_oauth_state(` |
| 300 | `            state,` |
| 301 | `            {` |
| 302 | `                "code_verifier": code_verifier,` |
| 303 | `                "nonce": nonce,` |
| 304 | `                "next_path": next_path,` |
| 305 | `            },` |
| 306 | `        )` |
| 307 | `        authorization_url = build_authorization_url(` |
| 308 | `            state, nonce, code_challenge` |
| 309 | `        )` |
| 310 | `    except GoogleAuthError:` |
| 311 | `        return frontend_error_redirect("google_not_configured")` |
| 312 | `    except Exception:` |
| 313 | `        logger.warning("Unable to start Google OAuth flow")` |
| 314 | `        return frontend_error_redirect("google_failed")` |
| 315 | `` |
| 316 | `    redirect = RedirectResponse(` |
| 317 | `        url=authorization_url, status_code=status.HTTP_303_SEE_OTHER` |
| 318 | `    )` |
| 319 | `    set_oauth_state_cookie(redirect, state)` |
| 320 | `    set_no_store(redirect)` |
| 321 | `    return redirect` |
| 322 | `` |
| 323 | `` |
| 324 | `@router.get("/google/callback")` |
| 325 | `async def google_callback(` |
| 326 | `    request: Request,` |
| 327 | `    db: AsyncSession = Depends(get_db),` |
| 328 | `):` |
| 329 | `    """Complete Google sign-in, link/create the user, and start a session."""` |
| 330 | `    if request.query_params.get("error"):` |
| 331 | `        error = request.query_params.get("error")` |
| 332 | `        code = "google_cancelled" if error == "access_denied" else "google_failed"` |
| 333 | `        return frontend_error_redirect(code)` |
| 334 | `` |
| 335 | `    code = request.query_params.get("code")` |
| 336 | `    state = request.query_params.get("state")` |
| 337 | `    state_cookie = request.cookies.get(OAUTH_STATE_COOKIE_NAME)` |
| 338 | `` |
| 339 | `    if not code or not state:` |
| 340 | `        return frontend_error_redirect("invalid_state")` |
| 341 | `` |
| 342 | `    if not state_cookie or not secrets.compare_digest(state, state_cookie):` |
| 343 | `        return frontend_error_redirect("invalid_state")` |
| 344 | `` |
| 345 | `    try:` |
| 346 | `        state_data = await consume_oauth_state(state)` |
| 347 | `    except Exception:` |
| 348 | `        logger.warning("Unable to consume Google OAuth state")` |
| 349 | `        return frontend_error_redirect("google_failed")` |
| 350 | `` |
| 351 | `    if not state_data:` |
| 352 | `        return frontend_error_redirect("invalid_state")` |
| 353 | `` |
| 354 | `    code_verifier = state_data.get("code_verifier")` |
| 355 | `    nonce = state_data.get("nonce")` |
| 356 | `    next_path = safe_next_path(state_data.get("next_path"))` |
| 357 | `    if not isinstance(code_verifier, str) or not isinstance(nonce, str):` |
| 358 | `        return frontend_error_redirect("invalid_state")` |
| 359 | `` |
| 360 | `    try:` |
| 361 | `        token_data = await exchange_code_for_tokens(code, code_verifier)` |
| 362 | `        claims = await run_in_threadpool(` |
| 363 | `            verify_google_id_token, token_data["id_token"], nonce` |
| 364 | `        )` |
| 365 | `        user = await get_or_create_google_user(db, claims)` |
| 366 | `        response = RedirectResponse(` |
| 367 | `            url=(` |
| 368 | `                f"{settings.FRONTEND_URL}/auth/callback"` |
| 369 | `                f"?next={quote(next_path, safe='/')}"` |
| 370 | `            ),` |
| 371 | `            status_code=status.HTTP_303_SEE_OTHER,` |
| 372 | `        )` |
| 373 | `        await issue_login_session(db, user, response)` |
| 374 | `        clear_oauth_state_cookie(response)` |
| 375 | `        set_no_store(response)` |
| 376 | `        logger.info("Google sign-in completed for user_id=%s", user.id)` |
| 377 | `        return response` |
| 378 | `    except GoogleAuthError as exc:` |
| 379 | `        await db.rollback()` |
| 380 | `        return frontend_error_redirect(exc.code)` |
| 381 | `    except Exception:` |
| 382 | `        await db.rollback()` |
| 383 | `        logger.warning("Google OAuth callback failed")` |
| 384 | `        return frontend_error_redirect("google_failed")` |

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
