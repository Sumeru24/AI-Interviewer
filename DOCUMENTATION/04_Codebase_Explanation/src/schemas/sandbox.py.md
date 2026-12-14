# File: `src/schemas/sandbox.py`

## 1. File Path

- Repository path: `src/schemas/sandbox.py`
- Source file line count: 84

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from typing import Optional, Dict` |
| 4 | `from pydantic import BaseModel, Field` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 7 | Class | `CodeExecutionRequest` |
| 28 | Class | `CodeExecutionResponse` |
| 39 | Class | `SandboxSessionCreate` |
| 48 | Class | `SandboxSessionResponse` |
| 57 | Class | `CodeSubmissionRequest` |
| 66 | Class | `CodeReviewResponse` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Sandbox-related Pydantic schemas."""` |
| 2 | `` |
| 3 | `from typing import Optional, Dict` |
| 4 | `from pydantic import BaseModel, Field` |
| 5 | `` |
| 6 | `` |
| 7 | `class CodeExecutionRequest(BaseModel):` |
| 8 | `    """Schema for code execution request."""` |
| 9 | `` |
| 10 | `    code: str = Field(..., description="Code to execute")` |
| 11 | `    language: str = Field(` |
| 12 | `        default="python", description="Programming language (python, javascript)"` |
| 13 | `    )` |
| 14 | `    files: Optional[Dict[str, str]] = Field(` |
| 15 | `        None, description="Additional files (filename -&gt; content)"` |
| 16 | `    )` |
| 17 | `    timeout_seconds: Optional[int] = Field(` |
| 18 | `        None, ge=1, le=300, description="Execution timeout in seconds (1-300)"` |
| 19 | `    )` |
| 20 | `    memory_limit: Optional[str] = Field(` |
| 21 | `        None, description="Memory limit (e.g., '128m', '256m')"` |
| 22 | `    )` |
| 23 | `    cpu_limit: Optional[str] = Field(` |
| 24 | `        None, description="CPU limit (e.g., '0.5' for 50%)"` |
| 25 | `    )` |
| 26 | `` |
| 27 | `` |
| 28 | `class CodeExecutionResponse(BaseModel):` |
| 29 | `    """Schema for code execution response."""` |
| 30 | `` |
| 31 | `    stdout: str = Field(..., description="Standard output")` |
| 32 | `    stderr: str = Field(..., description="Standard error output")` |
| 33 | `    exit_code: int = Field(..., description="Exit code (0 = success)")` |
| 34 | `    execution_time_ms: float = Field(..., description="Execution time in milliseconds")` |
| 35 | `    success: bool = Field(..., description="Whether execution was successful")` |
| 36 | `    error: Optional[str] = Field(None, description="Error message if any")` |
| 37 | `` |
| 38 | `` |
| 39 | `class SandboxSessionCreate(BaseModel):` |
| 40 | `    """Schema for creating a sandbox session."""` |
| 41 | `` |
| 42 | `    interview_id: int = Field(..., description="Associated interview ID")` |
| 43 | `    language: str = Field(` |
| 44 | `        default="python", description="Programming language"` |
| 45 | `    )` |
| 46 | `` |
| 47 | `` |
| 48 | `class SandboxSessionResponse(BaseModel):` |
| 49 | `    """Schema for sandbox session response."""` |
| 50 | `` |
| 51 | `    session_id: str = Field(..., description="Unique session ID")` |
| 52 | `    interview_id: int = Field(..., description="Associated interview ID")` |
| 53 | `    language: str = Field(..., description="Programming language")` |
| 54 | `    created_at: str = Field(..., description="Session creation timestamp")` |
| 55 | `` |
| 56 | `` |
| 57 | `class CodeSubmissionRequest(BaseModel):` |
| 58 | `    """Schema for submitting code for review."""` |
| 59 | `` |
| 60 | `    code: str = Field(..., description="Code to submit")` |
| 61 | `    files: Optional[Dict[str, str]] = Field(` |
| 62 | `        None, description="Additional files"` |
| 63 | `    )` |
| 64 | `` |
| 65 | `` |
| 66 | `class CodeReviewResponse(BaseModel):` |
| 67 | `    """Schema for code review response."""` |
| 68 | `` |
| 69 | `    quality_score: float = Field(` |
| 70 | `        ..., ge=0, le=100, description="Code quality score (0-100)"` |
| 71 | `    )` |
| 72 | `    feedback: str = Field(..., description="Detailed feedback")` |
| 73 | `    strengths: list[str] = Field(..., description="Code strengths")` |
| 74 | `    weaknesses: list[str] = Field(..., description="Code weaknesses")` |
| 75 | `    suggestions: list[str] = Field(..., description="Improvement suggestions")` |
| 76 | `` |
| 77 | `` |
| 78 | `` |
| 79 | `` |
| 80 | `` |
| 81 | `` |
| 82 | `` |
| 83 | `` |
| 84 | `` |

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
