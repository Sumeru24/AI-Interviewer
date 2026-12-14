# File: `src/services/data/checkpoint_service.py`

## 1. File Path

- Repository path: `src/services/data/checkpoint_service.py`
- Source file line count: 212

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `import logging` |
| 4 | `import json` |
| 5 | `from datetime import datetime` |
| 6 | `from typing import Optional` |
| 7 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 8 | `from sqlalchemy import select, update` |
| 10 | `from src.models.interview import Interview` |
| 11 | `from src.services.orchestrator.types import InterviewState` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 16 | Class | `CheckpointService` |
| 19 | Async function | `checkpoint` |
| 89 | Async function | `restore` |
| 177 | Function | `_serialize_state` |
| 190 | Function | `_deserialize_state` |
| 207 | Function | `get_checkpoint_service` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Service for checkpointing interview state to PostgreSQL."""` |
| 2 | `` |
| 3 | `import logging` |
| 4 | `import json` |
| 5 | `from datetime import datetime` |
| 6 | `from typing import Optional` |
| 7 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 8 | `from sqlalchemy import select, update` |
| 9 | `` |
| 10 | `from src.models.interview import Interview` |
| 11 | `from src.services.orchestrator.types import InterviewState` |
| 12 | `` |
| 13 | `logger = logging.getLogger(__name__)` |
| 14 | `` |
| 15 | `` |
| 16 | `class CheckpointService:` |
| 17 | `    """Service for managing interview state checkpoints."""` |
| 18 | `` |
| 19 | `    async def checkpoint(` |
| 20 | `        self,` |
| 21 | `        state: InterviewState,` |
| 22 | `        db: AsyncSession,` |
| 23 | `    ) -&gt; str:` |
| 24 | `        """` |
| 25 | `        Save a checkpoint of the interview state.` |
| 26 | `` |
| 27 | `        Args:` |
| 28 | `            state: Current interview state` |
| 29 | `            db: Database session` |
| 30 | `` |
| 31 | `        Returns:` |
| 32 | `            Checkpoint ID (timestamp-based)` |
| 33 | `        """` |
| 34 | `        try:` |
| 35 | `            interview_id = state["interview_id"]` |
| 36 | `            checkpoint_id = datetime.utcnow().isoformat()` |
| 37 | `` |
| 38 | `            result = await db.execute(` |
| 39 | `                select(Interview).where(Interview.id == interview_id)` |
| 40 | `            )` |
| 41 | `            interview = result.scalar_one_or_none()` |
| 42 | `` |
| 43 | `            if not interview:` |
| 44 | `                logger.error(` |
| 45 | `                    f"Interview {interview_id} not found for checkpointing")` |
| 46 | `                return checkpoint_id` |
| 47 | `` |
| 48 | `            state_json = self._serialize_state(state)` |
| 49 | `` |
| 50 | `            interview.conversation_history = state.get(` |
| 51 | `                "conversation_history", [])` |
| 52 | `            interview.turn_count = state.get("turn_count", 0)` |
| 53 | `            interview.feedback = state.get("feedback")` |
| 54 | `` |
| 55 | `            checkpoint_metadata = {` |
| 56 | `                "checkpoint_id": checkpoint_id,` |
| 57 | `                "last_node": state.get("last_node", ""),` |
| 58 | `                "phase": state.get("phase", "intro"),` |
| 59 | `                "state_snapshot": state_json,` |
| 60 | `            }` |
| 61 | `` |
| 62 | `            if "checkpoints" not in state:` |
| 63 | `                state["checkpoints"] = []` |
| 64 | `            state["checkpoints"].append(checkpoint_id)` |
| 65 | `` |
| 66 | `            if interview.conversation_history is None:` |
| 67 | `                interview.conversation_history = []` |
| 68 | `` |
| 69 | `            checkpoint_msg = {` |
| 70 | `                "role": "system",` |
| 71 | `                "content": f"CHECKPOINT: {checkpoint_id}",` |
| 72 | `                "timestamp": datetime.utcnow().isoformat(),` |
| 73 | `                "metadata": checkpoint_metadata,` |
| 74 | `            }` |
| 75 | `` |
| 76 | `            if (not interview.conversation_history or` |
| 77 | `                    interview.conversation_history[-1].get("content") != f"CHECKPOINT: {checkpoint_id}"):` |
| 78 | `                interview.conversation_history.append(checkpoint_msg)` |
| 79 | `` |
| 80 | `            await db.commit()` |
| 81 | `` |
| 82 | `            return checkpoint_id` |
| 83 | `` |
| 84 | `        except Exception as e:` |
| 85 | `            logger.error(f"Failed to checkpoint state: {e}", exc_info=True)` |
| 86 | `            await db.rollback()` |
| 87 | `            raise` |
| 88 | `` |
| 89 | `    async def restore(` |
| 90 | `        self,` |
| 91 | `        interview_id: int,` |
| 92 | `        db: AsyncSession,` |
| 93 | `        checkpoint_id: Optional[str] = None,` |
| 94 | `    ) -&gt; Optional[InterviewState]:` |
| 95 | `        """` |
| 96 | `        Restore interview state from a checkpoint.` |
| 97 | `` |
| 98 | `        Args:` |
| 99 | `            interview_id: Interview ID` |
| 100 | `            db: Database session` |
| 101 | `            checkpoint_id: Optional specific checkpoint ID (defaults to latest)` |
| 102 | `` |
| 103 | `        Returns:` |
| 104 | `            Restored state or None if not found` |
| 105 | `        """` |
| 106 | `        try:` |
| 107 | `            result = await db.execute(` |
| 108 | `                select(Interview).where(Interview.id == interview_id)` |
| 109 | `            )` |
| 110 | `            interview = result.scalar_one_or_none()` |
| 111 | `` |
| 112 | `            if not interview:` |
| 113 | `                logger.error(` |
| 114 | `                    f"Interview {interview_id} not found for restoration")` |
| 115 | `                return None` |
| 116 | `` |
| 117 | `            # Find checkpoint in conversation_history` |
| 118 | `            if not interview.conversation_history:` |
| 119 | `                logger.warning(` |
| 120 | `                    f"No conversation history for interview {interview_id}")` |
| 121 | `                return None` |
| 122 | `` |
| 123 | `            # Search backwards from end (most recent checkpoints are at the end)` |
| 124 | `            checkpoint_msg = None` |
| 125 | `            if interview.conversation_history:` |
| 126 | `                for i in range(len(interview.conversation_history) - 1, -1, -1):` |
| 127 | `                    msg = interview.conversation_history[i]` |
| 128 | `                    if (msg.get("role") == "system" and` |
| 129 | `                            msg.get("content", "").startswith("CHECKPOINT:")):` |
| 130 | `                        if checkpoint_id is None or checkpoint_id in msg.get("content", ""):` |
| 131 | `                            checkpoint_msg = msg` |
| 132 | `                            break` |
| 133 | `` |
| 134 | `            if checkpoint_msg and checkpoint_msg.get("metadata", {}).get("state_snapshot"):` |
| 135 | `                state_json = checkpoint_msg["metadata"]["state_snapshot"]` |
| 136 | `                state = self._deserialize_state(state_json)` |
| 137 | `` |
| 138 | `                # Validate restored state belongs to this interview to prevent contamination` |
| 139 | `                restored_interview_id = state.get("interview_id")` |
| 140 | `                if restored_interview_id != interview_id:` |
| 141 | `                    logger.error(` |
| 142 | `                        f"Restored checkpoint has wrong interview_id: "` |
| 143 | `                        f"expected {interview_id}, got {restored_interview_id}. Rejecting."` |
| 144 | `                    )` |
| 145 | `                    return None` |
| 146 | `` |
| 147 | `                # Sanitize conversation_history: filter messages with mismatched interview_id` |
| 148 | `                conv_history = state.get("conversation_history", [])` |
| 149 | `                sanitized_history = []` |
| 150 | `                for msg in conv_history:` |
| 151 | `                    if msg.get("role") == "system" and "CHECKPOINT" in msg.get("content", ""):` |
| 152 | `                        continue` |
| 153 | `                    if msg.get("role") and msg.get("content"):` |
| 154 | `                        msg_interview_id = msg.get(` |
| 155 | `                            "metadata", {}).get("interview_id")` |
| 156 | `                        if msg_interview_id and msg_interview_id != interview_id:` |
| 157 | `                            logger.warning(` |
| 158 | `                                f"Filtering message with wrong interview_id: "` |
| 159 | `                                f"expected {interview_id}, got {msg_interview_id}"` |
| 160 | `                            )` |
| 161 | `                            continue` |
| 162 | `                        sanitized_history.append(msg)` |
| 163 | `` |
| 164 | `                state["conversation_history"] = sanitized_history` |
| 165 | `                state["interview_id"] = interview_id` |
| 166 | `` |
| 167 | `                return state` |
| 168 | `` |
| 169 | `        except Exception as e:` |
| 170 | `            logger.error(f"Failed to restore state: {e}", exc_info=True)` |
| 171 | `            return None` |
| 172 | `` |
| 173 | `        except Exception as e:` |
| 174 | `            logger.error(f"Failed to restore state: {e}", exc_info=True)` |
| 175 | `            return None` |
| 176 | `` |
| 177 | `    def _serialize_state(self, state: InterviewState) -&gt; dict:` |
| 178 | `        """Serialize state to JSON-compatible dict, converting sets to lists."""` |
| 179 | `        state_dict = dict(state)` |
| 180 | `` |
| 181 | `        if "resume_exploration" in state_dict:` |
| 182 | `            for anchor_id, anchor_data in state_dict["resume_exploration"].items():` |
| 183 | `                if isinstance(anchor_data, dict) and "aspects_covered" in anchor_data:` |
| 184 | `                    if isinstance(anchor_data["aspects_covered"], set):` |
| 185 | `                        anchor_data["aspects_covered"] = list(` |
| 186 | `                            anchor_data["aspects_covered"])` |
| 187 | `` |
| 188 | `        return json.loads(json.dumps(state_dict, default=str))` |
| 189 | `` |
| 190 | `    def _deserialize_state(self, state_json: dict) -&gt; InterviewState:` |
| 191 | `        """Deserialize state from JSON dict, converting lists back to sets."""` |
| 192 | `        state = dict(state_json)` |
| 193 | `` |
| 194 | `        if "resume_exploration" in state:` |
| 195 | `            for anchor_id, anchor_data in state["resume_exploration"].items():` |
| 196 | `                if isinstance(anchor_data, dict) and "aspects_covered" in anchor_data:` |
| 197 | `                    if isinstance(anchor_data["aspects_covered"], list):` |
| 198 | `                        anchor_data["aspects_covered"] = set(` |
| 199 | `                            anchor_data["aspects_covered"])` |
| 200 | `` |
| 201 | `        return state  # type: ignore` |
| 202 | `` |
| 203 | `` |
| 204 | `_checkpoint_service: Optional[CheckpointService] = None` |
| 205 | `` |
| 206 | `` |
| 207 | `def get_checkpoint_service() -&gt; CheckpointService:` |
| 208 | `    """Get or create checkpoint service instance."""` |
| 209 | `    global _checkpoint_service` |
| 210 | `    if _checkpoint_service is None:` |
| 211 | `        _checkpoint_service = CheckpointService()` |
| 212 | `    return _checkpoint_service` |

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
