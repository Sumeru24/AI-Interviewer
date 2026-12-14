# 20. Deployment and Setup Instructions

## Prerequisites

- Docker Desktop
- Node.js 18 or newer
- Python 3.11 or newer
- PostgreSQL/Redis through Docker Compose
- Groq API key
- LiveKit credentials
- Optional Google OAuth credentials

## Backend Environment

Create `.env` from `.env.example`, then configure at minimum:

```dotenv
DATABASE_URL=postgresql://interviewai:interviewai_dev@localhost:5434/interviewai
REDIS_URL=redis://localhost:6381/0
SECRET_KEY=<replace-with-random-secret>
GROQ_API_KEY=<provider-key>
LIVEKIT_API_KEY=<livekit-key>
LIVEKIT_API_SECRET=<livekit-secret>
LIVEKIT_URL=wss://<project>.livekit.cloud
```

Never commit real secrets.

## Frontend Environment

Create `frontend/.env.local` from the example:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8003
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

## Docker Start

```powershell
docker compose up --build -d
docker compose ps
```

Compose starts PostgreSQL, Redis, the API, and LiveKit agent. The API container runs:

```text
alembic upgrade head
uvicorn src.main:app --host 0.0.0.0 --port 8000
```

## Frontend Start

```powershell
cd frontend
npm install
npm run dev
```

## Health Check

```powershell
curl http://localhost:8003/health
```

## Stop

```powershell
docker compose down
```

Use `docker compose down -v` only if deleting local database/cache volumes is explicitly intended.

## Production Notes

- Set `ENVIRONMENT=production`.
- Set `COOKIE_SECURE=true`.
- Set explicit CORS/front-end origins.
- Use HTTPS and valid OAuth redirect URLs.
- Replace development secret values.
- Restrict Docker sandbox access.
- Run migrations as a controlled deployment step.
