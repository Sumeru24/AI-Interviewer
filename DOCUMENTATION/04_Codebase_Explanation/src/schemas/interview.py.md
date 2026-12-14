# File: `src/schemas/interview.py`

## 1. File Path

- Repository path: `src/schemas/interview.py`
- Source file line count: 86

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from typing import Literal, Optional` |
| 4 | `from datetime import datetime` |
| 5 | `from pydantic import BaseModel, Field` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 11 | Class | `InterviewCreate` |
| 30 | Class | `InterviewResponse` |
| 56 | Class | `Config` |
| 60 | Class | `InterviewStart` |
| 66 | Class | `InterviewRespond` |
| 73 | Class | `InterviewComplete` |
| 79 | Class | `InterviewSubmitCode` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Interview-related Pydantic schemas."""` |
| 2 | `` |
| 3 | `from typing import Literal, Optional` |
| 4 | `from datetime import datetime` |
| 5 | `from pydantic import BaseModel, Field` |
| 6 | `` |
| 7 | `QuestionStyle = Literal["mixed", "technical", "behavioral"]` |
| 8 | `InterviewDuration = Literal[10, 20, 45]` |
| 9 | `` |
| 10 | `` |
| 11 | `class InterviewCreate(BaseModel):` |
| 12 | `    """Schema for creating a new interview."""` |
| 13 | `` |
| 14 | `    resume_id: Optional[int] = Field(` |
| 15 | `        None, description="Resume ID to base interview on")` |
| 16 | `    title: str = Field(..., description="Interview title")` |
| 17 | `    job_description: Optional[str] = Field(` |
| 18 | `        None, description="Job description/requirements for the position"` |
| 19 | `    )` |
| 20 | `    question_style: QuestionStyle = Field(` |
| 21 | `        default="mixed",` |
| 22 | `        description="Question style: mixed (technical + behavioral), technical, or behavioral",` |
| 23 | `    )` |
| 24 | `    duration_minutes: InterviewDuration = Field(` |
| 25 | `        default=45,` |
| 26 | `        description="Interview duration in minutes: 10, 20, or 45",` |
| 27 | `    )` |
| 28 | `` |
| 29 | `` |
| 30 | `class InterviewResponse(BaseModel):` |
| 31 | `    """Schema for interview response."""` |
| 32 | `` |
| 33 | `    id: int` |
| 34 | `    user_id: int` |
| 35 | `    resume_id: Optional[int]` |
| 36 | `    title: str` |
| 37 | `    status: str` |
| 38 | `    conversation_history: Optional[list[dict]] = None` |
| 39 | `    resume_context: Optional[dict] = None` |
| 40 | `    job_description: Optional[str] = None` |
| 41 | `    question_style: QuestionStyle = "mixed"` |
| 42 | `    duration_minutes: int = 45` |
| 43 | `    feedback: Optional[dict] = None` |
| 44 | `    report_status: str = "not_generated"` |
| 45 | `    report_generated_at: Optional[str] = None` |
| 46 | `    turn_count: int` |
| 47 | `    current_message: Optional[str] = Field(` |
| 48 | `        None, description="Current AI message to display")` |
| 49 | `    sandbox: Optional[dict] = Field(` |
| 50 | `        None, description="Sandbox state including initial_code, exercise_description, etc.")` |
| 51 | `    started_at: Optional[str] = None` |
| 52 | `    completed_at: Optional[str] = None` |
| 53 | `    created_at: str` |
| 54 | `    updated_at: str` |
| 55 | `` |
| 56 | `    class Config:` |
| 57 | `        from_attributes = True` |
| 58 | `` |
| 59 | `` |
| 60 | `class InterviewStart(BaseModel):` |
| 61 | `    """Schema for starting an interview."""` |
| 62 | `` |
| 63 | `    interview_id: int` |
| 64 | `` |
| 65 | `` |
| 66 | `class InterviewRespond(BaseModel):` |
| 67 | `    """Schema for submitting a response to the interview."""` |
| 68 | `` |
| 69 | `    interview_id: int` |
| 70 | `    message: str = Field(..., description="User's response message")` |
| 71 | `` |
| 72 | `` |
| 73 | `class InterviewComplete(BaseModel):` |
| 74 | `    """Schema for completing an interview."""` |
| 75 | `` |
| 76 | `    interview_id: int` |
| 77 | `` |
| 78 | `` |
| 79 | `class InterviewSubmitCode(BaseModel):` |
| 80 | `    """Schema for submitting code during an interview."""` |
| 81 | `` |
| 82 | `    interview_id: int` |
| 83 | `    code: str = Field(..., description="Code to execute and review")` |
| 84 | `    language: str = Field(` |
| 85 | `        default="python", description="Programming language (python, javascript)"` |
| 86 | `    )` |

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
