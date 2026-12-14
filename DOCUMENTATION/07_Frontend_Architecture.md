# 7. Frontend Architecture

## Framework and Routing

The frontend uses Next.js App Router under `frontend/app/`. It includes public auth pages, dashboard routes, resume routes, interview routes, analytics, and a sandbox page.

## Major Route Groups

| Route | Implementation | Responsibility |
|---|---|---|
| `/` | `app/page.tsx` | Landing page |
| `/login`, `/register` | auth route group | Local authentication |
| `/auth/callback` | OAuth callback | Post-Google redirect handling |
| `/dashboard` | dashboard route | Overview |
| `/dashboard/resumes`, `/dashboard/resumes/[id]` | resume pages | Resume management |
| `/dashboard/interviews`, `/dashboard/interviews/[id]` | interview pages | Interview management/detail |
| `/dashboard/analytics` | redirect page | Redirects to dashboard overview |
| `/dashboard/sandbox` | sandbox page | Standalone/linked code sandbox |
| `/resumes` and `/resumes/[id]` | alternate public/protected routes | Resume UI |

## Shared UI Layers

- `components/ui/`: reusable Radix/Tailwind primitives.
- `components/layout/`: navbar and dashboard layout.
- `components/auth/`: Google button and route protection.
- `components/interview/`: room, voice, code, plan, and transcript components.
- `components/report/`: report view and loading/error states.
- `components/analytics/`: charts and score cards.

## API Communication

`frontend/lib/api/client.ts` provides `get`, `post`, `put`, `patch`, `delete`, and `uploadFile`. It:

- sends requests to `NEXT_PUBLIC_API_URL`;
- includes credentials for HttpOnly cookies;
- attaches a legacy local-storage bearer token;
- attempts refresh after 401;
- dispatches a session-expired event;
- parses FastAPI detail arrays and strings.

## Authentication State

`frontend/lib/store/auth-store.ts` uses Zustand. It tracks `user`, loading, initialization, and login/register/logout operations. Protected routes use `ProtectedRoute` and redirect unauthenticated users to login.

## LiveKit Frontend Flow

`use-livekit-room.ts` obtains a LiveKit token from the backend, connects to the returned URL/room, and maintains the room and connection state. Interview UI components consume this room to display audio, video, participants, controls, and transcription.

## Report and Interview Hooks

`use-interview-report.ts` manages report polling/status. `use-livekit-room.ts` manages room connection.

## Frontend Request Flow

```mermaid
sequenceDiagram
    participant C as Component
    participant H as API Module
    participant X as apiClient
    participant B as Backend

    C->>H: Call interviewsApi/resumesApi
    H->>X: HTTP method + body
    X->>B: Fetch credentials include
    B-->>X: 200/401/validation error
    alt 401
        X->>B: POST refresh
        B-->>X: New cookies or 401
    end
    X-->>H: Parsed JSON or Error
    H-->>C: Update state/UI
```

## Rendering and Provider Setup

`app/providers.tsx` wraps the application with theme/provider and React Query-style application setup. `app/layout.tsx` defines global metadata and root layout.
