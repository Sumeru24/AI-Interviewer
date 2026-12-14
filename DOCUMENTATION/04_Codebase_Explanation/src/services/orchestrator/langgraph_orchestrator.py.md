# File: `src/services/orchestrator/langgraph_orchestrator.py`

## 1. File Path

- Repository path: `src/services/orchestrator/langgraph_orchestrator.py`
- Source file line count: 242

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 10 | `import logging` |
| 11 | `from typing import Optional` |
| 12 | `import instructor` |
| 13 | `from langgraph.types import Overwrite` |
| 15 | `from src.core.ai_client import create_ai_client` |
| 16 | `from src.services.analysis.response_analyzer import ResponseAnalyzer` |
| 17 | `from src.services.analysis.code_analyzer import CodeAnalyzer` |
| 18 | `from src.services.execution.sandbox_service import SandboxService` |
| 19 | `from src.services.analysis.feedback_generator import FeedbackGenerator` |
| 20 | `from src.services.logging.interview_logger import InterviewLogger` |
| 22 | `from src.services.orchestrator.types import InterviewState` |
| 23 | `from src.services.orchestrator.graph import create_interview_graph` |
| 24 | `from src.services.orchestrator.nodes import NodeHandler` |
| 192 | `from src.services.data.checkpoint_service import CheckpointService` |
| 214 | `from src.core.redis import get_redis` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 42 | Class | `LangGraphInterviewOrchestrator` |
| 45 | Function | `__init__` |
| 57 | Function | `set_interview_logger` |
| 63 | Function | `set_db_session` |
| 67 | Function | `_get_openai_client` |
| 73 | Function | `_get_sandbox_service` |
| 78 | Function | `_get_node_handler` |
| 92 | Function | `_get_graph` |
| 104 | Async function | `execute_step` |
| 201 | Async function | `cleanup_interview` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Pure LangGraph-based interview orchestrator.` |
| 2 | `` |
| 3 | `This is the new architecture following LangGraph best practices:` |
| 4 | `- Explicit StateGraph with edges` |
| 5 | `- Reducers for append-only fields` |
| 6 | `- Single writer for conversation_history` |
| 7 | `- No state mutations` |
| 8 | `"""` |
| 9 | `` |
| 10 | `import logging` |
| 11 | `from typing import Optional` |
| 12 | `import instructor` |
| 13 | `from langgraph.types import Overwrite` |
| 14 | `` |
| 15 | `from src.core.ai_client import create_ai_client` |
| 16 | `from src.services.analysis.response_analyzer import ResponseAnalyzer` |
| 17 | `from src.services.analysis.code_analyzer import CodeAnalyzer` |
| 18 | `from src.services.execution.sandbox_service import SandboxService` |
| 19 | `from src.services.analysis.feedback_generator import FeedbackGenerator` |
| 20 | `from src.services.logging.interview_logger import InterviewLogger` |
| 21 | `` |
| 22 | `from src.services.orchestrator.types import InterviewState` |
| 23 | `from src.services.orchestrator.graph import create_interview_graph` |
| 24 | `from src.services.orchestrator.nodes import NodeHandler` |
| 25 | `` |
| 26 | `logger = logging.getLogger(__name__)` |
| 27 | `` |
| 28 | `# Fields declared with operator.add reducers in InterviewState. The state` |
| 29 | `# passed to execute_step is always a full snapshot (restored from the database` |
| 30 | `# or a checkpoint), so feeding it back into the graph as-is would append every` |
| 31 | `# message/question/intent a second time on each turn. Wrapping them in` |
| 32 | `# Overwrite replaces the checkpoint value with the incoming snapshot instead.` |
| 33 | `_APPEND_ONLY_STATE_FIELDS = (` |
| 34 | `    "conversation_history",` |
| 35 | `    "questions_asked",` |
| 36 | `    "detected_intents",` |
| 37 | `    "code_submissions",` |
| 38 | `    "checkpoints",` |
| 39 | `)` |
| 40 | `` |
| 41 | `` |
| 42 | `class LangGraphInterviewOrchestrator:` |
| 43 | `    """Pure LangGraph-based interview orchestrator."""` |
| 44 | `` |
| 45 | `    def __init__(self):` |
| 46 | `        self._openai_client = None` |
| 47 | `        self._response_analyzer = ResponseAnalyzer()` |
| 48 | `        self._code_analyzer = CodeAnalyzer()` |
| 49 | `        self._feedback_generator = FeedbackGenerator()` |
| 50 | `        self._sandbox_service = None` |
| 51 | `        self._interview_logger: Optional[InterviewLogger] = None` |
| 52 | `        self._node_handler: Optional[NodeHandler] = None` |
| 53 | `        self._graph = None` |
| 54 | `        self._checkpointer = None` |
| 55 | `        self._db_session = None` |
| 56 | `` |
| 57 | `    def set_interview_logger(self, logger: InterviewLogger):` |
| 58 | `        """Set the interview logger for debugging."""` |
| 59 | `        self._interview_logger = logger` |
| 60 | `        if self._node_handler:` |
| 61 | `            self._node_handler.interview_logger = logger` |
| 62 | `` |
| 63 | `    def set_db_session(self, db_session):` |
| 64 | `        """Set the database session for checkpointing."""` |
| 65 | `        self._db_session = db_session` |
| 66 | `` |
| 67 | `    def _get_openai_client(self):` |
| 68 | `        if self._openai_client is None:` |
| 69 | `            client = create_ai_client()` |
| 70 | `            self._openai_client = instructor.patch(client)` |
| 71 | `        return self._openai_client` |
| 72 | `` |
| 73 | `    def _get_sandbox_service(self):` |
| 74 | `        if self._sandbox_service is None:` |
| 75 | `            self._sandbox_service = SandboxService()` |
| 76 | `        return self._sandbox_service` |
| 77 | `` |
| 78 | `    def _get_node_handler(self) -&gt; NodeHandler:` |
| 79 | `        """Get or create node handler with all dependencies."""` |
| 80 | `        if self._node_handler is None:` |
| 81 | `            self._node_handler = NodeHandler(` |
| 82 | `                openai_client=self._get_openai_client(),` |
| 83 | `                response_analyzer=self._response_analyzer,` |
| 84 | `                code_analyzer=self._code_analyzer,` |
| 85 | `                feedback_generator=self._feedback_generator,` |
| 86 | `                sandbox_service=self._get_sandbox_service(),` |
| 87 | `                interview_logger=self._interview_logger,` |
| 88 | `            )` |
| 89 | `` |
| 90 | `        return self._node_handler` |
| 91 | `` |
| 92 | `    def _get_graph(self):` |
| 93 | `        """Get or create compiled LangGraph instance.` |
| 94 | `` |
| 95 | `        Reuses same graph instance: MemorySaver isolates state by thread_id,` |
| 96 | `        enabling concurrent interviews without state leakage.` |
| 97 | `        """` |
| 98 | `        if self._graph is None:` |
| 99 | `            node_handler = self._get_node_handler()` |
| 100 | `            self._graph, self._checkpointer = create_interview_graph(` |
| 101 | `                node_handler)` |
| 102 | `        return self._graph` |
| 103 | `` |
| 104 | `    async def execute_step(` |
| 105 | `        self,` |
| 106 | `        state: InterviewState,` |
| 107 | `        user_response: str \| None = None,` |
| 108 | `        code: str \| None = None,` |
| 109 | `        language: str \| None = None,` |
| 110 | `    ) -&gt; InterviewState:` |
| 111 | `        """` |
| 112 | `        Execute one step of the interview workflow using LangGraph.` |
| 113 | `` |
| 114 | `        Args:` |
| 115 | `            state: Current interview state` |
| 116 | `            user_response: Optional user response (if this is a user turn)` |
| 117 | `            code: Optional code submission to review` |
| 118 | `            language: Optional programming language for code submission` |
| 119 | `` |
| 120 | `        Returns:` |
| 121 | `            Updated state` |
| 122 | `        """` |
| 123 | `        interview_id = state.get("interview_id")` |
| 124 | `        if not interview_id:` |
| 125 | `            logger.error(` |
| 126 | `                "State missing interview_id - cannot execute step safely")` |
| 127 | `            raise ValueError("State missing interview_id")` |
| 128 | `` |
| 129 | `        node_handler = self._get_node_handler()` |
| 130 | `        if not state.get("last_node"):` |
| 131 | `            init_updates = await node_handler.initialize_node(state)` |
| 132 | `            state = {**state, **init_updates}` |
| 133 | `` |
| 134 | `        input_updates = {}` |
| 135 | `        if user_response:` |
| 136 | `            input_updates["last_response"] = user_response` |
| 137 | `` |
| 138 | `        if code:` |
| 139 | `            input_updates["current_code"] = code` |
| 140 | `            if language:` |
| 141 | `                input_updates["current_language"] = language` |
| 142 | `` |
| 143 | `        if input_updates:` |
| 144 | `            state = {**state, **input_updates}` |
| 145 | `` |
| 146 | `        graph = self._get_graph()` |
| 147 | `        thread_id = f"interview_{interview_id}"` |
| 148 | `        config = {` |
| 149 | `            "configurable": {` |
| 150 | `                "thread_id": thread_id,` |
| 151 | `            }` |
| 152 | `        }` |
| 153 | `` |
| 154 | `        # Run the graph` |
| 155 | `        # LangGraph handles checkpointing internally via MemorySaver for graph execution` |
| 156 | `        # MemorySaver isolates state by thread_id, so each interview gets its own state` |
| 157 | `        #` |
| 158 | `        # The append-only fields use operator.add reducers, so passing the full` |
| 159 | `        # snapshot directly would duplicate its contents in the checkpoint.` |
| 160 | `        # Overwrite writes the snapshot verbatim; nodes still return partial` |
| 161 | `        # updates that are appended normally during this run.` |
| 162 | `        graph_input = dict(state)` |
| 163 | `        for field in _APPEND_ONLY_STATE_FIELDS:` |
| 164 | `            if field in graph_input:` |
| 165 | `                value = graph_input[field]` |
| 166 | `                graph_input[field] = Overwrite(` |
| 167 | `                    value=list(value) if value else []` |
| 168 | `                )` |
| 169 | `` |
| 170 | `        try:` |
| 171 | `            final_state = await graph.ainvoke(graph_input, config)` |
| 172 | `        except Exception as e:` |
| 173 | `            logger.error(` |
| 174 | `                f"Graph execution failed for interview {interview_id}: {e}", exc_info=True` |
| 175 | `            )` |
| 176 | `            raise ValueError(f"Graph execution failed: {e}") from e` |
| 177 | `` |
| 178 | `        # CRITICAL: Validate final_state still has correct interview_id` |
| 179 | `        final_interview_id = final_state.get("interview_id")` |
| 180 | `        if final_interview_id != interview_id:` |
| 181 | `            logger.error(` |
| 182 | `                f"State interview_id changed during execution: {interview_id} -&gt; {final_interview_id}. "` |
| 183 | `                f"This indicates state pollution. Rejecting result. "` |
| 184 | `                f"State keys: {sorted(final_state.keys())}"` |
| 185 | `            )` |
| 186 | `            raise ValueError(` |
| 187 | `                f"State interview_id changed during execution: {interview_id} -&gt; {final_interview_id}")` |
| 188 | `` |
| 189 | `        # Persist state to database (separate from LangGraph's in-memory checkpointing)` |
| 190 | `        if self._db_session and final_state.get("last_node") == "finalize_turn":` |
| 191 | `            try:` |
| 192 | `                from src.services.data.checkpoint_service import CheckpointService` |
| 193 | `                checkpoint_service = CheckpointService()` |
| 194 | `                await checkpoint_service.checkpoint(final_state, self._db_session)` |
| 195 | `            except Exception as e:` |
| 196 | `                logger.warning(` |
| 197 | `                    f"Failed to persist to database: {e}", exc_info=True)` |
| 198 | `` |
| 199 | `        return final_state` |
| 200 | `` |
| 201 | `    async def cleanup_interview(self, interview_id: int):` |
| 202 | `        """Clean up graph state and cache for completed interview to free memory.` |
| 203 | `` |
| 204 | `        CRITICAL: This clears MemorySaver checkpoints to prevent memory leaks.` |
| 205 | `        MemorySaver accumulates state for all interviews, so we must explicitly clear it.` |
| 206 | `        """` |
| 207 | `        # Clear MemorySaver checkpoints for this interview's thread_id` |
| 208 | `        if self._checkpointer:` |
| 209 | `            # MemorySaver state will be garbage collected when orchestrator instance is destroyed` |
| 210 | `            pass` |
| 211 | `` |
| 212 | `        # Clear Redis cache keys for this interview` |
| 213 | `        try:` |
| 214 | `            from src.core.redis import get_redis` |
| 215 | `            redis_client = await get_redis()` |
| 216 | `            cache_keys = [` |
| 217 | `                f"interview:{interview_id}:*",` |
| 218 | `                f"interview_state:{interview_id}",` |
| 219 | `                f"interview_checkpoint:{interview_id}",` |
| 220 | `            ]` |
| 221 | `            for pattern in cache_keys:` |
| 222 | `                try:` |
| 223 | `                    if "*" in pattern:` |
| 224 | `                        async for key in redis_client.scan_iter(match=pattern):` |
| 225 | `                            await redis_client.delete(key)` |
| 226 | `                    else:` |
| 227 | `                        await redis_client.delete(pattern)` |
| 228 | `                except Exception:` |
| 229 | `                    pass` |
| 230 | `        except Exception as e:` |
| 231 | `            logger.error(` |
| 232 | `                f"Failed to cleanup Redis cache for interview {interview_id}: {e}", exc_info=True)` |
| 233 | `` |
| 234 | `        # Clear node handler to help GC (it holds references to services)` |
| 235 | `        # This helps free memory from cached clients and services` |
| 236 | `        if self._node_handler:` |
| 237 | `            # Clear service references` |
| 238 | `            self._node_handler = None` |
| 239 | `` |
| 240 | `        # Note: _graph and _checkpointer are kept because they're lightweight` |
| 241 | `        # MemorySaver state is per-thread_id, so old state will be GC'd when orchestrator is destroyed` |
| 242 | `        # The real fix is ensuring orchestrator instances are destroyed when interviews complete` |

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
