# File: `src/schemas/user.py`

## 1. File Path

- Repository path: `src/schemas/user.py`
- Source file line count: 47

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from pydantic import BaseModel, ConfigDict, EmailStr, Field` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 6 | Class | `UserCreate` |
| 14 | Class | `UserLogin` |
| 21 | Class | `UserResponse` |
| 37 | Class | `Token` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""User-related Pydantic schemas."""` |
| 2 | `` |
| 3 | `from pydantic import BaseModel, ConfigDict, EmailStr, Field` |
| 4 | `` |
| 5 | `` |
| 6 | `class UserCreate(BaseModel):` |
| 7 | `    """Schema for user registration."""` |
| 8 | `` |
| 9 | `    email: EmailStr` |
| 10 | `    password: str = Field(..., min_length=8, max_length=100)` |
| 11 | `    full_name: str \| None = Field(None, max_length=255)` |
| 12 | `` |
| 13 | `` |
| 14 | `class UserLogin(BaseModel):` |
| 15 | `    """Schema for user login."""` |
| 16 | `` |
| 17 | `    email: EmailStr` |
| 18 | `    password: str` |
| 19 | `` |
| 20 | `` |
| 21 | `class UserResponse(BaseModel):` |
| 22 | `    """Schema for user response."""` |
| 23 | `` |
| 24 | `    id: int` |
| 25 | `    email: str` |
| 26 | `    full_name: str \| None` |
| 27 | `    avatar_url: str \| None = None` |
| 28 | `    auth_provider: str = "local"` |
| 29 | `    is_active: bool` |
| 30 | `    is_verified: bool` |
| 31 | `    created_at: str` |
| 32 | `    last_login_at: str \| None = None` |
| 33 | `` |
| 34 | `    model_config = ConfigDict(from_attributes=True)` |
| 35 | `` |
| 36 | `` |
| 37 | `class Token(BaseModel):` |
| 38 | `    """Schema for authentication token response.` |
| 39 | `` |
| 40 | `    ``access_token`` is retained for backwards compatibility with API clients` |
| 41 | `    that still use Bearer authentication. The web frontend ignores it and uses` |
| 42 | `    the HttpOnly session cookies instead.` |
| 43 | `    """` |
| 44 | `` |
| 45 | `    access_token: str` |
| 46 | `    token_type: str = "bearer"` |
| 47 | `    user: UserResponse \| None = None` |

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
