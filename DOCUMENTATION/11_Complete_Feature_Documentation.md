# 11. Complete Feature Documentation

## Authentication

### Implemented

- Local registration/login
- HttpOnly access and refresh cookies
- Database-backed refresh sessions
- Legacy Bearer support
- Google PKCE/OIDC OAuth
- Account linking where an existing email is found
- Session expiration and revocation
- Origin-check middleware for cookie-changing operations

## Resume Management

- Multipart PDF upload
- File validation and 10 MB configured limit
- PDF text extraction
- Structured resume parsing
- Pending/processing/completed/failed status
- Ownership checks

## Interview Lifecycle

- Create pending interview
- Select resume, title, job description, question style, duration
- Mark interview in progress
- Execute LangGraph action flow
- Submit text/user response
- Submit code
- Complete interview
- Store conversation and turn count
- Delete owned interview

## Voice

- LiveKit room/token creation
- Browser audio/video room components
- Groq STT
- LiveKit Cartesia TTS
- Question silence check and fallback
- Text/audio test support

## Adaptive Orchestration

The graph includes greeting, input ingest, intent detection, answer evaluation, next-action decision, question, follow-up, sandbox guidance, code review, evaluation, closing, and turn finalization.

## Code Sandbox

- Docker container execution
- Timeout/memory/CPU settings
- Execution result with stdout/stderr/exit code
- Session-oriented and direct execution routes
- Code submissions stored in interview history

## Feedback and Reports

- Legacy feedback generator
- Structured response and code analysis
- Evidence ledger built from checkpoints/transcript/code submissions
- Intelligence report with scores, mistakes, communication, roadmap, and verdict
- Stale report recovery and background report generation
- Report polling data in the frontend

## Analytics

- Overall user analytics
- Skill averages
- Skill progression
- Interview skill breakdown
- Cross-interview comparison
- Career-readiness UI

## Feature Status Table

| Feature | Status |
|---|---|
| Local account | Implemented |
| Google OAuth | Implemented |
| Resume upload/parser | Implemented |
| Voice LiveKit interview | Implemented |
| LangGraph adaptive flow | Implemented |
| Docker code sandbox | Implemented |
| Structured report | Implemented |
| Analytics dashboards | Implemented |
| Payment/employer/recruiter systems | Not implemented in verified code |
| Distributed external state | Not verified as implemented |
