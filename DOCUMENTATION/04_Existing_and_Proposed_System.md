# 4. Existing System and Proposed System

## Existing System Context

Before this solution, the project team identified conventional practice as fragmented: static question banks or disconnected tools generally do not combine voice, resume context, code execution, and report generation.

## Proposed System

InterviewAI integrates:

```mermaid
flowchart TB
    A[Browser] --> B[Next.js UI]
    B --> C[FastAPI]
    C --> D[(PostgreSQL)]
    C --> E[(Redis)]
    B --> F[LiveKit]
    F --> G[LiveKit Agent]
    G --> H[LangGraph]
    H --> I[LLM]
    H --> J[Docker Sandbox]
```

## Advantages over a Static System

| Capability | Static Practice | InterviewAI |
|---|---|---|
| Questions | Predetermined | Generated with resume/job context and adaptive state |
| Interaction | Text or worksheet | Real-time voice |
| Code | External editor | Integrated sandbox submission |
| State | User manually tracks | Persisted interview history/checkpoints |
| Feedback | Generic | Structured scores and report generation |
| Analytics | Usually absent | Skill progression and comparison endpoints |

## System Boundary

The browser and LiveKit are external interaction boundaries. PostgreSQL and Redis are storage boundaries. Groq, Google, LiveKit, and Docker are external/configured dependencies. The application code controls requests and state transitions inside those boundaries.
