# File: `src/agents/orchestrator_llm.py`

## 1. File Path

- Repository path: `src/agents/orchestrator_llm.py`
- Source file line count: 447

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 7 | `import asyncio` |
| 8 | `import logging` |
| 9 | `from typing import TYPE_CHECKING, Any` |
| 11 | `from livekit.agents import llm` |
| 14 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 15 | `from src.models.interview import Interview` |
| 16 | `from src.services.orchestrator.langgraph_orchestrator import LangGraphInterviewOrchestrator` |
| 38 | `from src.services.data.checkpoint_service import CheckpointService` |
| 39 | `from src.core.database import AsyncSessionLocal` |
| 40 | `from src.models.interview import Interview` |
| 41 | `from src.services.data.state_manager import interview_to_state, state_to_interview` |
| 42 | `from sqlalchemy import select` |
| 192 | `from src.models.user import User` |
| 295 | `from src.agents.tts_utils import prepare_text_for_tts` |
| 349 | `from src.core.database import AsyncSessionLocal` |
| 350 | `from src.models.interview import Interview` |
| 351 | `from sqlalchemy import select` |
| 410 | `from src.services.orchestrator.langgraph_orchestrator import LangGraphInterviewOrchestrator` |
| 411 | `from src.services.logging.interview_logger import InterviewLogger` |
| 438 | `from livekit.agents.types import DEFAULT_API_CONNECT_OPTIONS` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 21 | Class | `OrchestratorLLMStream` |
| 24 | Function | `__init__` |
| 35 | Async function | `_run` |
| 61 | Async function | `load_interview` |
| 126 | Async function | `load_checkpoint` |
| 335 | Async function | `_checkpoint_in_background` |
| 388 | Class | `OrchestratorLLM` |
| 394 | Function | `__init__` |
| 404 | Async function | `init` |
| 423 | Function | `chat` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Custom LLM implementation that uses the interview orchestrator.` |
| 2 | `` |
| 3 | `This module provides OrchestratorLLM and OrchestratorLLMStream classes` |
| 4 | `that integrate the interview orchestrator with LiveKit's LLM interface.` |
| 5 | `"""` |
| 6 | `` |
| 7 | `import asyncio` |
| 8 | `import logging` |
| 9 | `from typing import TYPE_CHECKING, Any` |
| 10 | `` |
| 11 | `from livekit.agents import llm` |
| 12 | `` |
| 13 | `if TYPE_CHECKING:` |
| 14 | `    from sqlalchemy.ext.asyncio import AsyncSession` |
| 15 | `    from src.models.interview import Interview` |
| 16 | `    from src.services.orchestrator.langgraph_orchestrator import LangGraphInterviewOrchestrator` |
| 17 | `` |
| 18 | `logger = logging.getLogger(__name__)` |
| 19 | `` |
| 20 | `` |
| 21 | `class OrchestratorLLMStream(llm.LLMStream):` |
| 22 | `    """Custom LLMStream for the interview orchestrator."""` |
| 23 | `` |
| 24 | `    def __init__(` |
| 25 | `        self,` |
| 26 | `        llm_instance: "OrchestratorLLM",` |
| 27 | `        chat_ctx: llm.ChatContext,` |
| 28 | `        tools: list[Any],` |
| 29 | `        conn_options,` |
| 30 | `    ):` |
| 31 | `        super().__init__(llm_instance, chat_ctx=chat_ctx,` |
| 32 | `                         tools=tools, conn_options=conn_options)` |
| 33 | `        self._llm_instance = llm_instance` |
| 34 | `` |
| 35 | `    async def _run(self) -&gt; None:` |
| 36 | `        """Run the orchestrator and push results to the stream."""` |
| 37 | `        try:` |
| 38 | `            from src.services.data.checkpoint_service import CheckpointService` |
| 39 | `            from src.core.database import AsyncSessionLocal` |
| 40 | `            from src.models.interview import Interview` |
| 41 | `            from src.services.data.state_manager import interview_to_state, state_to_interview` |
| 42 | `            from sqlalchemy import select` |
| 43 | `` |
| 44 | `            # Rollback any pending transactions to ensure session is in valid state` |
| 45 | `            if self._llm_instance.db:` |
| 46 | `                try:` |
| 47 | `                    await self._llm_instance.db.rollback()` |
| 48 | `                except Exception as rollback_error:` |
| 49 | `                    logger.warning(` |
| 50 | `                        f"Could not rollback session (will use fresh sessions): {rollback_error}")` |
| 51 | `` |
| 52 | `            user_message = ""` |
| 53 | `            if self._chat_ctx.items:` |
| 54 | `                for item in reversed(self._chat_ctx.items):` |
| 55 | `                    if item.type == "message" and item.role == "user":` |
| 56 | `                        user_message = item.text_content or ""` |
| 57 | `                        break` |
| 58 | `` |
| 59 | `            checkpoint_service = CheckpointService()` |
| 60 | `` |
| 61 | `            async def load_interview():` |
| 62 | `                """Load interview using main session with fallback to fresh session and retries."""` |
| 63 | `                interview_id = self._llm_instance.interview_id` |
| 64 | `                max_retries = 3` |
| 65 | `                retry_delay = 0.5  # 500ms delay between retries` |
| 66 | `` |
| 67 | `                for attempt in range(max_retries):` |
| 68 | `                    try:` |
| 69 | `                        # Try main session first` |
| 70 | `                        if self._llm_instance.db:` |
| 71 | `                            try:` |
| 72 | `                                await self._llm_instance.db.rollback()` |
| 73 | `                            except Exception:` |
| 74 | `                                pass` |
| 75 | `` |
| 76 | `                            result = await self._llm_instance.db.execute(` |
| 77 | `                                select(Interview).where(` |
| 78 | `                                    Interview.id == interview_id)` |
| 79 | `                            )` |
| 80 | `                            interview = result.scalar_one_or_none()` |
| 81 | `                            if interview:` |
| 82 | `                                logger.info(` |
| 83 | `                                    f"Interview {interview_id} found using main session (attempt {attempt + 1})")` |
| 84 | `                                return interview` |
| 85 | `` |
| 86 | `                        # Fallback: use fresh session (avoids transaction isolation issues)` |
| 87 | `                        async with AsyncSessionLocal() as fresh_db:` |
| 88 | `                            result = await fresh_db.execute(` |
| 89 | `                                select(Interview).where(` |
| 90 | `                                    Interview.id == interview_id)` |
| 91 | `                            )` |
| 92 | `                            interview = result.scalar_one_or_none()` |
| 93 | `                            if interview:` |
| 94 | `                                logger.info(` |
| 95 | `                                    f"Interview {interview_id} found using fresh session (attempt {attempt + 1})")` |
| 96 | `                                # Merge into main session for commit` |
| 97 | `                                if self._llm_instance.db:` |
| 98 | `                                    interview = await self._llm_instance.db.merge(interview)` |
| 99 | `                                return interview` |
| 100 | `` |
| 101 | `                        # If not found and not last attempt, wait and retry` |
| 102 | `                        if attempt &lt; max_retries - 1:` |
| 103 | `                            logger.warning(` |
| 104 | `                                f"Interview {interview_id} not found (attempt {attempt + 1}/{max_retries}), retrying in {retry_delay}s..."` |
| 105 | `                            )` |
| 106 | `                            await asyncio.sleep(retry_delay)` |
| 107 | `                            retry_delay *= 2  # Exponential backoff` |
| 108 | `                        else:` |
| 109 | `                            logger.error(` |
| 110 | `                                f"Interview {interview_id} not found after {max_retries} attempts. "` |
| 111 | `                                f"Check if interview exists in database and if DATABASE_URL is correct."` |
| 112 | `                            )` |
| 113 | `                            return None` |
| 114 | `` |
| 115 | `                    except Exception as e:` |
| 116 | `                        logger.error(` |
| 117 | `                            f"Error loading interview (attempt {attempt + 1}): {e}", exc_info=True)` |
| 118 | `                        if attempt &lt; max_retries - 1:` |
| 119 | `                            await asyncio.sleep(retry_delay)` |
| 120 | `                            retry_delay *= 2` |
| 121 | `                        else:` |
| 122 | `                            raise` |
| 123 | `` |
| 124 | `                return None` |
| 125 | `` |
| 126 | `            async def load_checkpoint():` |
| 127 | `                """Load checkpoint using separate session to avoid transaction conflicts."""` |
| 128 | `                try:` |
| 129 | `                    async with AsyncSessionLocal() as checkpoint_db:` |
| 130 | `                        return await checkpoint_service.restore(` |
| 131 | `                            self._llm_instance.interview_id, checkpoint_db` |
| 132 | `                        )` |
| 133 | `                except Exception as e:` |
| 134 | `                    return None` |
| 135 | `` |
| 136 | `            # Parallelize database queries to improve performance` |
| 137 | `            interview_result, checkpoint_state = await asyncio.gather(` |
| 138 | `                load_interview(),` |
| 139 | `                load_checkpoint(),` |
| 140 | `                return_exceptions=True` |
| 141 | `            )` |
| 142 | `` |
| 143 | `            if not self._llm_instance._initialized or not self._llm_instance.orchestrator:` |
| 144 | `                logger.error("OrchestratorLLM not initialized")` |
| 145 | `                self._event_ch.send_nowait(llm.ChatChunk(` |
| 146 | `                    id="error",` |
| 147 | `                    delta=llm.ChoiceDelta(` |
| 148 | `                        content="I'm sorry, the interview session is not properly initialized.")` |
| 149 | `                ))` |
| 150 | `                return` |
| 151 | `` |
| 152 | `            if isinstance(interview_result, Exception):` |
| 153 | `                logger.error(` |
| 154 | `                    f"Failed to load interview: {interview_result}", exc_info=True)` |
| 155 | `                self._event_ch.send_nowait(llm.ChatChunk(` |
| 156 | `                    id="error",` |
| 157 | `                    delta=llm.ChoiceDelta(` |
| 158 | `                        content="I'm sorry, I encountered an error loading the interview session.")` |
| 159 | `                ))` |
| 160 | `                return` |
| 161 | `` |
| 162 | `            interview = interview_result` |
| 163 | `            if not interview:` |
| 164 | `                logger.error(` |
| 165 | `                    f"Interview {self._llm_instance.interview_id} not found after all retries. "` |
| 166 | `                    f"Room name: {getattr(self._llm_instance, '_room_name', 'unknown')}, "` |
| 167 | `                    f"Database URL configured: {bool(self._llm_instance.db)}"` |
| 168 | `                )` |
| 169 | `                self._event_ch.send_nowait(llm.ChatChunk(` |
| 170 | `                    id="error",` |
| 171 | `                    delta=llm.ChoiceDelta(` |
| 172 | `                        content="I'm sorry, I couldn't find the interview session.")` |
| 173 | `                ))` |
| 174 | `                return` |
| 175 | `` |
| 176 | `            # Stop processing if interview is already completed` |
| 177 | `            if interview.status == "completed":` |
| 178 | `                self._event_ch.send_nowait(llm.ChatChunk(` |
| 179 | `                    id="completed",` |
| 180 | `                    delta=llm.ChoiceDelta(` |
| 181 | `                        content="This interview has been completed. Thank you for your time!")` |
| 182 | `                ))` |
| 183 | `                return` |
| 184 | `` |
| 185 | `            state = None if isinstance(` |
| 186 | `                checkpoint_state, Exception) else checkpoint_state` |
| 187 | `            if isinstance(checkpoint_state, Exception):` |
| 188 | `                pass  # State already set to None above` |
| 189 | `` |
| 190 | `            user = None` |
| 191 | `            try:` |
| 192 | `                from src.models.user import User` |
| 193 | `                async with AsyncSessionLocal() as user_db:` |
| 194 | `                    result = await user_db.execute(` |
| 195 | `                        select(User).where(User.id == interview.user_id)` |
| 196 | `                    )` |
| 197 | `                    user = result.scalar_one_or_none()` |
| 198 | `            except Exception:` |
| 199 | `                pass` |
| 200 | `` |
| 201 | `            if not state:` |
| 202 | `                state = interview_to_state(interview, user=user)` |
| 203 | `` |
| 204 | `                if state.get("interview_id") != self._llm_instance.interview_id:` |
| 205 | `                    logger.error(` |
| 206 | `                        f"State interview_id ({state.get('interview_id')}) does not match "` |
| 207 | `                        f"expected interview_id ({self._llm_instance.interview_id})"` |
| 208 | `                    )` |
| 209 | `                    raise ValueError("State interview_id mismatch")` |
| 210 | `` |
| 211 | `                if self._llm_instance.orchestrator._interview_logger:` |
| 212 | `                    self._llm_instance.orchestrator._interview_logger.log_state(` |
| 213 | `                        "state_initialized_from_interview", state)` |
| 214 | `            else:` |
| 215 | `                # Validate checkpoint belongs to this interview to prevent state contamination` |
| 216 | `                checkpoint_interview_id = state.get("interview_id")` |
| 217 | `                if checkpoint_interview_id != self._llm_instance.interview_id:` |
| 218 | `                    logger.error(` |
| 219 | `                        f"Checkpoint state interview_id ({checkpoint_interview_id}) does not match "` |
| 220 | `                        f"expected interview_id ({self._llm_instance.interview_id}). "` |
| 221 | `                        f"Rejecting checkpoint and reconstructing from interview."` |
| 222 | `                    )` |
| 223 | `                    state = interview_to_state(interview, user=user)` |
| 224 | `                else:` |
| 225 | `                    # Reload conversation_history from database to get latest code submissions` |
| 226 | `                    # Checkpoint may be stale if code was submitted via API after checkpoint was saved` |
| 227 | `                    interview_state = interview_to_state(interview, user=user)` |
| 228 | `                    state["conversation_history"] = interview_state.get(` |
| 229 | `                        "conversation_history", [])` |
| 230 | `                    state["code_submissions"] = interview_state.get(` |
| 231 | `                        "code_submissions", [])` |
| 232 | `                    state["feedback"] = interview_state.get("feedback")` |
| 233 | `                    state["question_style"] = interview_state.get(` |
| 234 | `                        "question_style", "mixed")` |
| 235 | `                    state["duration_minutes"] = interview_state.get(` |
| 236 | `                        "duration_minutes", 45)` |
| 237 | `                    state["remaining_minutes"] = interview_state.get(` |
| 238 | `                        "remaining_minutes", state["duration_minutes"])` |
| 239 | `` |
| 240 | `                    if self._llm_instance.orchestrator._interview_logger:` |
| 241 | `                        self._llm_instance.orchestrator._interview_logger.log_checkpoint(` |
| 242 | `                            {"interview_id": self._llm_instance.interview_id,` |
| 243 | `                                "state_keys": list(state.keys())},` |
| 244 | `                            "loaded"` |
| 245 | `                        )` |
| 246 | `                        self._llm_instance.orchestrator._interview_logger.log_state(` |
| 247 | `                            "state_restored_from_checkpoint", state)` |
| 248 | `` |
| 249 | `            duration_minutes = int(state.get("duration_minutes") or 45)` |
| 250 | `            remaining_minutes = float(` |
| 251 | `                state.get("remaining_minutes", duration_minutes)` |
| 252 | `            )` |
| 253 | `            if interview.status == "in_progress" and remaining_minutes &lt;= 0:` |
| 254 | `                self._event_ch.send_nowait(llm.ChatChunk(` |
| 255 | `                    id="time_limit",` |
| 256 | `                    delta=llm.ChoiceDelta(` |
| 257 | `                        content=(` |
| 258 | `                            f"Your {duration_minutes}-minute interview time has ended. "` |
| 259 | `                            "Please submit the interview from the page."` |
| 260 | `                        ),` |
| 261 | `                    ),` |
| 262 | `                ))` |
| 263 | `                return` |
| 264 | `` |
| 265 | `            # Execute orchestrator step with user response` |
| 266 | `            # Code submissions via /submit-code are already in conversation_history` |
| 267 | `            state = await self._llm_instance.orchestrator.execute_step(state, user_response=user_message)` |
| 268 | `` |
| 269 | `            if state.get("interview_id") != self._llm_instance.interview_id:` |
| 270 | `                logger.error(` |
| 271 | `                    f"State interview_id ({state.get('interview_id')}) changed after execution. "` |
| 272 | `                    f"Expected {self._llm_instance.interview_id}"` |
| 273 | `                )` |
| 274 | `                raise ValueError("State interview_id changed after execution")` |
| 275 | `` |
| 276 | `            # Extract response: prefer next_message, fallback to conversation_history` |
| 277 | `            response = state.get("next_message")` |
| 278 | `` |
| 279 | `            if not response:` |
| 280 | `                conversation_history = state.get("conversation_history", [])` |
| 281 | `                for msg in reversed(conversation_history):` |
| 282 | `                    if msg.get("role") == "assistant" and msg.get("content"):` |
| 283 | `                        response = msg["content"]` |
| 284 | `                        break` |
| 285 | `` |
| 286 | `                if not response:` |
| 287 | `                    response = "I'm here to help with your interview."` |
| 288 | `                    logger.warning(` |
| 289 | `                        "No response found in state or conversation_history, using fallback")` |
| 290 | `` |
| 291 | `            if not response or not response.strip():` |
| 292 | `                logger.error("Response is empty or whitespace only!")` |
| 293 | `                response = "I'm here to help with your interview."` |
| 294 | `` |
| 295 | `            from src.agents.tts_utils import prepare_text_for_tts` |
| 296 | `            response_tts = prepare_text_for_tts(response)` |
| 297 | `` |
| 298 | `            state_to_interview(state, interview)` |
| 299 | `            try:` |
| 300 | `                await self._llm_instance.db.commit()` |
| 301 | `            except Exception as commit_error:` |
| 302 | `                logger.error(` |
| 303 | `                    f"Error committing interview update: {commit_error}", exc_info=True)` |
| 304 | `                try:` |
| 305 | `                    await self._llm_instance.db.rollback()` |
| 306 | `                except Exception as rollback_error:` |
| 307 | `                    logger.error(` |
| 308 | `                        f"Error rolling back transaction: {rollback_error}", exc_info=True)` |
| 309 | `` |
| 310 | `            # Notify the agent whether it should now wait for an answer` |
| 311 | `            if self._llm_instance.on_question_asked:` |
| 312 | `                try:` |
| 313 | `                    self._llm_instance.on_question_asked(` |
| 314 | `                        bool(state.get("awaiting_answer"))` |
| 315 | `                    )` |
| 316 | `                except Exception as callback_error:` |
| 317 | `                    logger.warning(` |
| 318 | `                        f"on_question_asked callback failed: {callback_error}")` |
| 319 | `` |
| 320 | `            # Send response to TTS stream (checkpointing handled by LangGraph)` |
| 321 | `            self._event_ch.send_nowait(llm.ChatChunk(` |
| 322 | `                id="response",` |
| 323 | `                delta=llm.ChoiceDelta(content=response_tts)` |
| 324 | `            ))` |
| 325 | `` |
| 326 | `        except Exception as e:` |
| 327 | `            logger.error(` |
| 328 | `                f"Error in OrchestratorLLMStream._run: {e}", exc_info=True)` |
| 329 | `            self._event_ch.send_nowait(llm.ChatChunk(` |
| 330 | `                id="error",` |
| 331 | `                delta=llm.ChoiceDelta(` |
| 332 | `                    content="I'm sorry, I encountered an error. Please try again.")` |
| 333 | `            ))` |
| 334 | `` |
| 335 | `    async def _checkpoint_in_background(` |
| 336 | `        self,` |
| 337 | `        state: dict,` |
| 338 | `        interview: "Interview",` |
| 339 | `        checkpoint_service` |
| 340 | `    ) -&gt; None:` |
| 341 | `        """Background task to checkpoint state without blocking response.` |
| 342 | `` |
| 343 | `        Args:` |
| 344 | `            state: Interview state to checkpoint` |
| 345 | `            interview: Interview object (already committed)` |
| 346 | `            checkpoint_service: Checkpoint service instance to reuse` |
| 347 | `        """` |
| 348 | `        try:` |
| 349 | `            from src.core.database import AsyncSessionLocal` |
| 350 | `            from src.models.interview import Interview` |
| 351 | `            from sqlalchemy import select` |
| 352 | `` |
| 353 | `            async with AsyncSessionLocal() as bg_db:` |
| 354 | `                result = await bg_db.execute(` |
| 355 | `                    select(Interview).where(` |
| 356 | `                        Interview.id == state["interview_id"])` |
| 357 | `                )` |
| 358 | `                bg_interview = result.scalar_one_or_none()` |
| 359 | `` |
| 360 | `                if not bg_interview:` |
| 361 | `                    logger.warning(` |
| 362 | `                        f"Interview {state['interview_id']} not found in background checkpoint task")` |
| 363 | `                    return` |
| 364 | `` |
| 365 | `                checkpoint_id = await checkpoint_service.checkpoint(state, bg_db)` |
| 366 | `` |
| 367 | `                if self._llm_instance.orchestrator._interview_logger:` |
| 368 | `                    self._llm_instance.orchestrator._interview_logger.log_checkpoint(` |
| 369 | `                        {` |
| 370 | `                            "checkpoint_id": checkpoint_id,` |
| 371 | `                            "turn": state.get("turn_count", 0),` |
| 372 | `                            "last_node": state.get("last_node"),` |
| 373 | `                            "phase": state.get("phase"),` |
| 374 | `                        },` |
| 375 | `                        "saved_background"` |
| 376 | `                    )` |
| 377 | `        except Exception as e:` |
| 378 | `            logger.error(` |
| 379 | `                f"Failed to checkpoint state in background: {e}", exc_info=True)` |
| 380 | `            if self._llm_instance.orchestrator._interview_logger:` |
| 381 | `                self._llm_instance.orchestrator._interview_logger.log_error(` |
| 382 | `                    "checkpoint_save_background",` |
| 383 | `                    e,` |
| 384 | `                    {"interview_id": self._llm_instance.interview_id}` |
| 385 | `                )` |
| 386 | `` |
| 387 | `` |
| 388 | `class OrchestratorLLM(llm.LLM):` |
| 389 | `    """Custom LLM that uses the interview orchestrator instead of OpenAI.` |
| 390 | `` |
| 391 | `    Uses two-phase initialization to avoid blocking during handshake.` |
| 392 | `    """` |
| 393 | `` |
| 394 | `    def __init__(self, interview_id: int):` |
| 395 | `        super().__init__()` |
| 396 | `        self.interview_id = interview_id` |
| 397 | `        self.db: "AsyncSession \| None" = None` |
| 398 | `        self.orchestrator: "LangGraphInterviewOrchestrator \| None" = None` |
| 399 | `        self._initialized = False` |
| 400 | `        # Called after every turn with whether the interviewer is now waiting` |
| 401 | `        # for the candidate's answer (used to start the silence check).` |
| 402 | `        self.on_question_asked = None` |
| 403 | `` |
| 404 | `    async def init(self, db: "AsyncSession"):` |
| 405 | `        """Initialize orchestrator and load interview state.` |
| 406 | `` |
| 407 | `        Called after handshake completes to avoid blocking initialization.` |
| 408 | `        """` |
| 409 | `        # Lazy imports - only when init is called (after handshake)` |
| 410 | `        from src.services.orchestrator.langgraph_orchestrator import LangGraphInterviewOrchestrator` |
| 411 | `        from src.services.logging.interview_logger import InterviewLogger` |
| 412 | `` |
| 413 | `        self.db = db` |
| 414 | `        # Use LangGraph orchestrator (production orchestrator with full feature set)` |
| 415 | `        self.orchestrator = LangGraphInterviewOrchestrator()` |
| 416 | `` |
| 417 | `        interview_logger = InterviewLogger(self.interview_id)` |
| 418 | `        self.orchestrator.set_interview_logger(interview_logger)` |
| 419 | `        self.orchestrator.set_db_session(db)` |
| 420 | `` |
| 421 | `        self._initialized = True` |
| 422 | `` |
| 423 | `    def chat(` |
| 424 | `        self,` |
| 425 | `        *,` |
| 426 | `        chat_ctx: llm.ChatContext,` |
| 427 | `        tools: list[Any] \| None = None,` |
| 428 | `        conn_options=None,` |
| 429 | `        parallel_tool_calls=None,` |
| 430 | `        tool_choice=None,` |
| 431 | `        extra_kwargs=None,` |
| 432 | `    ) -&gt; llm.LLMStream:` |
| 433 | `        """Process chat using the interview orchestrator."""` |
| 434 | `        if not self._initialized:` |
| 435 | `            raise RuntimeError(` |
| 436 | `                "OrchestratorLLM must be initialized with init() before use")` |
| 437 | `` |
| 438 | `        from livekit.agents.types import DEFAULT_API_CONNECT_OPTIONS` |
| 439 | `` |
| 440 | `        conn_options = conn_options or DEFAULT_API_CONNECT_OPTIONS` |
| 441 | `` |
| 442 | `        return OrchestratorLLMStream(` |
| 443 | `            self,` |
| 444 | `            chat_ctx=chat_ctx,` |
| 445 | `            tools=tools or [],` |
| 446 | `            conn_options=conn_options` |
| 447 | `        )` |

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
