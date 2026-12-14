# 22. Team Member Preparation Guide

## 15-Minute Whole-Project Explanation

1. **Problem:** static practice lacks realistic voice, context, code, and feedback.
2. **Frontend:** Next.js provides routes and UI.
3. **Backend:** FastAPI validates and authenticates requests.
4. **Database:** PostgreSQL stores users/resumes/interviews; Redis supports auth/cache.
5. **Voice:** LiveKit carries real-time speech; agent performs STT/LLM/TTS.
6. **Orchestration:** LangGraph maintains state and decides next action.
7. **Sandbox:** Docker executes submitted code under limits.
8. **Report:** Evidence is collected and structured report is generated.
9. **Deployment:** Docker Compose starts all local services.

## Module Responsibilities

| Module | Every Member Should Know |
|---|---|
| Frontend app | API client, route protection, LiveKit UI |
| Auth | Cookie/JWT/session and Google OAuth |
| Resume | Upload, parse, store, status |
| Interview | Lifecycle and transcript/report persistence |
| Orchestrator | Node graph and state |
| Voice | Agent/session/room/STS/TTS |
| Sandbox | Docker result and limits |
| Report | Evidence, schemas, LLM generation |
| Database | Four primary entities and migrations |

## Questions Every Member Must Answer

- What problem does the project solve?
- Which service receives a browser request?
- How does authentication prove identity?
- How is one user isolated from another?
- What happens when an interview starts?
- How does the agent know the interview ID?
- How does LangGraph choose a question?
- Where is interview state persisted?
- How does code execute safely?
- How is a report generated?
- What are the major limitations?

## Module-Specific Preparation

### Frontend member

Study [frontend API client](../frontend/lib/api/client.ts), auth store, protected route, LiveKit hook, interview detail page, and report view.

### Backend/API member

Study router, dependencies, endpoint ownership checks, Pydantic schemas, and exception handling.

### Database member

Study models, relationships, migrations, JSON fields, cascade behavior, and state conversion.

### AI/voice member

Study LangGraph types/graph/nodes, agent resources, STT/TTS, silence handling, and report evidence.

### Sandbox/DevOps member

Study Docker SDK service, compose resources, volume/socket access, health, migrations, and deployment.

## Mock External Examiner Interview

Examinee: "The system is Next.js + FastAPI."

Examiner: "What is the backend responsible for?"

Answer: "REST routes, validation, authentication, persistence, external room operations, report generation, and ownership enforcement. Voice media itself is handled by LiveKit, while domain decision flow is handled by LangGraph."

Examinee: "How does state survive a server restart?"

Answer: "Conversation history and turn count are stored in PostgreSQL. MemorySaver is in-process for active graph execution, so it may need external checkpoint storage for full distributed restart guarantees."

## 5-Minute Team Handoff Script

Start with the candidate flow, then separate the browser, API, voice, graph, storage, and sandbox into responsibilities. End with a limitation and a verified future improvement.
