# File: `src/schemas/resume.py`

## 1. File Path

- Repository path: `src/schemas/resume.py`
- Source file line count: 38

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from typing import Optional` |
| 4 | `from pydantic import BaseModel, Field` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 7 | Class | `ResumeUpload` |
| 13 | Class | `ResumeAnalysis` |
| 26 | Class | `ResumeResponse` |
| 37 | Class | `Config` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Resume-related Pydantic schemas."""` |
| 2 | `` |
| 3 | `from typing import Optional` |
| 4 | `from pydantic import BaseModel, Field` |
| 5 | `` |
| 6 | `` |
| 7 | `class ResumeUpload(BaseModel):` |
| 8 | `    resume_id: int` |
| 9 | `    file_name: str` |
| 10 | `    message: str = "Resume uploaded successfully"` |
| 11 | `` |
| 12 | `` |
| 13 | `class ResumeAnalysis(BaseModel):` |
| 14 | `    profile: Optional[str] = Field(` |
| 15 | `        None, description="Professional summary, title, objective, or profile information as plain text")` |
| 16 | `    experience: Optional[str] = Field(` |
| 17 | `        None, description="All work experience entries as plain text")` |
| 18 | `    education: Optional[str] = Field(` |
| 19 | `        None, description="All education entries as plain text")` |
| 20 | `    projects: Optional[str] = Field(` |
| 21 | `        None, description="All project entries as plain text")` |
| 22 | `    hobbies: Optional[str] = Field(` |
| 23 | `        None, description="Hobbies, interests, or additional information as plain text")` |
| 24 | `` |
| 25 | `` |
| 26 | `class ResumeResponse(BaseModel):` |
| 27 | `    id: int` |
| 28 | `    user_id: int` |
| 29 | `    file_name: str` |
| 30 | `    file_size: int` |
| 31 | `    file_type: str` |
| 32 | `    analysis_status: str` |
| 33 | `    extracted_data: Optional[dict] = None` |
| 34 | `    created_at: str` |
| 35 | `    updated_at: str` |
| 36 | `` |
| 37 | `    class Config:` |
| 38 | `        from_attributes = True` |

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
