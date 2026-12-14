# File: `src/services/orchestrator/context_builders.py`

## 1. File Path

- Repository path: `src/services/orchestrator/context_builders.py`
- Source file line count: 120

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from typing import TYPE_CHECKING` |
| 6 | `from src.services.orchestrator.types import InterviewState` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 9 | Function | `build_decision_context` |
| 29 | Function | `build_job_context` |
| 44 | Function | `build_resume_context` |
| 74 | Function | `build_conversation_context` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Context builders for interview orchestrator."""` |
| 2 | `` |
| 3 | `from typing import TYPE_CHECKING` |
| 4 | `` |
| 5 | `if TYPE_CHECKING:` |
| 6 | `    from src.services.orchestrator.types import InterviewState` |
| 7 | `` |
| 8 | `` |
| 9 | `def build_decision_context(state: "InterviewState", interview_logger=None) -&gt; dict:` |
| 10 | `    """Build context for decision node."""` |
| 11 | `    ctx = {` |
| 12 | `        "turn": state["turn_count"],` |
| 13 | `        "phase": state.get("phase", "exploration"),` |
| 14 | `        "last_question": state.get("current_question"),` |
| 15 | `        "questions_asked": [q["text"] for q in state.get("questions_asked", [])],` |
| 16 | `        "questions_count": len(state.get("questions_asked", [])),` |
| 17 | `        "active_user_request": state.get("active_user_request"),` |
| 18 | `        "topics_covered": state.get("topics_covered", []),` |
| 19 | `        "sandbox_signals": state.get("sandbox", {}).get("signals", []),` |
| 20 | `        "conversation_length": len(state.get("conversation_history", [])),` |
| 21 | `    }` |
| 22 | `` |
| 23 | `    if interview_logger:` |
| 24 | `        interview_logger.log_context_injection("decision", ctx)` |
| 25 | `` |
| 26 | `    return ctx` |
| 27 | `` |
| 28 | `` |
| 29 | `def build_job_context(state: "InterviewState") -&gt; str:` |
| 30 | `    """Build job description context string.` |
| 31 | `` |
| 32 | `    Args:` |
| 33 | `        state: InterviewState to build context from` |
| 34 | `` |
| 35 | `    Returns:` |
| 36 | `        Formatted job context string` |
| 37 | `    """` |
| 38 | `    job_desc = state.get("job_description")` |
| 39 | `    if not job_desc:` |
| 40 | `        return ""` |
| 41 | `    return f"Job Requirements:\n{job_desc}\n\n"` |
| 42 | `` |
| 43 | `` |
| 44 | `def build_resume_context(state: "InterviewState") -&gt; str:` |
| 45 | `    """Build resume context string for prompts.` |
| 46 | `` |
| 47 | `    Args:` |
| 48 | `        state: InterviewState to build context from` |
| 49 | `` |
| 50 | `    Returns:` |
| 51 | `        Formatted resume context string` |
| 52 | `    """` |
| 53 | `    resume_ctx = state.get("resume_structured", {})` |
| 54 | `    if not resume_ctx:` |
| 55 | `        return "No resume context available."` |
| 56 | `` |
| 57 | `    parts = []` |
| 58 | `    if resume_ctx.get("profile"):` |
| 59 | `        parts.append(f"Profile: {resume_ctx['profile'][:200]}")` |
| 60 | `    if resume_ctx.get("experience"):` |
| 61 | `        parts.append(f"Experience: {resume_ctx['experience'][:300]}")` |
| 62 | `    if resume_ctx.get("education"):` |
| 63 | `        parts.append(f"Education: {resume_ctx['education'][:200]}")` |
| 64 | `    if resume_ctx.get("projects"):` |
| 65 | `        parts.append(f"Projects: {resume_ctx['projects'][:200]}")` |
| 66 | `    if resume_ctx.get("skills"):` |
| 67 | `        parts.append(` |
| 68 | `            f"Skills: {', '.join(resume_ctx['skills'][:10]) if isinstance(resume_ctx['skills'], list) else 'N/A'}"` |
| 69 | `        )` |
| 70 | `` |
| 71 | `    return "\n".join(parts) if parts else "No resume details available."` |
| 72 | `` |
| 73 | `` |
| 74 | `def build_conversation_context(state: "InterviewState", interview_logger=None) -&gt; str:` |
| 75 | `    """Build conversation context string.` |
| 76 | `` |
| 77 | `    Args:` |
| 78 | `        state: InterviewState to build context from` |
| 79 | `        interview_logger: Optional logger for debugging` |
| 80 | `` |
| 81 | `    Returns:` |
| 82 | `        Formatted conversation context string` |
| 83 | `    """` |
| 84 | `    history = state.get("conversation_history", [])` |
| 85 | `    if not history:` |
| 86 | `        ctx_str = "No conversation yet."` |
| 87 | `        if interview_logger:` |
| 88 | `            interview_logger.log_context_injection(` |
| 89 | `                "conversation", {"messages_count": 0})` |
| 90 | `        return ctx_str` |
| 91 | `` |
| 92 | `    context_parts = []` |
| 93 | `    recent_messages = history[-20:]  # Last 20 messages for full context` |
| 94 | `` |
| 95 | `    # Filter and format messages` |
| 96 | `    for msg in recent_messages:` |
| 97 | `        role = msg.get("role", "unknown")` |
| 98 | `        content = msg.get("content", "")` |
| 99 | `` |
| 100 | `        # Skip checkpoint system messages (they're metadata, not conversation)` |
| 101 | `        if role == "system" and "CHECKPOINT" in content:` |
| 102 | `            continue` |
| 103 | `` |
| 104 | `        # Skip invalid messages` |
| 105 | `        if not role or not content:` |
| 106 | `            continue` |
| 107 | `` |
| 108 | `        context_parts.append(f"{role.upper()}: {content[:200]}")` |
| 109 | `` |
| 110 | `    ctx_str = "\n".join(context_parts)` |
| 111 | `` |
| 112 | `    if interview_logger:` |
| 113 | `        interview_logger.log_context_injection("conversation", {` |
| 114 | `            "total_messages": len(history),` |
| 115 | `            "recent_messages_count": len(recent_messages),` |
| 116 | `            "context_length": len(ctx_str),` |
| 117 | `            "last_message_role": history[-1].get("role") if history else None,` |
| 118 | `        })` |
| 119 | `` |
| 120 | `    return ctx_str` |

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
