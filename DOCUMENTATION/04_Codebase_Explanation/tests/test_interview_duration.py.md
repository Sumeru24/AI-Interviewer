# File: `tests/test_interview_duration.py`

## 1. File Path

- Repository path: `tests/test_interview_duration.py`
- Source file line count: 56

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `from datetime import datetime, timedelta, timezone` |
| 2 | `from types import SimpleNamespace` |
| 4 | `import pytest` |
| 5 | `from fastapi import HTTPException` |
| 6 | `from pydantic import ValidationError` |
| 8 | `from src.api.v1.endpoints import interviews as interview_endpoints` |
| 9 | `from src.schemas.interview import InterviewCreate` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 13 | Function | `test_interview_create_accepts_supported_durations` |
| 22 | Function | `test_interview_create_defaults_to_45_minutes` |
| 28 | Function | `test_interview_create_rejects_unsupported_duration` |
| 37 | Function | `test_time_limit_uses_interview_duration` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `from datetime import datetime, timedelta, timezone` |
| 2 | `from types import SimpleNamespace` |
| 3 | `` |
| 4 | `import pytest` |
| 5 | `from fastapi import HTTPException` |
| 6 | `from pydantic import ValidationError` |
| 7 | `` |
| 8 | `from src.api.v1.endpoints import interviews as interview_endpoints` |
| 9 | `from src.schemas.interview import InterviewCreate` |
| 10 | `` |
| 11 | `` |
| 12 | `@pytest.mark.parametrize("duration_minutes", [10, 20, 45])` |
| 13 | `def test_interview_create_accepts_supported_durations(duration_minutes: int) -&gt; None:` |
| 14 | `    interview = InterviewCreate(` |
| 15 | `        title="Software Engineer",` |
| 16 | `        duration_minutes=duration_minutes,` |
| 17 | `    )` |
| 18 | `` |
| 19 | `    assert interview.duration_minutes == duration_minutes` |
| 20 | `` |
| 21 | `` |
| 22 | `def test_interview_create_defaults_to_45_minutes() -&gt; None:` |
| 23 | `    interview = InterviewCreate(title="Software Engineer")` |
| 24 | `` |
| 25 | `    assert interview.duration_minutes == 45` |
| 26 | `` |
| 27 | `` |
| 28 | `def test_interview_create_rejects_unsupported_duration() -&gt; None:` |
| 29 | `    with pytest.raises(ValidationError):` |
| 30 | `        InterviewCreate(title="Software Engineer", duration_minutes=15)` |
| 31 | `` |
| 32 | `` |
| 33 | `@pytest.mark.parametrize(` |
| 34 | `    ("duration_minutes", "elapsed_minutes", "expired"),` |
| 35 | `    [(10, 11, True), (20, 11, False), (45, 46, True)],` |
| 36 | `)` |
| 37 | `def test_time_limit_uses_interview_duration(` |
| 38 | `    monkeypatch: pytest.MonkeyPatch,` |
| 39 | `    duration_minutes: int,` |
| 40 | `    elapsed_minutes: int,` |
| 41 | `    expired: bool,` |
| 42 | `) -&gt; None:` |
| 43 | `    now = datetime(2026, 12, 13, tzinfo=timezone.utc)` |
| 44 | `    monkeypatch.setattr(interview_endpoints, "_utcnow", lambda: now)` |
| 45 | `    interview = SimpleNamespace(` |
| 46 | `        status="in_progress",` |
| 47 | `        started_at=now - timedelta(minutes=elapsed_minutes),` |
| 48 | `        duration_minutes=duration_minutes,` |
| 49 | `    )` |
| 50 | `` |
| 51 | `    if expired:` |
| 52 | `        with pytest.raises(HTTPException) as error:` |
| 53 | `            interview_endpoints._ensure_interview_within_time_limit(interview)` |
| 54 | `        assert error.value.status_code == 410` |
| 55 | `    else:` |
| 56 | `        interview_endpoints._ensure_interview_within_time_limit(interview)` |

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
