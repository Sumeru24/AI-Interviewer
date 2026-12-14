# File: `src/services/logging/interview_logger.py`

## 1. File Path

- Repository path: `src/services/logging/interview_logger.py`
- Source file line count: 117

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `import logging` |
| 4 | `import json` |
| 5 | `from pathlib import Path` |
| 6 | `from datetime import datetime` |
| 7 | `from typing import Any, Dict, Optional` |
| 9 | `from src.services.orchestrator.constants import DEFAULT_MODEL` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 14 | Class | `InterviewLogger` |
| 17 | Function | `__init__` |
| 24 | Function | `_ensure_file_header` |
| 32 | Function | `_write_log` |
| 50 | Function | `log_state` |
| 55 | Function | `log_intent_detection` |
| 62 | Function | `log_decision` |
| 70 | Function | `log_llm_call` |
| 78 | Function | `log_checkpoint` |
| 82 | Function | `log_context_injection` |
| 86 | Function | `log_error` |
| 94 | Function | `log_conversation_turn` |
| 102 | Function | `_sanitize_state` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Comprehensive logging utility for interview orchestrator debugging."""` |
| 2 | `` |
| 3 | `import logging` |
| 4 | `import json` |
| 5 | `from pathlib import Path` |
| 6 | `from datetime import datetime` |
| 7 | `from typing import Any, Dict, Optional` |
| 8 | `` |
| 9 | `from src.services.orchestrator.constants import DEFAULT_MODEL` |
| 10 | `` |
| 11 | `logger = logging.getLogger(__name__)` |
| 12 | `` |
| 13 | `` |
| 14 | `class InterviewLogger:` |
| 15 | `    """Dedicated logger for interview orchestrator with file output."""` |
| 16 | `` |
| 17 | `    def __init__(self, interview_id: int):` |
| 18 | `        self.interview_id = interview_id` |
| 19 | `        self.log_dir = Path("logs/interviews")` |
| 20 | `        self.log_dir.mkdir(parents=True, exist_ok=True)` |
| 21 | `        self.log_file = self.log_dir / f"interview_{interview_id}.log"` |
| 22 | `        self._ensure_file_header()` |
| 23 | `` |
| 24 | `    def _ensure_file_header(self):` |
| 25 | `        """Write header if file is new."""` |
| 26 | `        if not self.log_file.exists():` |
| 27 | `            with open(self.log_file, 'w') as f:` |
| 28 | `                f.write(f"=== Interview {self.interview_id} Debug Log ===\n")` |
| 29 | `                f.write(f"Started: {datetime.utcnow().isoformat()}\n")` |
| 30 | `                f.write("=" * 80 + "\n\n")` |
| 31 | `` |
| 32 | `    def _write_log(self, level: str, section: str, data: Any):` |
| 33 | `        """Write structured log entry."""` |
| 34 | `        timestamp = datetime.utcnow().isoformat()` |
| 35 | `        entry = {` |
| 36 | `            "timestamp": timestamp,` |
| 37 | `            "level": level,` |
| 38 | `            "section": section,` |
| 39 | `            "interview_id": self.interview_id,` |
| 40 | `            "data": data` |
| 41 | `        }` |
| 42 | `` |
| 43 | `        try:` |
| 44 | `            with open(self.log_file, 'a') as f:` |
| 45 | `                f.write(json.dumps(entry, indent=2, default=str) + "\n")` |
| 46 | `                f.write("-" * 80 + "\n\n")` |
| 47 | `        except Exception as e:` |
| 48 | `            logger.error(f"Failed to write interview log: {e}")` |
| 49 | `` |
| 50 | `    def log_state(self, node_name: str, state: Dict[str, Any]):` |
| 51 | `        """Log complete state at a node."""` |
| 52 | `        safe_state = self._sanitize_state(state.copy())` |
| 53 | `        self._write_log("INFO", f"STATE_{node_name}", safe_state)` |
| 54 | `` |
| 55 | `    def log_intent_detection(self, user_response: str, detected_intent: Dict[str, Any]):` |
| 56 | `        """Log intent detection."""` |
| 57 | `        self._write_log("INFO", "INTENT_DETECTION", {` |
| 58 | `            "user_response": user_response,` |
| 59 | `            "detected": detected_intent` |
| 60 | `        })` |
| 61 | `` |
| 62 | `    def log_decision(self, decision_context: Dict[str, Any], chosen_action: str, reasoning: Optional[str] = None):` |
| 63 | `        """Log decision node execution."""` |
| 64 | `        self._write_log("INFO", "DECISION", {` |
| 65 | `            "context": decision_context,` |
| 66 | `            "chosen_action": chosen_action,` |
| 67 | `            "reasoning": reasoning` |
| 68 | `        })` |
| 69 | `` |
| 70 | `    def log_llm_call(self, node_name: str, prompt: str, response: Any, model: str = DEFAULT_MODEL):` |
| 71 | `        """Log LLM API calls."""` |
| 72 | `        self._write_log("INFO", f"LLM_CALL_{node_name}", {` |
| 73 | `            "model": model,` |
| 74 | `            "prompt": prompt[:1000],` |
| 75 | `            "response": str(response)[:1000] if response else None` |
| 76 | `        })` |
| 77 | `` |
| 78 | `    def log_checkpoint(self, checkpoint_data: Dict[str, Any], operation: str):` |
| 79 | `        """Log checkpoint operations."""` |
| 80 | `        self._write_log("INFO", f"CHECKPOINT_{operation}", checkpoint_data)` |
| 81 | `` |
| 82 | `    def log_context_injection(self, node_name: str, context_data: Dict[str, Any]):` |
| 83 | `        """Log what context was injected into LLM."""` |
| 84 | `        self._write_log("INFO", f"CONTEXT_INJECTION_{node_name}", context_data)` |
| 85 | `` |
| 86 | `    def log_error(self, node_name: str, error: Exception, context: Optional[Dict[str, Any]] = None):` |
| 87 | `        """Log errors with context."""` |
| 88 | `        self._write_log("ERROR", f"ERROR_{node_name}", {` |
| 89 | `            "error_type": type(error).__name__,` |
| 90 | `            "error_message": str(error),` |
| 91 | `            "context": context` |
| 92 | `        })` |
| 93 | `` |
| 94 | `    def log_conversation_turn(self, turn_number: int, user_message: Optional[str], assistant_message: Optional[str]):` |
| 95 | `        """Log conversation turn."""` |
| 96 | `        self._write_log("INFO", "CONVERSATION_TURN", {` |
| 97 | `            "turn": turn_number,` |
| 98 | `            "user": user_message,` |
| 99 | `            "assistant": assistant_message` |
| 100 | `        })` |
| 101 | `` |
| 102 | `    def _sanitize_state(self, state: Dict[str, Any]) -&gt; Dict[str, Any]:` |
| 103 | `        """Remove sensitive or overly large data from state."""` |
| 104 | `        safe = {}` |
| 105 | `        for key, value in state.items():` |
| 106 | `            if key.startswith("_") or key in ["metadata", "raw_data"]:` |
| 107 | `                continue` |
| 108 | `` |
| 109 | `            if isinstance(value, str) and len(value) &gt; 500:` |
| 110 | `                safe[key] = value[:500] + "... (truncated)"` |
| 111 | `            elif isinstance(value, list) and len(value) &gt; 20:` |
| 112 | `                safe[key] = value[:20] + \` |
| 113 | `                    [f"... ({len(value) - 20} more items)"]` |
| 114 | `            else:` |
| 115 | `                safe[key] = value` |
| 116 | `` |
| 117 | `        return safe` |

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
