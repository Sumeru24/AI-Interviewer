# 25. Technical Glossary

| Term | Project-Specific Meaning |
|---|---|
| FastAPI | Async Python web framework used for REST endpoints |
| Pydantic | Request/response and LLM-structured schema validation |
| SQLAlchemy | Async ORM mapping Python classes to PostgreSQL tables |
| Alembic | Database migration tool |
| Redis | Key/value store used for state such as OAuth state/cache |
| HttpOnly cookie | Browser cookie not readable by JavaScript |
| JWT | Signed access-token structure |
| Refresh token | Opaque rotating credential for issuing new access cookies |
| PKCE | OAuth code exchange protection using a verifier/challenge |
| nonce | One-time OAuth/OpenID value binding an ID token |
| Google ID token | Signed identity assertion verified for Google callback |
| LangGraph | StateGraph framework used for interview workflow |
| StateGraph | Explicit graph of nodes and edges |
| Reducer | LangGraph merge rule for append-only fields |
| MemorySaver | In-process graph checkpoint store |
| Thread ID | Graph isolation key, in this project `interview_{id}` |
| STT | Speech-to-text conversion |
| TTS | Text-to-speech conversion |
| LiveKit | Real-time audio/video room infrastructure |
| Agent | LiveKit process participant with STT/LLM/TTS |
| Room | LiveKit media session |
| RTC | Real-time communication |
| Docker SDK | Python client used to create/manage sandbox containers |
| Sandbox | Isolated code-execution environment |
| Resume context | Structured JSON extracted from resume and stored with interview |
| Evidence ledger | Structured report input containing transcript/code/metrics |
| Intelligence report | Detailed interview assessment JSON |
| Instructor | Library patching the AI client for Pydantic-structured output |
| OpenAI-compatible client | HTTP client interface compatible with provider endpoints |
| CORS | Browser origin policy for API access |
| Origin check | Custom middleware validation for credentialed state-changing requests |
| 422 | FastAPI/Pydantic validation status |
| AsyncSession | SQLAlchemy session for non-blocking database operations |
| Background task | FastAPI task after a resume/report request |
| Cascade delete | Database/ORM deletion of dependent entities |
| Health endpoint | `/health` endpoint for liveness |
