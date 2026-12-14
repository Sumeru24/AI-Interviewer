# 10. API Documentation

## Base and Routing

The application includes versioned routes under `/api/v1`. The base health route is `/health`.

| Router | Prefix | Main Responsibility |
|---|---|---|
| Auth | `/api/v1/auth` | Register, login, refresh, logout, Google OAuth |
| Resumes | `/api/v1/resumes` | Upload/list/get/delete/analyze resumes |
| Interviews | `/api/v1/interviews` | Lifecycle, code, reports, analytics |
| Voice | `/api/v1/voice` | LiveKit token/room/STT/TTS |
| Sandbox | `/api/v1/sandbox` | Direct code execution and sandbox sessions |

## Authentication API

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create local account |
| POST | `/auth/login` | Public | Create session/cookies |
| GET | `/auth/me` | Authenticated | Return current user |
| POST | `/auth/refresh` | Refresh cookie | Rotate refresh session |
| POST | `/auth/logout` | Authenticated | Revoke and clear session |
| GET | `/auth/google/login` | Public | Start Google OAuth |
| GET | `/auth/google/callback` | Public callback | Complete Google OAuth |

## Resume API

| Method | Route | Purpose |
|---|---|---|
| POST | `/resumes/upload` | Multipart PDF resume upload |
| GET | `/resumes` | List current user's resumes |
| GET | `/resumes/{resume_id}` | Get owned resume |
| DELETE | `/resumes/{resume_id}` | Delete owned resume |

Resume analysis runs as a background task after upload.

## Interview API

| Method | Route | Purpose |
|---|---|---|
| POST | `/interviews` | Create interview |
| GET | `/interviews` | List interviews |
| GET | `/interviews/{id}` | Get one interview |
| POST | `/interviews/start` | Mark pending interview in progress |
| POST | `/interviews/respond` | Submit voice/text response to graph |
| POST | `/interviews/complete` | Force closing/completion |
| POST | `/interviews/submit-code` | Submit code for graph review |
| PUT | `/interviews/{id}/sandbox/code` | Update sandbox code snapshot |
| GET | `/interviews/{id}/feedback` | Legacy feedback |
| GET | `/interviews/{id}/report` | Stored intelligence report envelope |
| POST | `/interviews/{id}/report/generate` | Start/generate report |
| GET | `/interviews/analytics/user` | Overall user analytics |
| GET | `/interviews/analytics/skills/progression` | Skill progression |
| GET | `/interviews/analytics/skills/averages` | Skill averages |
| GET | `/interviews/analytics/skills/compare` | Compare skill sets |
| GET | `/interviews/{id}/skills` | Interview skill breakdown |
| GET | `/interviews/{id}/insights` | Interview insights |
| DELETE | `/interviews/{id}` | Delete interview |

## Sandbox API

| Method | Route | Purpose |
|---|---|---|
| POST | `/sandbox/execute` | Execute code once |
| POST | `/sandbox/session` | Create sandbox session |
| POST | `/sandbox/session/{session_id}/code` | Execute code in a session |
| GET | `/sandbox/health` | Docker/sandbox health |
| GET | `/sandbox/metrics` | Code metrics |

## Voice API

| Method | Route | Purpose |
|---|---|---|
| POST | `/voice/token` | Create LiveKit participant token |
| POST | `/voice/transcribe` | Groq transcription |
| POST | `/voice/room/create` | Create LiveKit room |
| GET | `/voice/room/list` | List rooms |
| GET | `/voice/room/{room_name}` | Get room |
| POST | `/voice/tts` | Generate TTS |
| POST | `/voice/tts/stream` | Stream TTS |

## Common Response Rules

- `201` is used for creation operations.
- `204` is used for logout/delete operations.
- `401` means missing/invalid/expired authentication.
- `403` may mean inactive user or forbidden account state.
- `404` is used for missing owned resources.
- `400` is used for invalid status/state transitions.
- `422` is Pydantic validation failure.
- `500` is used for internal operation failures in relevant route catches.

For exact request bodies and response schemas, study the Pydantic classes in `src/schemas/` and route implementations in `src/api/v1/endpoints/`.
