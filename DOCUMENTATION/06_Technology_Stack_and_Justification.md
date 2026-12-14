# 6. Technology Stack and Justification

| Area | Technology | Verified Purpose | Alternative Considered for Defense |
|---|---|---|---|
| Frontend framework | Next.js 16.1.1, React 19 | App routing, SSR-ready UI, frontend API integration | Create React App lacks routing/build conventions; heavier migration from Next |
| Language | TypeScript | Type checking for API payloads, components, hooks | Plain JavaScript would have weaker compile-time contracts |
| Styling | Tailwind CSS 4 | Utility styling and responsive layouts | CSS modules are possible, but Tailwind accelerates consistent UI |
| State/UI | Zustand, TanStack Query | Auth state and remote interview data | Context/reducer are possible, but Zustand + Query separate concerns |
| Backend | Python 3.11 + FastAPI | Async HTTP API, Pydantic validation, OpenAPI | Django is heavier for this service-oriented API |
| ORM | SQLAlchemy 2 async | Typed async PostgreSQL access | Raw SQL would require more repetitive safety mapping |
| Migrations | Alembic | Schema evolution | Manual SQL would be harder to reproduce |
| Database | PostgreSQL 16 | Relational users, ownership, and interview data | SQLite is good for tests but weaker for concurrent production use |
| Cache/state | Redis 7 | OAuth state and cache integration | In-memory state would not survive process restarts |
| Orchestration | LangGraph | Explicit interview state graph and checkpoints | A large conditional function would be harder to isolate/test |
| AI | Groq plus OpenAI-compatible client | Structured LLM and inference calls | Direct provider SDK would couple code more tightly |
| Structured AI | Pydantic + Instructor | Enforce typed generation | Raw JSON parsing is less reliable |
| Voice | LiveKit Agents + LiveKit components | Real-time rooms, STT, TTS, participant UI | WebRTC implementation from scratch is more complex |
| STT | Groq Whisper model | Speech transcription | LiveKit provider plugin could be selected; code is configurable |
| TTS | LiveKit Inference Cartesia / Groq models | Spoken interview responses | Browser speech APIs differ in quality and server consistency |
| Code execution | Docker SDK + containers | Isolated language execution | A local subprocess would share the host environment |
| Forms | React Hook Form + Zod | Client validation | Manual validation would duplicate schemas |
| Deployment | Docker Compose, Dockerfiles, Railway config | Reproducible services | Bare host deployment is less reproducible |

## Selection Logic

Python was appropriate for FastAPI, LangGraph, AI libraries, PDF parsing, and Docker access. TypeScript was appropriate for a strongly typed React UI. PostgreSQL was selected for durable relational data. Docker was used for the sandbox and local service orchestration.

## Trade-offs

- Docker access increases deployment privilege requirements.
- LiveKit and external AI providers introduce network and credential dependencies.
- LangGraph MemorySaver is process-local unless separately externalized.
- React and Next.js add build complexity compared with a simple page app.
- Groq/OpenAI-compatible abstractions improve provider flexibility but do not remove provider-specific behavior and latency.
