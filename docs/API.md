# API Reference

Base URL: `https://api.your-domain.com/api/v1`

Authentication: HttpOnly session cookies for the web app, or a Bearer token for
legacy/API clients.

## Endpoints Overview

| Category       | Endpoints                       | Description                    |
| -------------- | ------------------------------- | ------------------------------ |
| **Auth**       | `/auth/*`                       | Cookie sessions and Google OAuth |
| **Interviews** | `/interviews/*`                 | Interview lifecycle management |
| **Sandbox**    | `/sandbox/*`                    | Code execution and submission  |
| **Voice**      | `/voice/*`                      | LiveKit tokens, TTS, STT       |
| **Resumes**    | `/resumes/*`                    | Resume upload and analysis     |

## Authentication

The web frontend authenticates with HttpOnly cookies. The API also accepts a
legacy Bearer JWT in the `Authorization` header; `/auth/login` still returns one
for backwards compatibility. New access tokens are bound to a server-side
session, so logout revokes them immediately.

| Cookie | Lifetime | Path | Notes |
| --- | --- | --- | --- |
| `interviewai_access_token` | 30 minutes | `/api/v1` | Signed JWT with session ID |
| `interviewai_refresh_token` | 7 days | `/api/v1/auth` | Opaque; only its SHA-256 hash is stored |
| `interviewai_oauth_state` | 10 minutes | `/api/v1/auth/google` | Transient Google CSRF binding |

All cookies are `HttpOnly`. The access and refresh cookies use the configured
`SameSite` policy and are `Secure` in production. Browser requests that use
cookies and change state must send an `Origin` or `Referer` matching the
frontend/CORS allowlist.

### Register

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "at-least-8-characters",
  "full_name": "Example User"
}
```

**Response:** `201` with the user profile. Auth cookies are set; no token is
returned in the body.

### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "at-least-8-characters"
}
```

**Response:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "Example User",
    "avatar_url": null,
    "auth_provider": "local",
    "is_active": true,
    "is_verified": false,
    "created_at": "2026-12-13T10:00:00+00:00",
    "last_login_at": "2026-12-13T10:00:00+00:00"
  }
}
```

Auth cookies are set. Web clients should ignore `access_token` and rely on the
cookies.

### Current user

```http
GET /auth/me
```

Returns the authenticated user profile. Accepts the access cookie or a Bearer
token.

### Refresh

```http
POST /auth/refresh
```

Rotates the refresh token, sets new access and refresh cookies, and returns the
user profile. The previous refresh token stops working. A missing, expired, or
revoked refresh token returns `401`.

### Logout

```http
POST /auth/logout
```

Revokes the current server-side session, clears the auth cookies, and returns
`204`.

### Google sign-in

```http
GET /auth/google/login?next=/dashboard
```

Returns `303` to Google with `state`, `nonce`, and a PKCE `S256` challenge, and
sets the transient state cookie. `next` must be a same-origin relative path;
anything else falls back to `/dashboard`.

```http
GET /auth/google/callback?code=...&state=...
```

Verifies the state cookie and single-use Redis entry, exchanges the authorization
code, verifies the Google ID token, creates or links the user, sets auth cookies,
and redirects to:

```text
{FRONTEND_URL}/auth/callback?next=/dashboard
```

Failures redirect to `{FRONTEND_URL}/login?error=<code>`. See
[Google Sign-In](../docs/GOOGLE_AUTH.md) for the full setup, security model, and
error-code table.


## Interviews

### Create Interview

```http
POST /interviews/
Content-Type: application/json
Authorization: Bearer <token>

{
  "title": "Senior Python Engineer Interview",
  "resume_id": 123,
  "job_description": "Looking for senior Python engineer...",
  "duration_minutes": 20
}
```

`duration_minutes` accepts `10`, `20`, or `45` and defaults to `45`. The selected
duration is stored with the interview and controls its phase plan and time limit.

**Response:**

```json
{
  "id": 456,
  "title": "Senior Python Engineer Interview",
  "status": "pending",
  "duration_minutes": 20,
  "created_at": "2024-01-15T10:00:00Z"
}
```

### Start Interview

```http
POST /interviews/{id}/start
Authorization: Bearer <token>
```

**Response:**

```json
{
  "interview_id": 456,
  "room_name": "interview-456",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "url": "wss://livekit.example.com"
}
```

### Submit Code

```http
POST /interviews/{id}/submit-code
Content-Type: application/json
Authorization: Bearer <token>

{
  "code": "def fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)",
  "language": "python"
}
```

**Response:**

```json
{
  "message": "Code submitted successfully",
  "execution_result": {
    "stdout": "",
    "stderr": "",
    "exit_code": 0
  }
}
```

### Get Interview State

```http
GET /interviews/{id}/state
Authorization: Bearer <token>
```

**Response:**

```json
{
  "interview_id": 456,
  "turn_count": 5,
  "phase": "technical",
  "conversation_history": [...],
  "questions_asked": [...],
  "code_submissions": [...]
}
```

### Complete Interview

```http
POST /interviews/{id}/complete
Authorization: Bearer <token>
```

**Response:**

```json
{
  "interview_id": 456,
  "status": "completed",
  "feedback": {
    "overall_score": 0.85,
    "communication_score": 0.90,
    "technical_score": 0.80,
    "problem_solving_score": 0.85,
    "code_quality_score": 0.75,
    "skill_breakdown": {...}
  }
}
```

## Sandbox

### Execute Code

```http
POST /sandbox/execute
Content-Type: application/json
Authorization: Bearer <token>

{
  "code": "print('Hello, World!')",
  "language": "python",
  "timeout_seconds": 30
}
```

**Response:**

```json
{
  "stdout": "Hello, World!\n",
  "stderr": "",
  "exit_code": 0,
  "execution_time_ms": 150
}
```

### Submit Code to Interview

```http
POST /interviews/{id}/submit-code
Content-Type: application/json
Authorization: Bearer <token>

{
  "code": "def solve(): ...",
  "language": "python"
}
```

## Voice

### Get LiveKit Token

```http
POST /voice/token
Content-Type: application/json
Authorization: Bearer <token>

{
  "room_name": "interview-456",
  "participant_name": "John Doe",
  "can_publish": true,
  "can_subscribe": true
}
```

**Response:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "room_name": "interview-456",
  "url": "wss://livekit.example.com"
}
```

### Text-to-Speech

```http
POST /voice/tts
Content-Type: application/json
Authorization: Bearer <token>

{
  "text": "Hello, welcome to your interview!",
  "voice": "autumn",
  "model": "canopylabs/orpheus-v1-english"
}
```

**Response:**

```json
{
  "audio_base64": "UklGRiQAAABXQVZFZm10...",
  "text": "Hello, welcome to your interview!",
  "voice": "autumn",
  "model": "canopylabs/orpheus-v1-english"
}
```

## Error Responses

All errors follow this format:

```json
{
  "detail": "Error message",
  "status_code": 400
}
```

### Common Status Codes

| Code | Meaning               |
| ---- | --------------------- |
| 200  | Success               |
| 201  | Created               |
| 204  | No Content            |
| 400  | Bad Request           |
| 401  | Unauthorized          |
| 403  | Forbidden / cross-site request rejected |
| 404  | Not Found             |
| 422  | Validation Error      |
| 500  | Internal Server Error |

## Rate Limits

| Endpoint           | Limit              |
| ------------------ | ------------------ |
| `/interviews/*`    | 10 requests/minute |
| `/sandbox/execute` | 20 requests/minute |
| `/voice/tts`       | 30 requests/minute |

