# 12. Implementation Workflow

## Typical Local Account Flow

```mermaid
sequenceDiagram
    participant U as Candidate
    participant FE as Frontend
    participant API as FastAPI
    participant PG as PostgreSQL

    U->>FE: Submit register form
    FE->>API: POST /auth/register
    API->>API: Validate email/password
    API->>PG: Create user
    API->>PG: Create auth session
    API-->>FE: Set cookies + user JSON
    FE-->>U: Redirect dashboard
```

## Resume Flow

```mermaid
flowchart TD
    Upload[Upload PDF] --> Save[Validate size/type/save file]
    Save --> Record[Create Resume pending record]
    Record --> Background[Background analysis task]
    Background --> Parse[pdfplumber extraction]
    Parse --> LLM[Structured parsing/analysis]
    LLM --> Status[completed or failed]
    Status --> Context[Store extracted_data JSON]
```

## Interview Creation and Start

1. Authenticated user submits `title`, optional resume ID, job description, question style, and duration.
2. API verifies resume ownership and completion status.
3. API stores `resume_context`, duration, style, and status `pending`.
4. Start endpoint changes status to `in_progress` and sets `started_at`.
5. Frontend obtains LiveKit room/token and joins.

## Voice Turn Flow

1. The LiveKit agent boots and extracts interview ID from `interview-{id}`.
2. It loads database state/resources.
3. STT converts candidate speech to text.
4. `OrchestratorLLM` calls the LangGraph orchestrator.
5. State is reconstructed from PostgreSQL.
6. Intent and answer analysis run.
7. The graph chooses and executes the next action.
8. The new message is spoken through TTS.
9. Turn state/checkpoints are persisted.

## Code Flow

1. Frontend displays Monaco-based or code-sandbox UI.
2. User submits code through `/interviews/{id}/submit-code` or sandbox route.
3. Backend executes or reviews code through sandbox/analyzers.
4. Result and quality metadata return to graph/state.
5. The graph produces code-review guidance.
6. State and conversation history are committed.

## Report Flow

1. Report endpoint checks stale status or starts a background task.
2. Evidence ledger extracts transcript turns, code submissions, metrics, and metadata.
3. LLM calls build report sections with source citations.
4. Report validation/maps data into `InterviewIntelligenceReport`.
5. PostgreSQL stores `intelligence_report` and `report_status`.
6. Frontend polls until generated/failed/insufficient.
