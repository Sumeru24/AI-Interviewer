# 13. Code-Level Documentation

This section points to a file-by-file explanation that preserves the repository source hierarchy.

## Backend Index

- [Python backend and agent files](04_Codebase_Explanation/src/)
- [Frontend TypeScript/TSX files](04_Codebase_Explanation/frontend/)
- [Alembic migrations](04_Codebase_Explanation/alembic/)

## How to Read a File Document

Each file explanation includes:

1. absolute source relationship and repository-relative path;
2. purpose and system responsibility;
3. imports and symbols;
4. numbered source map;
5. execution flow;
6. dependencies;
7. practical example;
8. viva questions;
9. modification impact.

## Critical Execution Files

| File | Why It Matters |
|---|---|
| `src/main.py` | Creates FastAPI and startup lifespan |
| `src/api/v1/router.py` | Registers all API domains |
| `src/api/v1/dependencies.py` | Central authentication |
| `src/models/interview.py` | Interview aggregate persistence |
| `src/services/orchestrator/graph.py` | LangGraph state machine |
| `src/services/orchestrator/langgraph_orchestrator.py` | Graph execution/checkpoint bridge |
| `src/services/data/state_manager.py` | Database/state conversion |
| `src/agents/interview_agent.py` | Voice session lifecycle |
| `src/services/execution/sandbox_service.py` | Docker code execution |
| `src/services/analysis/evidence_builder.py` | Report evidence ledger |
| `src/services/analysis/intelligence_report.py` | Intelligence report generation |
| `frontend/lib/api/client.ts` | Central browser HTTP behavior |
| `frontend/hooks/use-livekit-room.ts` | Voice room connection |
