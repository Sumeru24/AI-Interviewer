# File: `src/api/v1/endpoints/sandbox.py`

## 1. File Path

- Repository path: `src/api/v1/endpoints/sandbox.py`
- Source file line count: 208

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `import logging` |
| 4 | `from fastapi import APIRouter, Depends, HTTPException, status` |
| 5 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 6 | `from sqlalchemy import select` |
| 8 | `from src.core.database import get_db` |
| 9 | `from src.models.user import User` |
| 10 | `from src.models.interview import Interview` |
| 11 | `from src.api.v1.dependencies import get_current_user` |
| 12 | `from src.schemas.sandbox import (
    CodeExecutionRequest,
    CodeExecutionResponse,
    SandboxSessionCreate,
    SandboxSessionResponse,
    CodeSubmissionRequest,
)` |
| 19 | `from src.services.execution.sandbox_service import SandboxService, Language` |
| 20 | `from src.services.analysis.code_analyzer import CodeAnalyzer` |
| 21 | `from src.services.analysis.code_metrics import get_code_metrics` |
| 109 | `import uuid` |
| 110 | `from datetime import datetime` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 30 | Function | `get_sandbox_service` |
| 39 | Async function | `execute_code` |
| 82 | Async function | `create_session` |
| 135 | Async function | `submit_code` |
| 169 | Async function | `sandbox_health` |
| 190 | Async function | `get_code_metrics_endpoint` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Sandbox endpoints for code execution."""` |
| 2 | `` |
| 3 | `import logging` |
| 4 | `from fastapi import APIRouter, Depends, HTTPException, status` |
| 5 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 6 | `from sqlalchemy import select` |
| 7 | `` |
| 8 | `from src.core.database import get_db` |
| 9 | `from src.models.user import User` |
| 10 | `from src.models.interview import Interview` |
| 11 | `from src.api.v1.dependencies import get_current_user` |
| 12 | `from src.schemas.sandbox import (` |
| 13 | `    CodeExecutionRequest,` |
| 14 | `    CodeExecutionResponse,` |
| 15 | `    SandboxSessionCreate,` |
| 16 | `    SandboxSessionResponse,` |
| 17 | `    CodeSubmissionRequest,` |
| 18 | `)` |
| 19 | `from src.services.execution.sandbox_service import SandboxService, Language` |
| 20 | `from src.services.analysis.code_analyzer import CodeAnalyzer` |
| 21 | `from src.services.analysis.code_metrics import get_code_metrics` |
| 22 | `` |
| 23 | `logger = logging.getLogger(__name__)` |
| 24 | `router = APIRouter()` |
| 25 | `` |
| 26 | `# Shared sandbox service instance (thread-safe, can handle concurrent requests)` |
| 27 | `_sandbox_service = None` |
| 28 | `` |
| 29 | `` |
| 30 | `def get_sandbox_service() -&gt; SandboxService:` |
| 31 | `    """Get or create shared sandbox service instance."""` |
| 32 | `    global _sandbox_service` |
| 33 | `    if _sandbox_service is None:` |
| 34 | `        _sandbox_service = SandboxService()` |
| 35 | `    return _sandbox_service` |
| 36 | `` |
| 37 | `` |
| 38 | `@router.post("/execute", response_model=CodeExecutionResponse)` |
| 39 | `async def execute_code(` |
| 40 | `    request: CodeExecutionRequest,` |
| 41 | `    user: User = Depends(get_current_user),` |
| 42 | `):` |
| 43 | `    """` |
| 44 | `    Execute code in isolated sandbox container.` |
| 45 | `` |
| 46 | `    Supports Python and JavaScript.` |
| 47 | `    """` |
| 48 | `    try:` |
| 49 | `        # Validate language` |
| 50 | `        try:` |
| 51 | `            language = Language(request.language.lower())` |
| 52 | `        except ValueError:` |
| 53 | `            raise HTTPException(` |
| 54 | `                status_code=status.HTTP_400_BAD_REQUEST,` |
| 55 | `                detail=f"Unsupported language: {request.language}. Supported: python, javascript",` |
| 56 | `            )` |
| 57 | `` |
| 58 | `        sandbox_service = get_sandbox_service()` |
| 59 | `        logger.info(f"User {user.id} executing {language.value} code")` |
| 60 | `        result = await sandbox_service.execute_code(` |
| 61 | `            code=request.code,` |
| 62 | `            language=language,` |
| 63 | `            files=request.files,` |
| 64 | `            timeout_seconds=request.timeout_seconds,` |
| 65 | `            memory_limit=request.memory_limit,` |
| 66 | `            cpu_limit=request.cpu_limit,` |
| 67 | `        )` |
| 68 | `` |
| 69 | `        return CodeExecutionResponse(**result.to_dict())` |
| 70 | `` |
| 71 | `    except HTTPException:` |
| 72 | `        raise` |
| 73 | `    except Exception as e:` |
| 74 | `        logger.error(f"Error executing code: {e}", exc_info=True)` |
| 75 | `        raise HTTPException(` |
| 76 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 77 | `            detail=f"Failed to execute code: {str(e)}",` |
| 78 | `        )` |
| 79 | `` |
| 80 | `` |
| 81 | `@router.post("/session", response_model=SandboxSessionResponse, status_code=status.HTTP_201_CREATED)` |
| 82 | `async def create_session(` |
| 83 | `    request: SandboxSessionCreate,` |
| 84 | `    user: User = Depends(get_current_user),` |
| 85 | `    db: AsyncSession = Depends(get_db),` |
| 86 | `):` |
| 87 | `    """` |
| 88 | `    Create a sandbox session for an interview.` |
| 89 | `` |
| 90 | `    Sessions allow tracking code submissions across an interview.` |
| 91 | `    """` |
| 92 | `    try:` |
| 93 | `        # Verify interview exists and belongs to user` |
| 94 | `        result = await db.execute(` |
| 95 | `            select(Interview).where(` |
| 96 | `                Interview.id == request.interview_id,` |
| 97 | `                Interview.user_id == user.id,` |
| 98 | `            )` |
| 99 | `        )` |
| 100 | `        interview = result.scalar_one_or_none()` |
| 101 | `` |
| 102 | `        if not interview:` |
| 103 | `            raise HTTPException(` |
| 104 | `                status_code=status.HTTP_404_NOT_FOUND,` |
| 105 | `                detail="Interview not found",` |
| 106 | `            )` |
| 107 | `` |
| 108 | `        # Generate session ID (in production, store in database)` |
| 109 | `        import uuid` |
| 110 | `        from datetime import datetime` |
| 111 | `` |
| 112 | `        session_id = str(uuid.uuid4())` |
| 113 | `` |
| 114 | `        # TODO: Store session in database (create SandboxSession model)` |
| 115 | `        # For now, return session info` |
| 116 | `` |
| 117 | `        return SandboxSessionResponse(` |
| 118 | `            session_id=session_id,` |
| 119 | `            interview_id=request.interview_id,` |
| 120 | `            language=request.language,` |
| 121 | `            created_at=datetime.utcnow().isoformat(),` |
| 122 | `        )` |
| 123 | `` |
| 124 | `    except HTTPException:` |
| 125 | `        raise` |
| 126 | `    except Exception as e:` |
| 127 | `        logger.error(f"Error creating session: {e}", exc_info=True)` |
| 128 | `        raise HTTPException(` |
| 129 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 130 | `            detail="Failed to create session",` |
| 131 | `        )` |
| 132 | `` |
| 133 | `` |
| 134 | `@router.post("/session/{session_id}/code", response_model=CodeExecutionResponse)` |
| 135 | `async def submit_code(` |
| 136 | `    session_id: str,` |
| 137 | `    request: CodeSubmissionRequest,` |
| 138 | `    user: User = Depends(get_current_user),` |
| 139 | `):` |
| 140 | `    """` |
| 141 | `    Submit code for execution in a sandbox session.` |
| 142 | `` |
| 143 | `    Note: In production, verify session belongs to user and interview.` |
| 144 | `    """` |
| 145 | `    try:` |
| 146 | `        # TODO: Load session from database and verify ownership` |
| 147 | `        # For now, use default language (python)` |
| 148 | `        language = Language.PYTHON` |
| 149 | `` |
| 150 | `        sandbox_service = get_sandbox_service()` |
| 151 | `        logger.info(f"User {user.id} submitting code to session {session_id}")` |
| 152 | `        result = await sandbox_service.execute_code(` |
| 153 | `            code=request.code,` |
| 154 | `            language=language,` |
| 155 | `            files=request.files,` |
| 156 | `        )` |
| 157 | `` |
| 158 | `        return CodeExecutionResponse(**result.to_dict())` |
| 159 | `` |
| 160 | `    except Exception as e:` |
| 161 | `        logger.error(f"Error submitting code: {e}", exc_info=True)` |
| 162 | `        raise HTTPException(` |
| 163 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 164 | `            detail=f"Failed to execute code: {str(e)}",` |
| 165 | `        )` |
| 166 | `` |
| 167 | `` |
| 168 | `@router.get("/health")` |
| 169 | `async def sandbox_health():` |
| 170 | `    """Check sandbox service health."""` |
| 171 | `    try:` |
| 172 | `        sandbox_service = get_sandbox_service()` |
| 173 | `        is_healthy = await sandbox_service.health_check()` |
| 174 | `` |
| 175 | `        if not is_healthy:` |
| 176 | `            return {` |
| 177 | `                "status": "degraded",` |
| 178 | `                "message": "Docker not available, using fallback execution",` |
| 179 | `            }` |
| 180 | `` |
| 181 | `        return {"status": "healthy", "message": "Sandbox service operational"}` |
| 182 | `    except Exception as e:` |
| 183 | `        return {` |
| 184 | `            "status": "unhealthy",` |
| 185 | `            "message": f"Sandbox service error: {str(e)}",` |
| 186 | `        }` |
| 187 | `` |
| 188 | `` |
| 189 | `@router.get("/metrics")` |
| 190 | `async def get_code_metrics_endpoint(` |
| 191 | `    user: User = Depends(get_current_user),` |
| 192 | `    interview_id: int \| None = None,` |
| 193 | `):` |
| 194 | `    """Get code execution metrics."""` |
| 195 | `    try:` |
| 196 | `        metrics = get_code_metrics()` |
| 197 | `` |
| 198 | `        if interview_id:` |
| 199 | `            return metrics.get_interview_metrics(interview_id)` |
| 200 | `        else:` |
| 201 | `            return metrics.get_user_metrics(user.id)` |
| 202 | `` |
| 203 | `    except Exception as e:` |
| 204 | `        logger.error(f"Error getting metrics: {e}", exc_info=True)` |
| 205 | `        raise HTTPException(` |
| 206 | `            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,` |
| 207 | `            detail="Failed to get metrics",` |
| 208 | `        )` |

## 7. Variables and Data Structures

Variables, parameters, typed state, JSX props, Pydantic fields, or SQLAlchemy fields appear in the numbered source map. Read the declaration and the surrounding control flow together.

## 8. Input and Output

- Inputs may include HTTP data, user actions, state dictionaries, database entities, provider responses, or code strings.
- Outputs may include rendered UI, Pydantic/JSON responses, database mutations, graph state, Docker results, or logs.
- Exact input/output names are identified in the source map and symbol table.

## 9. Logic and Algorithms

Follow the source top-down:

1. declarations/imports establish dependencies;
2. functions/classes define behavior;
3. conditionals and loops implement decisions;
4. calls update database/AI/voice/UI state;
5. returned values become route responses or component output.

## 10. Execution Flow

Trace calls into this file from a route, page, graph, LiveKit session, or test. In frontend files, export a component/function and use it from an importing module. In backend files, FastAPI, LangGraph, or SQLAlchemy calls may invoke it.

## 11. Dependencies on Other Files

The import/dependency table is the direct evidence. Remove or change a dependency only after checking callers and circular imports.

## 12. Contribution to the Complete Project

This source unit supplies a verified implementation responsibility. It is not a standalone feature by itself; it participates in the higher-level flow described in sections 5, 7, 8, 11, and 12.

## 13. Practical Example

Use the source in context: start the relevant route/page/graph step, provide valid input, and observe the output or persisted state named in this file.

Example debugging procedure:

1. set breakpoints at its first and last meaningful lines;
2. inspect actual input;
3. step through branch decisions;
4. inspect state after the call;
5. confirm the resulting response or UI.

## 14. Possible Viva Questions

- What is the purpose of this file?
- Which system component owns this responsibility?
- Which symbols in this file are most important?
- What input does it receive?
- What output or side effect does it produce?
- Which other files does it depend on?
- What would break if this file were removed?
- What would happen if one of its external dependencies failed?
- How would you test this file?

## 15. Modification Impact

- **Remove the file:** imports or route/component registration can fail immediately.
- **Change function behavior:** callers may receive wrong state, UI, or API output.
- **Change types/schema:** Pydantic or TypeScript consumers may validate differently.
- **Change external calls:** latency, fallback, credentials, and error handling change.
- **Change persistence:** database and state conversion may become inconsistent.
