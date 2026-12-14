# 24. Technical Defense Preparation

## Why This Architecture?

It separates browser UI, REST API, voice agent, graph orchestration, storage, and sandbox responsibilities. This allows independent process scaling and isolates real-time voice concerns from CRUD/API concerns.

## Why FastAPI?

FastAPI gives async routes, Pydantic validation, dependency injection, and OpenAPI-like API structure suitable for a Python AI stack.

## Why LangGraph?

An interview is a stateful workflow with deterministic boundaries and conditional decisions. LangGraph makes greeting, intent, evaluation, question, follow-up, code review, and closing nodes explicit.

## Why PostgreSQL?

Users, resumes, interviews, sessions, and relationships require durable relational storage and transaction safety. PostgreSQL also supports JSON fields for evolving nested AI payloads.

## Why Redis?

Redis is suitable for short-lived OAuth state and cache/session-adjacent data that should not remain indefinitely in PostgreSQL.

## Why LiveKit?

LiveKit provides room/media infrastructure rather than requiring implementation of WebRTC signaling and participant management.

## Why Docker for Code?

Docker gives code an OS/process boundary and configurable timeout, memory, and CPU limits. It is safer than executing candidate code directly inside the API process.

## Why Not a Monolithic Python Script?

A monolithic script would make routing, state, voice, database, and sandbox concerns harder to test and scale. It would also mix external media lifecycle with HTTP CRUD.

## Why Not Stateless AI Calls?

An interview needs context: transcript, questions, phase, sandbox submissions, resume, job, and turn count. A stateless call would lose control and consistency.

## What Makes It Technically Useful?

It combines voice, resume context, adaptive flow, live code, persistent history, structured reports, and analytics in one workflow.

## What Is Unique?

The combination is more distinctive than any single component: resume-grounded orchestration, LangGraph state, LiveKit voice, Docker code submission, evidence-ledger report generation, and analytics are integrated in one system.

## Trade-offs

- External provider latency and cost.
- Privileged sandbox deployment risk.
- Process-local MemorySaver.
- JSON flexibility at the cost of relational query simplicity.
- AI and report correctness remain probabilistic.
- Legacy bearer compatibility versus a cleaner cookie-only model.

## Failure Analysis

| Failure | Impact | Mitigation |
|---|---|---|
| PostgreSQL unavailable | API/auth/interview persistence fails | Health checks, retry/recovery, backups |
| Redis unavailable | OAuth/cache may fail | Graceful handling and no reliance for durable interview state |
| Groq unavailable | Questions/analysis/report degrade or fail | Provider timeout/fallback UX |
| LiveKit unavailable | Voice room fails | Text/API fallback or clear demo fallback |
| Docker unavailable | Sandbox execution fails | Health endpoint and explicit error |
| Agent unavailable | Room has no voice participant | Agent restart and LiveKit dispatch |

## Scaling Plan

- Split API and agent as already configured.
- Use external/shared checkpoint storage.
- Run sandbox workers separately.
- Queue report and resume analysis jobs.
- Add provider and database circuit breakers.
- Add per-tenant limits and horizontal API replicas.
- Add monitoring and load tests.

## Weaknesses

- MemorySaver needs distributed consideration.
- Docker socket access is too privileged for typical production.
- Tests do not cover every external integration.
- Report generation should be measured for evidence reliability.
- No benchmark evidence should be claimed as fact without running it.

## Improvements with More Time

Add distributed state, sandbox isolation service, queue-backed reports, E2E tests, metrics/tracing, rate limits, normalized report data, and backup/disaster recovery.
