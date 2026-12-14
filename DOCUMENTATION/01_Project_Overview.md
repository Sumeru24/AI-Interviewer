# 1. Project Overview

## What the Project Is

InterviewAI is a voice-based technical interview preparation platform. It combines a Next.js web interface, a FastAPI REST API, PostgreSQL persistence, Redis, LiveKit voice infrastructure, LangGraph interview orchestration, and Docker-based code execution.

## What It Enables

- Account registration and login, including Google OAuth.
- Resume upload and extraction of structured resume information.
- Creation of interviews with a title, resume, job description, question style, and duration.
- Real-time voice interviewing in a LiveKit room.
- Adaptive questions, follow-ups, code-sandbox guidance, and closing behavior.
- Code submission and execution in isolated Docker containers.
- Feedback and a detailed interview intelligence report.
- User analytics and skill progression views.

## Why It Was Developed

The README describes the motivation as realism, immediate feedback, and interactive voice engagement, which conventional interview practice may lack. The implementation therefore combines voice interaction with stateful question flow and code evaluation.

## End Users

| Role | Primary Use |
|---|---|
| Candidate | Registers, uploads a resume, starts interviews, speaks to an interviewer, writes code, and reviews reports |
| System administrator/deployer | Starts services, configures credentials, performs migrations, and monitors health |

## Implemented versus Planned

The repository implements the main interview, voice, resume, authentication, sandbox, report, and analytics flows. Suggestions in any separate roadmap or future section are not claimed as implemented unless this document says so.

## Main Entry Points

- Backend application: `src/main.py`
- API router: `src/api/v1/router.py`
- Database models: `src/models/`
- Frontend application routes: `frontend/app/`
- LiveKit agent: `src/agents/interview_agent.py`
- LangGraph orchestrator: `src/services/orchestrator/`

## Beginner Explanation

Think of InterviewAI as an online mock-interview room. The browser collects interview details and displays results. FastAPI receives actions and verifies the user. LangGraph decides the next interview action. LiveKit sends voice between the candidate and an AI agent. PostgreSQL stores users and interviews, while Docker executes submitted code safely enough to be isolated from the API process.

## Architecture at a Glance

```mermaid
flowchart LR
    Candidate[Candidate Browser] -->|REST + cookies| API[FastAPI]
    Candidate -->|LiveKit WebSocket| LK[LiveKit Room]
    LK --> Agent[LiveKit Agent]
    Agent --> Graph[LangGraph Orchestrator]
    Graph --> Groq[Groq/OpenAI-compatible LLM]
    Graph --> DB[PostgreSQL]
    Graph --> Sandbox[Docker Sandbox]
    API --> DB
    API --> Redis[Redis]
```

Every arrow represents an implemented or configured integration. The LiveKit agent and REST API are separate processes in Docker Compose.
