# 8. Backend Architecture

## Application Entry

`src/main.py` creates the FastAPI app, registers origin checking and CORS, sets lifespan startup behavior, includes the `/api/v1` router, and exposes `/health` and `/`.

Startup:

1. Configures logging.
2. Creates SQLAlchemy metadata tables if absent.
3. Emits warnings for missing Google or insecure cookie configuration.

Docker/Compose runs Alembic migrations before Uvicorn.

## Layered Responsibilities

```mermaid
flowchart LR
    Route[API Endpoints] --> Dependency[Auth/DB Dependencies]
    Route --> Schema[Pydantic Schemas]
    Route --> Service[Services]
    Service --> Model[SQLAlchemy Models]
    Model --> Database[(PostgreSQL)]
    Service --> AI[Groq/OpenAI]
    Service --> LiveKit[LiveKit]
    Service --> Docker[Docker]
```

## Core Modules

| Module | Responsibility |
|---|---|
| `core` | Settings, DB, Redis, security, cookies, middleware, logging |
| `api/v1` | Versioned routes and auth dependencies |
| `models` | SQLAlchemy entities |
| `schemas` | Request/response Pydantic structures |
| `services/auth` | Google OAuth and database sessions |
| `services/data` | State conversion, resume parsing, checkpoints |
| `services/orchestrator` | LangGraph graph and nodes |
| `services/analysis` | Response/code/report analysis |
| `services/execution` | Docker sandbox |
| `services/voice` | LiveKit/STT/TTS wrappers |
| `services/analytics` | Skill analytics |
| `agents` | LiveKit agent and custom LLM stream |

## API Dependency Injection

Database access is injected with `Depends(get_db)`. Authentication is injected with `Depends(get_current_user)`. This keeps ownership checks and persistence code close to routes while centralizing resolution.

## State and Persistence Split

LangGraph MemorySaver holds graph execution state per `thread_id`. Database checkpoints persist interview history and turn state. `interview_to_state` and `state_to_interview` act as adapters between durable SQL models and transient LangGraph state.

## Agent and API Roles

The API process starts rooms/tokens and performs HTTP operations. The agent process connects to LiveKit and runs the voice session. Both use shared source modules and database/Redis configuration.
