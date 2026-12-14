# InterviewAI

**Problem:** Traditional technical interview practice often lacks realism, immediate feedback, and interactive voice-based engagement.

**Solution:** InterviewAI delivers AI-driven technical interviews using real-time voice conversations, live code execution, and in-depth feedback, powered by LangGraph and LiveKit.

---

**Python** `3.11+` **TypeScript** `5.0+` **LangGraph** `0.0.40+` **LiveKit** `0.11.0+` **OpenAI SDK** `1.0.0+` **License** `GNU` **Status** `Active`

Production-ready codebase for AI-powered interview practice.

## Aim

Provide candidates with realistic interview practice through:

- **Natural voice conversations** with AI interviewer
- **Live code execution** in isolated sandbox
- **Comprehensive feedback** on communication, technical knowledge, problem-solving, and code quality
- **Resume-based questions** tailored to candidate background

## High-Level Architecture

```mermaid
graph TB
    subgraph Frontend
        FE[Next.js React App]
    end

    subgraph Backend
        API[FastAPI Server]
        ORCH[LangGraph Orchestrator]
    end

    subgraph Voice
        LK[LiveKit Server]
        AGENT[LiveKit Agent]
        TTS[LiveKit Inference Cartesia TTS]
        STT[Groq STT]
    end

    subgraph Services
        SB[Docker Sandbox]
        LLM[Groq GPT-OSS-20B]
        DB[PostgreSQL]
        REDIS[Redis Cache]
    end

    FE -->|HTTP REST| API
    FE -->|WebSocket| LK
    API -->|HTTP| LK
    API -->|SQL| DB
    API -->|Cache| REDIS
    LK -->|WebSocket| AGENT
    AGENT -->|LangGraph| ORCH
    ORCH -->|API| LLM
    ORCH -->|Docker| SB
    AGENT -->|LiveKit Inference| TTS
    AGENT -->|API| STT
```

### Core Components

| Component        | Technology     | Purpose                               |
| ---------------- | -------------- | ------------------------------------- |
| **Orchestrator** | LangGraph      | State machine managing interview flow |
| **Agent**        | LiveKit Agents | Real-time voice agent (STT/TTS)       |
| **LLM**          | Groq GPT-OSS-20B | Question generation, decision making  |
| **Sandbox**      | Docker         | Isolated code execution               |
| **Database**     | PostgreSQL     | Interview state, checkpoints          |
| **Cache**        | Redis          | State caching, session management     |

## How It Works

### Interview Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant LK as LiveKit
    participant AG as Agent
    participant O as Orchestrator
    participant LLM as Groq GPT-OSS-20B

    U->>F: Start Interview
    F->>A: POST interviews
    A->>LK: Create Room
    F->>LK: Connect WebSocket
    LK->>AG: Bootstrap Agent
    AG->>O: Initialize
    O->>LLM: Generate Greeting
    LLM->>O: Response
    O->>AG: next_message
    AG->>LK: TTS Audio
    LK->>U: Hear Greeting

    loop Conversation
        U->>LK: Speak
        LK->>AG: STT Text
        AG->>O: execute_step
        O->>LLM: Detect Intent
        O->>LLM: Decide Next Action
        O->>LLM: Generate Response
        O->>AG: Response
        AG->>U: TTS Audio
    end
```

### State Management

- **LangGraph MemorySaver**: In-memory state per interview (`thread_id`)
- **Database Checkpoints**: Persistent state after each turn
- **Reducers**: Append-only fields (conversation_history, questions_asked)
- **Single Writer**: Critical fields (next_message, phase) written by one node

## Current Performance

### Strengths

- ✅ **Real-time voice** with <3s latency
- ✅ **State persistence** via checkpoints
- ✅ **Concurrent interviews** (isolated by thread_id)
- ✅ **Code execution** in isolated Docker containers
- ✅ **Comprehensive feedback** with skill breakdowns

## Project Structure

```
InterviewAI/
├── src/                    # Backend (Python/FastAPI)
│   ├── agents/            # LiveKit agent logic
│   ├── api/               # REST API implementation
│   │   └── v1/
│   │       └── endpoints/ # Endpoints for interviews, resumes, voice, sandbox
│   ├── core/              # Configuration, database, and authentication utilities
│   ├── models/            # Database models for core entities
│   ├── schemas/           # Pydantic schemas for data validation
│   └── services/          # Business logic and subsystems
│       ├── analysis/      # Interview response and code analysis
│       ├── analytics/     # Analytics functionality
│       ├── data/          # Checkpointing and state management
│       ├── execution/     # Secure code sandboxing
│       ├── logging/       # Interview activity logging
│       ├── orchestrator/  # State orchestration using LangGraph
│       └── voice/         # LiveKit voice management
├── frontend/              # Frontend (Next.js + React)
│   ├── app/              # App routing and authentication
│   ├── components/       # UI components (interview, analytics, UI kit)
│   ├── lib/              # API client and store utilities
│   └── hooks/            # Custom React hooks
├── docs/                  # Documentation and guides
├── alembic/               # Database migration scripts
├── docker-compose.yml     # Local dev orchestration
├── Dockerfile             # Production build configuration
└── pyproject.toml         # Backend dependencies and settings
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md) - System architecture and component relationships
- [API Reference](docs/API.md) - REST API endpoints
- [Frontend](docs/FRONTEND.md) - Next.js frontend architecture and development
- [Voice Infrastructure](docs/VOICE_INFRASTRUCTURE.md) - LiveKit setup and agent architecture
- [Google Sign-In](docs/GOOGLE_AUTH.md) - Google OAuth setup, cookie sessions, and security
- [User Guide](docs/USER_GUIDE.md) - How to use InterviewAI
- [Local Development](docs/LOCAL_DEVELOPMENT.md) - Setup and development workflow
- [LangGraph Guide](docs/LANGGRAPH.md) - State, nodes, and orchestration
- [Deployment](docs/DEPLOYMENT.md) - Railway and Vercel deployment

## Quick Start

### Prerequisites

- Docker Desktop running with Docker Compose
- Node.js 18 or newer
- A Groq API key
- A LiveKit Cloud project with API credentials and LiveKit Inference enabled
- A Google Cloud OAuth 2.0 client for Google sign-in (optional, but required for
  the **Continue with Google** buttons; see
  [Google Sign-In](docs/GOOGLE_AUTH.md))

### 1. Configure credentials

From the repository root, open PowerShell and create a local environment file if you do not already have one:

```powershell
if (-not (Test-Path .env)) {
  Copy-Item .env.example .env
}
```

Open and update `.env`:

```powershell
notepad .env
```

Set at least these values:

```dotenv
GROQ_API_KEY=your-groq-api-key
LIVEKIT_API_KEY=your-livekit-api-key
LIVEKIT_API_SECRET=your-livekit-api-secret
LIVEKIT_URL=wss://your-project.livekit.cloud

# Google sign-in (server-side only)
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8003/api/v1/auth/google/callback
```

The example file also sets the default LiveKit Inference Cartesia model and interviewer voice.
Keep `.env` private and never commit real API keys or the Google client secret.

Create the frontend environment file from the example:

```powershell
Copy-Item .\frontend\.env.local.example .\frontend\.env.local -ErrorAction SilentlyContinue
```

Set the backend and frontend URLs:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8003
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

### 2. Start the backend services

From the repository root:

```powershell
docker compose up --build -d
docker compose ps
```

This starts PostgreSQL, Redis, the API, and the LiveKit agent. The API applies
Alembic migrations and ensures its database tables exist on startup.

Verify the API:

```powershell
Invoke-RestMethod http://localhost:8003/health
```

Expected result:

```powershell
status  service
------  -------
healthy interviewai
```

### 3. Start the frontend

Open a second PowerShell window at the repository root:

```powershell
Set-Location .\frontend
npm.cmd install
npm.cmd run dev -- -p 3001
```

Open **http://localhost:3001**. The API is available at **http://localhost:8003** and its interactive docs at **http://localhost:8003/docs**.

To check backend logs:

```powershell
docker compose logs -f api agent
```

Press `Ctrl+C` to stop viewing logs. To stop the services, run `docker compose down` from the repository root.

### 4. Optional: enable Google sign-in

Add the Google client ID, client secret, and redirect URI to the backend `.env`
as shown in step 1, then restart the API. Create the OAuth client and register
`http://localhost:8003/api/v1/auth/google/callback` in Google Cloud Console using
the instructions in [Google Sign-In](docs/GOOGLE_AUTH.md). Without credentials,
the app still works with email/password and shows a configuration message when
Google sign-in is attempted.

### Troubleshooting

If port `3001` is already in use, find and stop the listener:

```powershell
netstat -ano | findstr :3001
Get-NetTCPConnection -LocalPort 3001 -State Listen |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

Then restart the frontend:

```powershell
npm.cmd run dev -- -p 3001
```

If Docker reports that port `5434` is already allocated, inspect the listener and Docker containers:

```powershell
netstat -ano | findstr :5434
docker ps --all
```

Stop only stale containers for this project, then rebuild the services:

```powershell
docker compose down
docker compose up --build -d db redis api agent
docker compose ps
```

## Tech Stack

### Backend

- **FastAPI** - Modern async web framework
- **Python 3.11+** - Programming language
- **LangGraph 0.0.40+** - State machine orchestration
- **SQLAlchemy 2.0+** - ORM with async support
- **Alembic** - Database migrations
- **LiveKit Agents** - Real-time voice agents
- **Groq GPT-OSS-20B** - LLM for question generation
- **Instructor** - Structured LLM outputs
- **PostgreSQL** - Primary database
- **Redis** - Caching and state management
- **Docker** - Code sandbox execution

### Frontend

- **Next.js 16.1** - React framework
- **TypeScript 5.0+** - Type safety
- **React 19.2** - UI library
- **Tailwind CSS 4** - Styling
- **Zustand** - State management
- **TanStack Query** - Data fetching
- **Monaco Editor** - Code editor
- **Framer Motion** - Animations
- **LiveKit Client** - WebRTC integration

### Deployment

- **Railway** - Backend and agent hosting
- **Vercel** - Frontend hosting

## License

This project is distributed under the GNU General Public License v3.0.

Based on the original InterviewLab project by Stéphane Wamba (https://github.com/StephaneWamba/InterviewLab), rebranded as InterviewAI.
