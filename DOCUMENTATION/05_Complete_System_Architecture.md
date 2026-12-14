# 5. Complete System Architecture

## High-Level Architecture

```mermaid
flowchart LR
    subgraph Web[Frontend]
        Next[Next.js + React]
        Store[Zustand Auth Store]
        ReactQuery[TanStack Query]
    end

    subgraph API[Backend API Process]
        FastAPI[FastAPI]
        Auth[Auth + Sessions]
        Endpoint[Versioned Endpoints]
        ResumeService[Resume Parser]
        ReportService[Report Generator]
    end

    subgraph Voice[Voice Process]
        LK[LiveKit Room]
        Agent[LiveKit Agent]
        STT[Speech-to-Text]
        TTS[Text-to-Speech]
    end

    subgraph Core[Domain Services]
        Graph[LangGraph StateGraph]
        Analyzers[Response/Code Analyzers]
        Sandbox[Docker Sandbox]
    end

    subgraph Storage
        PG[(PostgreSQL)]
        Redis[(Redis)]
    end

    Next --> FastAPI
    Store --> Next
    ReactQuery --> Next
    Next --> LK
    FastAPI --> Auth
    FastAPI --> Endpoint
    Endpoint --> ResumeService
    Endpoint --> ReportService
    Endpoint --> PG
    Auth --> Redis
    LK --> Agent
    Agent --> STT
    Agent --> TTS
    Agent --> Graph
    Graph --> Analyzers
    Graph --> Sandbox
    Graph --> PG
```

## Component Responsibilities

| Component | Responsibility |
|---|---|
| Next.js frontend | Rendering, routing, API calls, cookie handling, voice room UI |
| FastAPI | Validation, authentication, route handlers, persistence |
| PostgreSQL | Durable users, sessions, resumes, interviews, reports |
| Redis | OAuth state and possible application caching |
| LiveKit | Room signaling and real-time media |
| LiveKit Agent | STT/LLM/TTS orchestration and voice lifecycle |
| LangGraph | State transitions, intent detection, action selection |
| Groq/OpenAI-compatible client | Structured generation and analysis |
| Docker | Isolated code execution |

## Request-Response Lifecycle

```mermaid
sequenceDiagram
    participant U as Browser
    participant F as Next.js
    participant A as FastAPI
    participant D as PostgreSQL
    participant R as Redis

    U->>F: User action
    F->>A: HTTP request with cookie/Bearer
    A->>A: Pydantic validation
    A->>A: Resolve current user
    A->>D: Query or update
    opt OAuth state
        A->>R: Save/consume state
    end
    D-->>A: Result
    A-->>F: JSON or redirect
    F-->>U: Update UI
```

## Voice Interview Lifecycle

```mermaid
sequenceDiagram
    participant U as Candidate
    participant FE as Frontend
    participant API as FastAPI
    participant LK as LiveKit
    participant AG as Agent
    participant LG as LangGraph

    FE->>API: Start interview
    API->>LK: Create room/token
    FE->>LK: Connect
    LK->>AG: Dispatch RTC session
    AG->>LG: Execute greeting step
    LG-->>AG: Greeting
    AG->>LK: Speak via TTS
    LK-->>U: Audio
    U->>LK: Speech
    LK->>AG: Audio
    AG->>LG: STT text + execute step
    LG-->>AG: Next question/follow-up
```

## Low-Level Component Interactions

- A route loads SQLAlchemy models through `AsyncSession`.
- The route converts an `Interview` model to `InterviewState` through `interview_to_state`.
- `LangGraphInterviewOrchestrator.execute_step` passes state and user input through a compiled graph.
- Graph nodes detect intent, evaluate answers, choose an action, generate a message, and finalize the turn.
- `state_to_interview` persists conversation, turn count, and feedback to the database.
- The LiveKit agent uses the same orchestrator through `OrchestratorLLM`.

## Database Interaction

FastAPI uses async SQLAlchemy with an async PostgreSQL driver. `src/core/database.py` creates the async engine and provides `get_db` for route dependencies. Startup calls `create_all`, while Docker startup runs Alembic migrations first.

## Authentication Boundary

Protected routes use `get_current_user`. It accepts an HttpOnly access cookie or legacy Bearer token, validates the JWT, checks the server-side session when `sid` is present, loads the user, and verifies active status.

## Error Flow

Pydantic rejects malformed request schemas. FastAPI converts HTTP exceptions into JSON responses. Route handlers log backend failures and generally return 4xx for expected state/ownership errors or 5xx for operation failures. The frontend parses `detail` or `message` and triggers automatic refresh after 401 responses.
