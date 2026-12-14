# 3. Objectives and Scope

## Primary Objectives

1. Provide candidate account management and secure session handling.
2. Extract resume information and attach it to interview context.
3. Conduct stateful voice interviews with configurable duration and question style.
4. Support live code submissions and sandbox execution.
5. Generate structured feedback and analytics.
6. Persist completed interviews and reports.
7. Support local Docker deployment and hosted deployment.

## In-Scope Features

- Local and Google authentication
- Resume upload, parsing, storage, and analysis
- Interview lifecycle operations
- LiveKit token and room operations
- Groq STT/TTS and LiveKit TTS integrations
- LangGraph decision and action nodes
- Docker sandbox execution
- Feedback, report, insights, and skill analytics
- Alembic database migrations

## Explicitly Out of Scope or Not Documented as Implemented

No claim is made of recruitment by employers, recruiter accounts, automated hiring decisions, payment/billing, mobile-native applications, or distributed multi-region infrastructure unless found in implementation. Any such functionality should be treated as future work.

## Success Measures

The repository can be validated by account creation, protected API access, resume upload and analysis, interview creation/start/completion, LiveKit room connection, code execution, report generation, and analytics retrieval.
