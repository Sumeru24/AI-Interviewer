# File: `src/agents/resources.py`

## 1. File Path

- Repository path: `src/agents/resources.py`
- Source file line count: 180

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 7 | `import asyncio` |
| 8 | `import logging` |
| 9 | `from typing import TYPE_CHECKING` |
| 11 | `from livekit.agents import JobContext, inference, stt, tts, vad` |
| 14 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 15 | `from src.agents.orchestrator_llm import OrchestratorLLM` |
| 16 | `from livekit.agents import AgentSession` |
| 98 | `from livekit.plugins import silero` |
| 123 | `from src.core.database import AsyncSessionLocal` |
| 124 | `from src.core.config import settings` |
| 125 | `from livekit.plugins import groq` |
| 126 | `from src.agents.orchestrator_llm import OrchestratorLLM` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 21 | Class | `AgentResources` |
| 24 | Function | `__init__` |
| 38 | Async function | `aclose` |
| 76 | Async function | `get_vad` |
| 113 | Async function | `bootstrap_resources` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Resource management for the interview agent.` |
| 2 | `` |
| 3 | `This module handles bootstrapping and managing agent resources including` |
| 4 | `database connections, orchestrator LLM, TTS, STT, and VAD components.` |
| 5 | `"""` |
| 6 | `` |
| 7 | `import asyncio` |
| 8 | `import logging` |
| 9 | `from typing import TYPE_CHECKING` |
| 10 | `` |
| 11 | `from livekit.agents import JobContext, inference, stt, tts, vad` |
| 12 | `` |
| 13 | `if TYPE_CHECKING:` |
| 14 | `    from sqlalchemy.ext.asyncio import AsyncSession` |
| 15 | `    from src.agents.orchestrator_llm import OrchestratorLLM` |
| 16 | `    from livekit.agents import AgentSession` |
| 17 | `` |
| 18 | `logger = logging.getLogger(__name__)` |
| 19 | `` |
| 20 | `` |
| 21 | `class AgentResources:` |
| 22 | `    """Resource container for agent components with proper cleanup."""` |
| 23 | `` |
| 24 | `    def __init__(self, interview_id: int):` |
| 25 | `        self.interview_id = interview_id` |
| 26 | `        self.db: "AsyncSession \| None" = None` |
| 27 | `        self.orchestrator_llm: "OrchestratorLLM \| None" = None` |
| 28 | `        self.tts: tts.TTS \| None = None` |
| 29 | `        self.stt: stt.STT \| None = None` |
| 30 | `        self.vad: vad.VAD \| None = None` |
| 31 | `        self.session: "AgentSession \| None" = None` |
| 32 | `        # Silence handling` |
| 33 | `        self.awaiting_answer: bool = False` |
| 34 | `        self.silence_task: asyncio.Task \| None = None` |
| 35 | `        self.silence_in_fallback: bool = False` |
| 36 | `        self.agent_state: str \| None = None` |
| 37 | `` |
| 38 | `    async def aclose(self):` |
| 39 | `        """Clean up all resources."""` |
| 40 | `        # Stop any pending silence timer` |
| 41 | `        silence_task = self.silence_task` |
| 42 | `        self.silence_task = None` |
| 43 | `        if silence_task and not silence_task.done():` |
| 44 | `            silence_task.cancel()` |
| 45 | `            await asyncio.gather(silence_task, return_exceptions=True)` |
| 46 | `` |
| 47 | `        # Close the LiveKit session before the job context tears down the room` |
| 48 | `        # transport, otherwise its background writer may try to send on a` |
| 49 | `        # closed transport.` |
| 50 | `        if self.session:` |
| 51 | `            try:` |
| 52 | `                await self.session.aclose()` |
| 53 | `            except Exception:` |
| 54 | `                logger.exception("Failed to close LiveKit session")` |
| 55 | `            finally:` |
| 56 | `                self.session = None` |
| 57 | `` |
| 58 | `        # Clean up orchestrator state if it exists` |
| 59 | `        if self.orchestrator_llm and self.orchestrator_llm.orchestrator:` |
| 60 | `            try:` |
| 61 | `                await self.orchestrator_llm.orchestrator.cleanup_interview(self.interview_id)` |
| 62 | `            except Exception as e:` |
| 63 | `                logger.error(` |
| 64 | `                    f"Failed to cleanup orchestrator during resource cleanup: {e}", exc_info=True)` |
| 65 | `` |
| 66 | `        if self.db:` |
| 67 | `            await self.db.close()` |
| 68 | `            self.db = None` |
| 69 | `` |
| 70 | `` |
| 71 | `# Per-process VAD cache with thread-safe lazy loading` |
| 72 | `_vad: vad.VAD \| None = None` |
| 73 | `_vad_lock = asyncio.Lock()` |
| 74 | `` |
| 75 | `` |
| 76 | `async def get_vad() -&gt; vad.VAD \| None:` |
| 77 | `    """Get VAD instance with per-process lazy caching.` |
| 78 | `` |
| 79 | `    Loads Silero VAD asynchronously in executor to avoid blocking event loop.` |
| 80 | `    Returns None if loading fails (graceful degradation).` |
| 81 | `` |
| 82 | `    CRITICAL: Only called after handshake completes.` |
| 83 | `    """` |
| 84 | `    global _vad` |
| 85 | `` |
| 86 | `    # Return cached instance if already loaded` |
| 87 | `    if _vad is not None:` |
| 88 | `        return _vad` |
| 89 | `` |
| 90 | `    # Thread-safe lazy loading: acquire lock before loading` |
| 91 | `    async with _vad_lock:` |
| 92 | `        # Double-check pattern: another coroutine may have loaded it while waiting` |
| 93 | `        if _vad is not None:` |
| 94 | `            return _vad` |
| 95 | `` |
| 96 | `        try:` |
| 97 | `            # Defer import until after LiveKit handshake completes` |
| 98 | `            from livekit.plugins import silero` |
| 99 | `` |
| 100 | `            loop = asyncio.get_running_loop()` |
| 101 | `            # Load in executor to avoid blocking the event loop` |
| 102 | `            _vad = await loop.run_in_executor(` |
| 103 | `                None,` |
| 104 | `                lambda: silero.VAD.load(min_silence_duration=0.8),` |
| 105 | `            )` |
| 106 | `            return _vad` |
| 107 | `        except Exception as e:` |
| 108 | `            logger.error(f"VAD loading failed: {e}", exc_info=True)` |
| 109 | `            # Graceful degradation: return None if loading fails` |
| 110 | `            return None` |
| 111 | `` |
| 112 | `` |
| 113 | `async def bootstrap_resources(ctx: JobContext, interview_id: int) -&gt; AgentResources:` |
| 114 | `    """Bootstrap all agent resources after handshake completes.` |
| 115 | `` |
| 116 | `    This is the SAFE ZONE - handshake is complete, we can do heavy operations.` |
| 117 | `    All heavy imports happen here, not at module level.` |
| 118 | `    """` |
| 119 | `    resources = AgentResources(interview_id)` |
| 120 | `` |
| 121 | `    try:` |
| 122 | `        # Defer heavy imports until after LiveKit handshake completes` |
| 123 | `        from src.core.database import AsyncSessionLocal` |
| 124 | `        from src.core.config import settings` |
| 125 | `        from livekit.plugins import groq` |
| 126 | `        from src.agents.orchestrator_llm import OrchestratorLLM` |
| 127 | `` |
| 128 | `        # Initialize database session from connection pool` |
| 129 | `        resources.db = AsyncSessionLocal()` |
| 130 | `` |
| 131 | `        # Initialize orchestrator LLM with two-phase initialization pattern` |
| 132 | `        # This avoids blocking the LiveKit handshake with heavy imports` |
| 133 | `        resources.orchestrator_llm = OrchestratorLLM(interview_id)` |
| 134 | `        await resources.orchestrator_llm.init(resources.db)` |
| 135 | `` |
| 136 | `        # Initialize TTS with graceful error handling` |
| 137 | `        try:` |
| 138 | `            resources.tts = inference.TTS(` |
| 139 | `                model=settings.LIVEKIT_TTS_MODEL,` |
| 140 | `                voice=settings.LIVEKIT_TTS_VOICE,` |
| 141 | `                language="en",` |
| 142 | `            )` |
| 143 | `        except Exception as e:` |
| 144 | `            logger.exception("TTS creation failed, will retry later")` |
| 145 | `            resources.tts = None` |
| 146 | `` |
| 147 | `        # Initialize STT with graceful error handling` |
| 148 | `        try:` |
| 149 | `            resources.stt = groq.STT(` |
| 150 | `                model=settings.GROQ_STT_MODEL,` |
| 151 | `                language="en",` |
| 152 | `                prompt=(` |
| 153 | `                    "Technical interview vocabulary: machine learning, AI, Python, data "` |
| 154 | `                    "preprocessing, feature engineering, GitHub, Redis, CI/CD, model "` |
| 155 | `                    "deployment, AUC-ROC, SMOTE, class imbalance, and token limits. "` |
| 156 | `                    "Transcribe only what the speaker says; do not fill in missing words."` |
| 157 | `                ),` |
| 158 | `            )` |
| 159 | `        except Exception as e:` |
| 160 | `            logger.exception("STT creation failed, will retry later")` |
| 161 | `            resources.stt = None` |
| 162 | `` |
| 163 | `        # Initialize VAD: required for non-streaming STT to function properly` |
| 164 | `        # Loading occurs during bootstrap (before connection), so initialization delay is acceptable` |
| 165 | `        # VAD is loaded asynchronously in an executor thread to prevent event loop blocking` |
| 166 | `        try:` |
| 167 | `            resources.vad = await get_vad()` |
| 168 | `            if not resources.vad:` |
| 169 | `                logger.error(` |
| 170 | `                    "VAD loading failed - STT may not work properly without VAD")` |
| 171 | `        except Exception as e:` |
| 172 | `            logger.exception("VAD loading failed, STT may not work properly")` |
| 173 | `            resources.vad = None` |
| 174 | `` |
| 175 | `        return resources` |
| 176 | `` |
| 177 | `    except Exception as e:` |
| 178 | `        logger.error(f"Bootstrap failed: {e}", exc_info=True)` |
| 179 | `        await resources.aclose()` |
| 180 | `        raise` |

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
