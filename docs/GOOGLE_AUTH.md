# Google Sign-In and Session Authentication

InterviewAI supports **Sign in with Google** alongside the existing email/password
login. Google authentication uses the server-side **OAuth 2.0 Authorization Code
flow with PKCE**, and the web app stores its session in **HttpOnly cookies**.
No Google credential or session token is exposed to browser JavaScript.

## What is implemented

- Google **sign-in** and **sign-up** through the official Google identity flow.
- Automatic account creation on the first Google sign-in.
- Existing-user login when Google returns the same verified email.
- Safe linking of a Google identity to an existing email/password account only
  when Google reports `email_verified=true`.
- Server-side verification of the Google **ID token** signature, issuer,
  audience, expiration, authorized party, nonce, subject, and email.
- CSRF protection using a single-use OAuth `state` value stored in Redis and
  bound to the browser with an HttpOnly cookie.
- PKCE (`S256`) for the authorization-code exchange.
- HttpOnly, SameSite, path-restricted access and refresh cookies.
- Database-backed refresh sessions with hashed tokens, rotation, expiry, and
  immediate revocation on logout.
- Profile display (name, email, Google profile picture) and async logout in the
  navbar.
- Legacy Bearer tokens keep working until they expire; the web frontend uses
  cookies for all new sessions.

## Architecture and flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant F as Next.js frontend
    participant A as FastAPI backend
    participant R as Redis
    participant G as Google

    B->>F: Click "Continue with Google"
    F->>A: GET /api/v1/auth/google/login
    A->>R: Store state, PKCE verifier, nonce, next path (10 min)
    A-->>B: 303 to Google + HttpOnly state cookie
    B->>G: Consent and authenticate
    G-->>B: 303 to /api/v1/auth/google/callback?code&state
    B->>A: Callback with code, state, state cookie
    A->>A: Compare state cookie and consume state from Redis
    A->>G: Exchange single-use code + PKCE verifier
    G-->>A: Tokens including signed ID token
    A->>A: Verify ID token and nonce, then find/create/link user
    A->>A: Create auth session (hashed refresh token)
    A-->>B: 303 to frontend /auth/callback + HttpOnly auth cookies
    B->>F: Load /auth/callback
    F->>A: GET /api/v1/auth/me with cookies
    F-->>B: Redirect to /dashboard
```

### Backend pieces

| File | Purpose |
| --- | --- |
| `src/api/v1/endpoints/auth.py` | Login, registration, Google start/callback, refresh, logout, current user |
| `src/services/auth/google.py` | Authorization URL, PKCE, code exchange, ID-token verification, user upsert/linking |
| `src/services/auth/sessions.py` | Session creation, refresh-token rotation, revocation |
| `src/services/auth/oauth_state.py` | Single-use Redis storage for OAuth state, PKCE verifier, and nonce |
| `src/core/cookies.py` | Cookie names, flags, and clearing helpers |
| `src/core/middleware.py` | Origin check for cookie-authenticated unsafe requests |
| `src/core/config.py` | Google, cookie, CORS, and session settings |
| `src/api/v1/dependencies.py` | Cookie-or-Bearer user resolution with server-side session validation |
| `src/models/auth_session.py` | Revocable refresh session records |
| `alembic/versions/add_google_auth_001.py` | `users` columns/indexes and `auth_sessions` table |

### Frontend pieces

| File | Purpose |
| --- | --- |
| `components/auth/google-auth-button.tsx` | Official Google-branded "Continue with Google" button |
| `app/(auth)/login/page.tsx` | Google button, error messages, cookie login |
| `app/(auth)/register/page.tsx` | Google button, error messages, cookie registration |
| `app/auth/callback/page.tsx` | Confirms the new session and redirects to the dashboard |
| `app/providers.tsx` | Bootstraps the cookie session and clears cache on expiry |
| `components/auth/protected-route.tsx` | Session-based route protection |
| `components/layout/navbar.tsx` | Avatar, name, email, and async logout |
| `lib/api/client.ts` | `credentials: 'include'`, refresh-on-401, legacy Bearer compatibility |
| `lib/api/auth.ts` | Auth endpoint wrappers and public user type |
| `lib/store/auth-store.ts` | Cookie-based Zustand auth state |

## Google Cloud Console setup

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or
   select a project.
2. Configure the **OAuth consent screen** under **APIs & Services → OAuth consent
   screen**:
   - User type: **External** for public users, or **Internal** for a Google
     Workspace organization.
   - App name, user support email, and developer contact email.
   - Scopes: `openid`, `email`, `profile` (the non-sensitive basic profile).
   - While the app is in **Testing**, add every Google account that will test it
     as a test user. Publish the app before allowing public sign-in.
3. Go to **APIs & Services → Credentials → Create credentials → OAuth client ID**.
   - Application type: **Web application**.
   - Name: for example `InterviewAI local`.
   - **Authorized JavaScript origins** (add the frontend origins):
     - `http://localhost:3001`
     - Your production frontend origin, for example `https://app.example.com`
   - **Authorized redirect URIs** (must match exactly):
     - `http://localhost:8003/api/v1/auth/google/callback`
     - Your production callback, for example
       `https://api.example.com/api/v1/auth/google/callback`
4. Copy the **Client ID** and **Client secret** into the backend `.env` only.
   Never put the client secret in the frontend, a git commit, or a log.
5. If you change ports or domains, update both the backend
   `GOOGLE_REDIRECT_URI` and the Google Console redirect URI. A mismatch produces
   Google's `redirect_uri_mismatch` error.

## Environment variables

### Backend (`.env`)

```dotenv
# Frontend URL used for redirects after login and for credentialed CORS.
FRONTEND_URL=http://localhost:3001
CORS_ORIGINS=http://localhost:3001

# Session durations
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
OAUTH_STATE_EXPIRE_MINUTES=10

# Cookies. Leave COOKIE_SECURE empty to auto-enable it when
# ENVIRONMENT=production. See the production notes below for cross-site apps.
COOKIE_SECURE=
COOKIE_SAMESITE=lax
# COOKIE_DOMAIN=

# Google OAuth 2.0 / OpenID Connect (server-side only)
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8003/api/v1/auth/google/callback
```

`CORS_ORIGINS` accepts a comma-separated list or a JSON array. Wildcards are
ignored because credentialed CORS requires exact origins.

### Frontend (`frontend/.env.local`)

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8003
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

`NEXT_PUBLIC_API_URL` must be the exact backend origin listed in
`CORS_ORIGINS`. Never add a Google client secret or any other secret to a
`NEXT_PUBLIC_*` variable; those values are compiled into the browser bundle.

## Install and run

### Docker Compose (recommended)

```powershell
docker compose up --build -d db redis api
docker compose exec api alembic current
```

The API container runs `alembic upgrade head` before starting Uvicorn. The first
request should reach the API at `http://localhost:8003`.

If you use a fresh database, `Base.metadata.create_all` creates the tables after
migrations. On an existing database, the new migration adds the Google columns,
the case-insensitive email index, and the `auth_sessions` table.

Start the frontend in a second terminal:

```powershell
Set-Location .\frontend
Copy-Item .env.local.example .env.local -ErrorAction SilentlyContinue
npm.cmd install
npm.cmd run dev -- -p 3001
```

Open `http://localhost:3001`, then choose **Continue with Google**.

### Local Python backend

The default Google callback is registered on port `8003` because Docker maps the
API to that port. Either run the local server on `8003`:

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
alembic upgrade head
uvicorn src.main:app --reload --port 8003
```

or update `GOOGLE_REDIRECT_URI` and the Google Console redirect URI to use port
`8000`.

## Database changes

The `users` table stores:

- `google_id` — the stable Google subject (`sub`), unique when present.
- `avatar_url` — the Google profile picture URL.
- `auth_provider` — `local` for password-created accounts, `google` for
  accounts created through Google. A linked password account keeps `local` and
  also has a `google_id`.
- `last_login_at` — updated on every successful password or Google login.
- `hashed_password` — nullable now, because Google-only accounts have no
  password.

`auth_sessions` stores one row per browser login:

- Random session ID (`sid`) embedded in the access JWT.
- User reference with `ON DELETE CASCADE`.
- SHA-256 hash of the opaque refresh token (never the plaintext token).
- Creation, expiry, last-use, and revocation timestamps.

To apply the migration manually:

```powershell
alembic upgrade head
```

To inspect the current revision:

```powershell
alembic current
```

## API endpoints and cookies

| Method | Endpoint | Result |
| --- | --- | --- |
| `GET` | `/api/v1/auth/google/login?next=/dashboard` | `303` to Google, sets OAuth state cookie |
| `GET` | `/api/v1/auth/google/callback` | Verifies Google, creates/links user, sets auth cookies, redirects to the frontend callback |
| `POST` | `/api/v1/auth/register` | `201`, sets auth cookies, returns the user profile |
| `POST` | `/api/v1/auth/login` | `200`, sets auth cookies, returns the profile and a legacy `access_token` |
| `GET` | `/api/v1/auth/me` | Current profile; cookie or legacy Bearer auth |
| `POST` | `/api/v1/auth/refresh` | Rotates the refresh token and `Set-Cookie` values |
| `POST` | `/api/v1/auth/logout` | Revokes the session, clears cookies, `204` |

Cookies issued by the backend:

| Cookie | Lifetime | Path | Purpose |
| --- | --- | --- | --- |
| `interviewai_access_token` | 30 minutes | `/api/v1` | Signed JWT, includes the server-side session ID |
| `interviewai_refresh_token` | 7 days | `/api/v1/auth` | Opaque random token; only its hash is stored |
| `interviewai_oauth_state` | 10 minutes | `/api/v1/auth/google` | Binds the OAuth state to this browser |

All three are `HttpOnly`. Access and refresh cookies use the configured
`SameSite` value; the state cookie uses `SameSite=Lax` so it survives Google's
top-level redirect. `Secure` is enabled automatically when
`ENVIRONMENT=production` unless `COOKIE_SECURE` is explicitly set.

The frontend sends `credentials: 'include'` on every API call. Requests that use
cookies and change state must include an `Origin` or `Referer` matching
`FRONTEND_URL` or one of `CORS_ORIGINS`; otherwise the backend returns `403`.

## Error codes

The backend redirects Google failures to `/login?error=<code>` with a safe,
human-readable message:

| Code | Meaning |
| --- | --- |
| `google_not_configured` | Client ID/secret missing on the server |
| `google_cancelled` | User cancelled the Google consent screen |
| `google_failed` | Code exchange or token verification failed |
| `google_email_unverified` | Google email is not verified; account is not linked |
| `google_account_conflict` | Email is linked to a different Google subject |
| `account_inactive` | User account is disabled |
| `invalid_state` | State cookie/Redis entry missing, expired, mismatched, or replayed |

Raw Google error responses, authorization codes, tokens, and secrets are never
shown to the user or written to logs.

## Security properties

- **No trust in frontend profile data.** The backend ignores any profile values
  sent by the browser. Name, email, picture, and Google ID come exclusively from
  a cryptographically verified Google ID token.
- **Full ID-token validation.** `google-auth` verifies the signature, issuer,
  audience, and expiration. The application additionally checks the
  `azp`/authorized-party claim, expiry skew, nonce binding, `email_verified`, and
  the presence of `sub` and `email`.
- **Single-use CSRF state.** The state value must match an HttpOnly browser
  cookie and an entry in Redis. Redis `GETDEL` makes the entry single-use, which
  blocks callback replay and cross-browser callback injection.
- **PKCE.** A fresh verifier is generated for each login; only its S256
  challenge goes to Google. The verifier is stored server-side and sent only
  during the code exchange.
- **Session fixation prevention.** Every successful login creates a brand-new
  session; no pre-login identifier is reused.
- **Refresh-token protection.** Refresh tokens are opaque 384-bit random values.
  Only SHA-256 hashes are stored. Rotation invalidates the previous token, and
  logout revokes the session immediately.
- **Cookie protection.** Auth cookies are `HttpOnly`, path-scoped, and
  `Secure` in production. SameSite plus the origin check defend unsafe
  requests; explicit CORS origins prevent credentialed cross-origin reads.
- **Safe account linking.** A Google identity can link to an existing local
  account only when Google reports the email as verified. A conflicting
  `google_id` on the same email is rejected.
- **Google-only accounts have no password.** `hashed_password` is nullable, and
  password login rejects accounts without a hash.
- **No secret leakage.** The client secret stays on the server. Access logs
  redact OAuth query strings on the Google callback. Only a non-sensitive
  `user_id` is logged after a successful Google login.
- **Legacy compatibility.** Existing Bearer tokens continue to work until they
  expire. New access tokens carry a session ID and are checked against the
  database on every request, so logout revocation takes effect immediately.

## Automated tests

The auth test suite uses a real SQLite database and the real FastAPI auth routes.
Only Google and Redis are replaced, at their external boundaries.

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
pytest -q
```

Coverage includes:

- Registration, duplicate/case-insensitive emails, and HttpOnly cookie flags.
- Password login with cookie sessions and legacy Bearer access.
- Refresh-token rotation, old-token rejection, and logout revocation.
- Unauthorized access and revoked-session access.
- Google registration, repeat login, local-account linking, and profile data.
- Conflicting Google IDs and unverified-email rejection.
- OAuth state mismatch, missing state, replay, and single-use Redis state.
- Foreign-origin rejection for cookie-authenticated unsafe requests.
- Google ID-token signature/issuer/audience/expiry/nonce/email checks.
- PKCE generation and open-redirect protection.

Mocks are never installed in the application itself and no test bypass is
compiled into production code.

## Manual test checklist

1. Configure real Google credentials and start the stack.
2. Open an incognito window, go to `/login`, and click **Continue with Google**.
   Confirm the Google account chooser shows your app name.
3. Approve consent. You should land on `/dashboard`, with your Google name,
   email, and profile picture visible in the navbar menu.
4. Refresh the page; the session must persist without a new sign-in.
5. In DevTools → Application → Cookies, confirm the auth cookies are `HttpOnly`
   and that no token is stored in `localStorage`.
6. Delete the access-token cookie only and call an authenticated API action. The
   client should refresh automatically and the refresh cookie should change.
7. Sign out. You should return to `/login`; using the browser Back button must
   not restore an authenticated API response.
8. Re-open a callback URL with an old/tampered `state` value. The backend must
   redirect to `/login?error=invalid_state` and must not create a session.
9. Sign in again with the same Google account. No duplicate user should be
   created.
10. Register a password account with an email, then sign in with the matching
    verified Google account. The same user row should gain a `google_id` rather
    than a duplicate being created.
11. Regression: password registration, password login, `/auth/me`, interview
    creation, resume upload, and logout should still work.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Google shows `redirect_uri_mismatch` | The redirect URI in Google Console must exactly match `GOOGLE_REDIRECT_URI`, including scheme, port, and path. |
| `?error=google_not_configured` | Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the backend environment and restart the API. |
| `?error=invalid_state` | The state expired (10 minutes), Redis was restarted, the state was already used, or the browser blocked the state cookie. Check Redis and cookie settings. |
| `403 Cross-site request rejected` | Add the exact frontend origin to `CORS_ORIGINS`/`FRONTEND_URL` and send an `Origin` header. Do not use wildcard CORS with credentials. |
| Login succeeds at Google but `/auth/me` is 401 | Cookies are not reaching the API. Check `credentials: 'include'`, exact CORS origin, `COOKIE_SAMESITE`, HTTPS/`Secure`, and any `COOKIE_DOMAIN` mismatch. |
| Cookies disappear on the frontend/API split across domains | Third-party cookies are often blocked. Use `COOKIE_SAMESITE=none` with HTTPS and `COOKIE_SECURE=true`, or host the API and frontend on subdomains of one registrable domain (optionally with `COOKIE_DOMAIN`) or behind one reverse proxy. |
| `google_account_conflict` | The email is linked to another Google account. Sign in with the password account or contact support. |
| `google_email_unverified` | Verify the email with Google, then try again. |
| Migration fails with duplicate emails | Resolve case-insensitive duplicate `users.email` rows, then re-run `alembic upgrade head`. |
| Google login works in curl but not in a browser | Check the state cookie path, SameSite policy, third-party cookie blocking, and the frontend redirect URL. |

## Production checklist

- Serve both the frontend and API over HTTPS.
- Set `ENVIRONMENT=production`; leave `COOKIE_SECURE` unset or set it to `true`.
- Use explicit `CORS_ORIGINS` and `FRONTEND_URL` values with no wildcards.
- Add the production callback URI to Google Console and to
  `GOOGLE_REDIRECT_URI`.
- Store `GOOGLE_CLIENT_SECRET`, `SECRET_KEY`, and database credentials in the
  platform's secret manager, never in git or frontend env files.
- Run `alembic upgrade head` as part of deployment.
- Publish the Google OAuth consent screen when moving beyond test users.
- Decide the cross-site cookie strategy before launch: `SameSite=Lax` with a
  shared site/proxy, or `SameSite=None; Secure` for a split frontend/API.
- Monitor 401/403 rates, refresh failures, and Google callback error codes.
- Consider periodic cleanup of expired `auth_sessions` rows.
