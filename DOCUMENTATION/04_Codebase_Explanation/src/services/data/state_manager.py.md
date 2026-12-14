# File: `src/services/data/state_manager.py`

## 1. File Path

- Repository path: `src/services/data/state_manager.py`
- Source file line count: 229

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from datetime import datetime, timezone` |
| 4 | `from typing import TYPE_CHECKING, Optional` |
| 5 | `from src.models.interview import Interview` |
| 8 | `from src.services.orchestrator.types import InterviewState` |
| 9 | `from src.models.user import User` |
| 25 | `import logging` |
| 195 | `import logging` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 12 | Function | `interview_to_state` |
| 185 | Function | `state_to_interview` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Service for managing interview state between database and LangGraph."""` |
| 2 | `` |
| 3 | `from datetime import datetime, timezone` |
| 4 | `from typing import TYPE_CHECKING, Optional` |
| 5 | `from src.models.interview import Interview` |
| 6 | `` |
| 7 | `if TYPE_CHECKING:` |
| 8 | `    from src.services.orchestrator.types import InterviewState` |
| 9 | `    from src.models.user import User` |
| 10 | `` |
| 11 | `` |
| 12 | `def interview_to_state(interview: Interview, user: Optional["User"] = None) -&gt; "InterviewState":` |
| 13 | `    """Convert Interview model to LangGraph state with robust structure.` |
| 14 | `` |
| 15 | `    Args:` |
| 16 | `        interview: Interview model to convert` |
| 17 | `        user: Optional User model for extracting candidate name` |
| 18 | `` |
| 19 | `    Returns:` |
| 20 | `        InterviewState with all required fields` |
| 21 | `` |
| 22 | `    Raises:` |
| 23 | `        ValueError: If interview data is invalid` |
| 24 | `    """` |
| 25 | `    import logging` |
| 26 | `    logger = logging.getLogger(__name__)` |
| 27 | `` |
| 28 | `    if user and interview.user_id != user.id:` |
| 29 | `        logger.error(` |
| 30 | `            f"Interview {interview.id} does not belong to user {user.id}")` |
| 31 | `        raise ValueError(` |
| 32 | `            f"Interview {interview.id} does not belong to user {user.id}")` |
| 33 | `` |
| 34 | `    # Extract data in single pass through conversation_history` |
| 35 | `    code_submissions = []` |
| 36 | `    checkpoints = []` |
| 37 | `    questions_asked = []` |
| 38 | `` |
| 39 | `    candidate_name = None` |
| 40 | `    try:` |
| 41 | `        if user and user.full_name:` |
| 42 | `            candidate_name = user.full_name` |
| 43 | `        elif hasattr(interview, 'user') and interview.user and interview.user.full_name:` |
| 44 | `            candidate_name = interview.user.full_name` |
| 45 | `        if not candidate_name and interview.resume_context:` |
| 46 | `            resume_data = interview.resume_context` |
| 47 | `            if isinstance(resume_data, dict):` |
| 48 | `                profile = resume_data.get('profile', '')` |
| 49 | `                if profile and isinstance(profile, str):` |
| 50 | `                    words = profile.split()` |
| 51 | `                    if words:` |
| 52 | `                        candidate_name = words[0]` |
| 53 | `    except Exception:` |
| 54 | `        pass` |
| 55 | `` |
| 56 | `    if interview.conversation_history:` |
| 57 | `        for msg in interview.conversation_history:` |
| 58 | `            if msg.get("metadata", {}).get("type") == "code_review":` |
| 59 | `                code_submissions.append({` |
| 60 | `                    "code": msg.get("metadata", {}).get("code", ""),` |
| 61 | `                    "language": msg.get("metadata", {}).get("language", "python"),` |
| 62 | `                    "execution_result": msg.get("metadata", {}).get("execution_result"),` |
| 63 | `                    "code_quality": msg.get("metadata", {}).get("code_quality"),` |
| 64 | `                    "timestamp": msg.get("timestamp"),` |
| 65 | `                })` |
| 66 | `` |
| 67 | `            if (msg.get("role") == "system" and` |
| 68 | `                    msg.get("content", "").startswith("CHECKPOINT:")):` |
| 69 | `                checkpoint_id = msg.get("content", "").replace("CHECKPOINT: ", "")` |
| 70 | `                checkpoints.append(checkpoint_id)` |
| 71 | `` |
| 72 | `            if msg.get("role") == "assistant" and msg.get("metadata", {}).get("question_record"):` |
| 73 | `                questions_asked.append(msg["metadata"]["question_record"])` |
| 74 | `` |
| 75 | `    sandbox_submissions = code_submissions.copy()` |
| 76 | `    resume_exploration = {}` |
| 77 | `    duration_minutes = int(` |
| 78 | `        getattr(interview, "duration_minutes", 45)` |
| 79 | `        or 45` |
| 80 | `    )` |
| 81 | `    remaining_minutes = float(duration_minutes)` |
| 82 | `    if interview.started_at:` |
| 83 | `        started_at = interview.started_at` |
| 84 | `        if started_at.tzinfo is None:` |
| 85 | `            started_at = started_at.replace(tzinfo=timezone.utc)` |
| 86 | `        elapsed_minutes = (` |
| 87 | `            datetime.now(timezone.utc) - started_at` |
| 88 | `        ).total_seconds() / 60` |
| 89 | `        remaining_minutes = max(0.0, duration_minutes - elapsed_minutes)` |
| 90 | `` |
| 91 | `    # Sanitize conversation_history: filter messages with mismatched interview_id or invalid timestamps` |
| 92 | `    conversation_history = interview.conversation_history or []` |
| 93 | `    sanitized_history = []` |
| 94 | `    filtered_count = 0` |
| 95 | `    for msg in conversation_history:` |
| 96 | `        if msg.get("role") == "system" and "CHECKPOINT" in msg.get("content", ""):` |
| 97 | `            continue` |
| 98 | `        if msg.get("role") and msg.get("content"):` |
| 99 | `            msg_interview_id = msg.get("metadata", {}).get("interview_id")` |
| 100 | `            if msg_interview_id and msg_interview_id != interview.id:` |
| 101 | `                logger.warning(` |
| 102 | `                    f"Filtering message with wrong interview_id in interview {interview.id}: "` |
| 103 | `                    f"expected {interview.id}, got {msg_interview_id}"` |
| 104 | `                )` |
| 105 | `                filtered_count += 1` |
| 106 | `                continue` |
| 107 | `            ` |
| 108 | `            # Validate timestamp to catch messages from previous interviews` |
| 109 | `            msg_timestamp = msg.get("timestamp")` |
| 110 | `            if msg_timestamp and interview.created_at:` |
| 111 | `                try:` |
| 112 | `                    if isinstance(msg_timestamp, str):` |
| 113 | `                        msg_dt = datetime.fromisoformat(msg_timestamp.replace('Z', '+00:00'))` |
| 114 | `                    else:` |
| 115 | `                        msg_dt = msg_timestamp` |
| 116 | `                    ` |
| 117 | `                    if msg_dt &lt; interview.created_at:` |
| 118 | `                        logger.warning(` |
| 119 | `                            f"Filtering message with timestamp before interview creation in interview {interview.id}: "` |
| 120 | `                            f"message: {msg_timestamp}, created: {interview.created_at}"` |
| 121 | `                        )` |
| 122 | `                        filtered_count += 1` |
| 123 | `                        continue` |
| 124 | `                except Exception:` |
| 125 | `                    pass` |
| 126 | `            ` |
| 127 | `            sanitized_history.append(msg)` |
| 128 | `    ` |
| 129 | `    if filtered_count &gt; 0:` |
| 130 | `        logger.warning(` |
| 131 | `            f"Filtered out {filtered_count} potentially contaminated messages from interview {interview.id}"` |
| 132 | `        )` |
| 133 | `` |
| 134 | `    state: "InterviewState" = {` |
| 135 | `        "interview_id": interview.id,` |
| 136 | `        "user_id": interview.user_id,` |
| 137 | `        "resume_id": interview.resume_id,` |
| 138 | `        "candidate_name": candidate_name,` |
| 139 | `        "resume_structured": interview.resume_context or {},` |
| 140 | `        "job_description": interview.job_description,` |
| 141 | `        "conversation_history": sanitized_history,` |
| 142 | `        "turn_count": interview.turn_count,` |
| 143 | `        "duration_minutes": duration_minutes,` |
| 144 | `        "remaining_minutes": remaining_minutes,` |
| 145 | `        "questions_asked": questions_asked,` |
| 146 | `        "current_question": None,` |
| 147 | `        "current_question_reference": None,` |
| 148 | `        "question_style": getattr(interview, "question_style", None) or "mixed",` |
| 149 | `        "resume_exploration": resume_exploration,` |
| 150 | `        "detected_intents": [],` |
| 151 | `        "active_user_request": None,` |
| 152 | `        "sandbox": {` |
| 153 | `            "is_active": len(code_submissions) &gt; 0,` |
| 154 | `            "last_activity_ts": 0.0,` |
| 155 | `            "submissions": sandbox_submissions,` |
| 156 | `            "signals": ["code_submitted"] if code_submissions else [],` |
| 157 | `            "initial_code": "",` |
| 158 | `            "exercise_description": "",` |
| 159 | `            "exercise_difficulty": "medium",` |
| 160 | `            "exercise_hints": [],` |
| 161 | `            "last_code_snapshot": "",` |
| 162 | `            "last_poll_time": 0.0,` |
| 163 | `        },` |
| 164 | `        "phase": "intro",` |
| 165 | `        "last_node": "",` |
| 166 | `        "next_node": None,` |
| 167 | `        "checkpoints": checkpoints,` |
| 168 | `        "answer_quality": 0.0,` |
| 169 | `        "answer_assessment": None,` |
| 170 | `        "answer_feedback": None,` |
| 171 | `        "awaiting_answer": False,` |
| 172 | `        "last_action": None,` |
| 173 | `        "next_message": None,` |
| 174 | `        "last_response": None,` |
| 175 | `        "current_code": None,` |
| 176 | `        "code_execution_result": None,` |
| 177 | `        "code_quality": None,` |
| 178 | `        "code_submissions": code_submissions,` |
| 179 | `        "feedback": interview.feedback,` |
| 180 | `    }` |
| 181 | `` |
| 182 | `    return state` |
| 183 | `` |
| 184 | `` |
| 185 | `def state_to_interview(state: "InterviewState", interview: Interview) -&gt; None:` |
| 186 | `    """Update Interview model from LangGraph state.` |
| 187 | `` |
| 188 | `    Args:` |
| 189 | `        state: InterviewState to convert` |
| 190 | `        interview: Interview model to update` |
| 191 | `` |
| 192 | `    Raises:` |
| 193 | `        ValueError: If state interview_id doesn't match interview.id` |
| 194 | `    """` |
| 195 | `    import logging` |
| 196 | `    logger = logging.getLogger(__name__)` |
| 197 | `` |
| 198 | `    # Validate interview_id to prevent cross-interview data contamination` |
| 199 | `    state_interview_id = state.get("interview_id")` |
| 200 | `    if state_interview_id != interview.id:` |
| 201 | `        logger.error(` |
| 202 | `            f"State interview_id ({state_interview_id}) does not match interview.id ({interview.id})"` |
| 203 | `        )` |
| 204 | `        raise ValueError(` |
| 205 | `            f"State interview_id ({state_interview_id}) does not match interview.id ({interview.id})"` |
| 206 | `        )` |
| 207 | `` |
| 208 | `    state_user_id = state.get("user_id")` |
| 209 | `    if state_user_id != interview.user_id:` |
| 210 | `        logger.error(` |
| 211 | `            f"State user_id ({state_user_id}) does not match interview.user_id ({interview.user_id})"` |
| 212 | `        )` |
| 213 | `        raise ValueError(` |
| 214 | `            f"State user_id ({state_user_id}) does not match interview.user_id ({interview.user_id})"` |
| 215 | `        )` |
| 216 | `` |
| 217 | `    interview.conversation_history = state.get("conversation_history", [])` |
| 218 | `    interview.turn_count = state.get("turn_count", 0)` |
| 219 | `    interview.feedback = state.get("feedback")` |
| 220 | `` |
| 221 | `    if state.get("resume_structured"):` |
| 222 | `        resume_context = state["resume_structured"].copy() if isinstance(` |
| 223 | `            state["resume_structured"], dict) else {}` |
| 224 | `        if "sandbox" in state and state["sandbox"]:` |
| 225 | `            resume_context["_sandbox"] = state["sandbox"]` |
| 226 | `        interview.resume_context = resume_context` |
| 227 | `` |
| 228 | `    if "job_description" in state:` |
| 229 | `        interview.job_description = state.get("job_description")` |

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
