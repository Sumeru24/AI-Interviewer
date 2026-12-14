# File: `src/agents/interview_agent.py`

## 1. File Path

- Repository path: `src/agents/interview_agent.py`
- Source file line count: 356

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 10 | `import asyncio` |
| 11 | `import logging` |
| 12 | `from pathlib import Path` |
| 13 | `from typing import TYPE_CHECKING` |
| 17 | `from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    AutoSubscribe,
    JobContext,
    cli,
    room_io,
)` |
| 29 | `from src.agents.resources import AgentResources` |
| 33 | `import sys` |
| 69 | `from src.agents.resources import bootstrap_resources` |
| 122 | `from src.core.config import settings` |
| 123 | `from src.agents.tts_utils import prepare_text_for_tts` |
| 244 | `import json` |
| 262 | `from src.core.database import AsyncSessionLocal` |
| 263 | `from src.models.interview import Interview` |
| 264 | `from src.models.user import User` |
| 265 | `from src.services.data.state_manager import interview_to_state` |
| 266 | `from sqlalchemy import select` |
| 298 | `from src.agents.tts_utils import prepare_text_for_tts` |
| 299 | `from src.services.data.state_manager import state_to_interview` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 43 | Async function | `entrypoint` |
| 125 | Function | `cancel_silence_task` |
| 136 | Async function | `silence_watch` |
| 193 | Function | `start_silence_watch` |
| 199 | Function | `on_question_asked` |
| 220 | Function | `on_agent_state_changed` |
| 226 | Function | `on_user_state_changed` |
| 233 | Function | `on_session_closed` |
| 241 | Function | `handle_data_message` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""LiveKit agent for interview voice conversations.` |
| 2 | `` |
| 3 | `This agent connects to LiveKit rooms and handles voice conversations` |
| 4 | `by integrating with the interview orchestrator.` |
| 5 | `` |
| 6 | `CRITICAL: This module must import in &lt;100ms for LiveKit handshake.` |
| 7 | `All heavy imports are lazy-loaded after handshake completes.` |
| 8 | `"""` |
| 9 | `` |
| 10 | `import asyncio` |
| 11 | `import logging` |
| 12 | `from pathlib import Path` |
| 13 | `from typing import TYPE_CHECKING` |
| 14 | `` |
| 15 | `# Module-level imports: only standard library and LiveKit core` |
| 16 | `# Heavy imports are deferred until after handshake to meet &lt;100ms requirement` |
| 17 | `from livekit.agents import (` |
| 18 | `    Agent,` |
| 19 | `    AgentServer,` |
| 20 | `    AgentSession,` |
| 21 | `    AutoSubscribe,` |
| 22 | `    JobContext,` |
| 23 | `    cli,` |
| 24 | `    room_io,` |
| 25 | `)` |
| 26 | `` |
| 27 | `# Type hints are conditionally imported to avoid runtime overhead` |
| 28 | `if TYPE_CHECKING:` |
| 29 | `    from src.agents.resources import AgentResources` |
| 30 | `` |
| 31 | `# Ensure src directory is in Python path for imports` |
| 32 | `# Note: In production, this should be handled via PYTHONPATH environment variable` |
| 33 | `import sys` |
| 34 | `sys.path.insert(0, str(Path(__file__).parent.parent))` |
| 35 | `` |
| 36 | `logger = logging.getLogger(__name__)` |
| 37 | `` |
| 38 | `# AgentServer is lightweight and safe to instantiate at module level` |
| 39 | `server = AgentServer()` |
| 40 | `` |
| 41 | `` |
| 42 | `@server.rtc_session()` |
| 43 | `async def entrypoint(ctx: JobContext):` |
| 44 | `    """Entry point for the LiveKit agent job.` |
| 45 | `` |
| 46 | `    Production-ready pattern (per LiveKit best practices):` |
| 47 | `    1. Extract metadata BEFORE connection (room.name available without connecting)` |
| 48 | `    2. Bootstrap resources BEFORE ctx.connect() (agent ready before handshake)` |
| 49 | `    3. Connect to room (handshake completes, agent is already initialized)` |
| 50 | `    4. Start session with all resources ready` |
| 51 | `    5. Clean up on exit` |
| 52 | `` |
| 53 | `    This ensures frontend doesn't show agent participant before it's ready to listen.` |
| 54 | `    """` |
| 55 | `    # Extract interview ID from room name before establishing connection` |
| 56 | `    # Room name format: "interview-{id}" and is available without connecting` |
| 57 | `    try:` |
| 58 | `        interview_id = int(ctx.room.name.replace("interview-", ""))` |
| 59 | `    except ValueError:` |
| 60 | `        logger.error(` |
| 61 | `            f"Could not extract interview_id from room name: {ctx.room.name}")` |
| 62 | `        return` |
| 63 | `` |
| 64 | `    # Bootstrap all resources before connection to ensure agent is ready` |
| 65 | `    # This follows LiveKit best practices: agent should be initialized before handshake` |
| 66 | `    # so the frontend doesn't display the agent participant until it's ready to listen` |
| 67 | `` |
| 68 | `    # Defer heavy imports until after metadata extraction but before connection` |
| 69 | `    from src.agents.resources import bootstrap_resources` |
| 70 | `` |
| 71 | `    resources: "AgentResources \| None" = None` |
| 72 | `    try:` |
| 73 | `        resources = await bootstrap_resources(ctx, interview_id)` |
| 74 | `    except Exception as e:` |
| 75 | `        logger.error(f"Bootstrap failed before connection: {e}", exc_info=True)` |
| 76 | `        return` |
| 77 | `` |
| 78 | `    # Connect to room after bootstrap completes` |
| 79 | `    # Agent is now fully initialized, so frontend won't display it until ready` |
| 80 | `    await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)` |
| 81 | `` |
| 82 | `    # Handshake complete: safe to perform heavy operations and start session` |
| 83 | `` |
| 84 | `    try:` |
| 85 | `        resources.session = AgentSession(` |
| 86 | `            vad=resources.vad,  # Required for OpenAI non-streaming STT` |
| 87 | `            stt=resources.stt,` |
| 88 | `            llm=resources.orchestrator_llm,` |
| 89 | `            tts=resources.tts,` |
| 90 | `        )` |
| 91 | `` |
| 92 | `        agent = Agent(` |
| 93 | `            instructions=(` |
| 94 | `                "You are a professional interviewer conducting a technical interview. "` |
| 95 | `                "IMPORTANT: The candidate has access to a code sandbox where they can write and submit code. "` |
| 96 | `                "If the candidate asks to write code, show code, or review code, guide them to use the sandbox. "` |
| 97 | `                "Always acknowledge and respond to candidate requests, especially requests related to code or the sandbox. "` |
| 98 | `                "All your responses will be SPOKEN ALOUD. "` |
| 99 | `                "Therefore, use short, clear sentences and natural, conversational language. "` |
| 100 | `                "Ensure your questions are focused and easy to understand when spoken."` |
| 101 | `            ),` |
| 102 | `        )` |
| 103 | `` |
| 104 | `        await resources.session.start(` |
| 105 | `            agent=agent,` |
| 106 | `            room=ctx.room,` |
| 107 | `            room_options=room_io.RoomOptions(` |
| 108 | `                audio_output=True,` |
| 109 | `                text_output=True,` |
| 110 | `            )` |
| 111 | `        )` |
| 112 | `` |
| 113 | `        # Brief delay to ensure TTS audio output is initialized` |
| 114 | `        await asyncio.sleep(0.5)` |
| 115 | `` |
| 116 | `        # ------------------------------------------------------------------` |
| 117 | `        # Silence handling: after a question, wait ~12s. If the candidate is` |
| 118 | `        # still silent, ask whether they know the answer. If they stay silent` |
| 119 | `        # for another ~12s, treat it as "I don't know" and continue.` |
| 120 | `        # ------------------------------------------------------------------` |
| 121 | `        if resources.session and resources.orchestrator_llm:` |
| 122 | `            from src.core.config import settings` |
| 123 | `            from src.agents.tts_utils import prepare_text_for_tts` |
| 124 | `` |
| 125 | `            def cancel_silence_task():` |
| 126 | `                task = resources.silence_task` |
| 127 | `                if task and not task.done():` |
| 128 | `                    if task is not asyncio.current_task():` |
| 129 | `                        task.cancel()` |
| 130 | `                    else:` |
| 131 | `                        resources.silence_task = None` |
| 132 | `                        return` |
| 133 | `` |
| 134 | `                resources.silence_task = None` |
| 135 | `` |
| 136 | `            async def silence_watch():` |
| 137 | `                completed_fallback = False` |
| 138 | `                try:` |
| 139 | `                    await asyncio.sleep(settings.VOICE_SILENCE_CHECK_SECONDS)` |
| 140 | `                    if not resources.awaiting_answer or not resources.session:` |
| 141 | `                        return` |
| 142 | `` |
| 143 | `                    logger.info(` |
| 144 | `                        "No answer after %.0fs; checking whether the candidate knows the answer",` |
| 145 | `                        settings.VOICE_SILENCE_CHECK_SECONDS,` |
| 146 | `                    )` |
| 147 | `                    await resources.session.say(` |
| 148 | `                        prepare_text_for_tts(settings.VOICE_SILENCE_PROMPT_TEXT)` |
| 149 | `                    )` |
| 150 | `` |
| 151 | `                    if not resources.awaiting_answer:` |
| 152 | `                        return` |
| 153 | `` |
| 154 | `                    await asyncio.sleep(settings.VOICE_SILENCE_MOVE_ON_SECONDS)` |
| 155 | `                    if not resources.awaiting_answer or not resources.session:` |
| 156 | `                        return` |
| 157 | `` |
| 158 | `                    logger.info(` |
| 159 | `                        "Still no answer; treating silence as \"I don't know\"")` |
| 160 | `                    resources.awaiting_answer = False` |
| 161 | `                    resources.silence_in_fallback = True` |
| 162 | `                    await resources.session.generate_reply(` |
| 163 | `                        user_input=settings.VOICE_SILENCE_ASSUMED_RESPONSE` |
| 164 | `                    )` |
| 165 | `                    completed_fallback = True` |
| 166 | `                except asyncio.CancelledError:` |
| 167 | `                    pass` |
| 168 | `                except RuntimeError as e:` |
| 169 | `                    # The session can be closed while we wait (candidate` |
| 170 | `                    # disconnected or interview completed); stop quietly.` |
| 171 | `                    if "isn't running" in str(e):` |
| 172 | `                        logger.info(` |
| 173 | `                            "Agent session closed; stopping silence check")` |
| 174 | `                    else:` |
| 175 | `                        logger.error(` |
| 176 | `                            f"Silence check failed: {e}", exc_info=True)` |
| 177 | `                except Exception as e:` |
| 178 | `                    logger.error(` |
| 179 | `                        f"Silence check failed: {e}", exc_info=True)` |
| 180 | `                finally:` |
| 181 | `                    resources.silence_in_fallback = False` |
| 182 | `                    if resources.silence_task is asyncio.current_task():` |
| 183 | `                        resources.silence_task = None` |
| 184 | `` |
| 185 | `                    # The fallback reply ends with a new question. Start a new` |
| 186 | `                    # timer for that question if the agent already went back` |
| 187 | `                    # to listening before this task finished.` |
| 188 | `                    if completed_fallback and resources.awaiting_answer:` |
| 189 | `                        await asyncio.sleep(0.2)` |
| 190 | `                        if resources.agent_state == "listening":` |
| 191 | `                            start_silence_watch()` |
| 192 | `` |
| 193 | `            def start_silence_watch():` |
| 194 | `                existing = resources.silence_task` |
| 195 | `                if existing and not existing.done():` |
| 196 | `                    return` |
| 197 | `                resources.silence_task = asyncio.create_task(silence_watch())` |
| 198 | `` |
| 199 | `            def on_question_asked(awaiting_answer: bool):` |
| 200 | `                resources.awaiting_answer = awaiting_answer` |
| 201 | `                # The fallback calls generate_reply from the silence task` |
| 202 | `                # itself, so leave that task alone; it restarts the timer once` |
| 203 | `                # the new question has finished playing.` |
| 204 | `                if resources.silence_in_fallback:` |
| 205 | `                    return` |
| 206 | `                if not awaiting_answer:` |
| 207 | `                    cancel_silence_task()` |
| 208 | `                    return` |
| 209 | `` |
| 210 | `                # A new question always resets the silent-answer timer. The` |
| 211 | `                # fresh timer is started when the agent goes back to listening.` |
| 212 | `                task = resources.silence_task` |
| 213 | `                if task and not task.done() and task is not asyncio.current_task():` |
| 214 | `                    task.cancel()` |
| 215 | `                    resources.silence_task = None` |
| 216 | `` |
| 217 | `            resources.orchestrator_llm.on_question_asked = on_question_asked` |
| 218 | `` |
| 219 | `            @resources.session.on("agent_state_changed")` |
| 220 | `            def on_agent_state_changed(ev):` |
| 221 | `                resources.agent_state = ev.new_state` |
| 222 | `                if ev.new_state == "listening" and resources.awaiting_answer:` |
| 223 | `                    start_silence_watch()` |
| 224 | `` |
| 225 | `            @resources.session.on("user_state_changed")` |
| 226 | `            def on_user_state_changed(ev):` |
| 227 | `                if ev.new_state == "speaking":` |
| 228 | `                    logger.info(` |
| 229 | `                        "Candidate started speaking; cancelling silence check")` |
| 230 | `                    cancel_silence_task()` |
| 231 | `` |
| 232 | `            @resources.session.on("close")` |
| 233 | `            def on_session_closed(ev):` |
| 234 | `                # Room/participant gone or interview finished: stop the` |
| 235 | `                # silence timer so it doesn't try to speak into a dead` |
| 236 | `                # session or restart itself.` |
| 237 | `                resources.awaiting_answer = False` |
| 238 | `                resources.agent_state = None` |
| 239 | `                cancel_silence_task()` |
| 240 | `` |
| 241 | `        def handle_data_message(data_packet):` |
| 242 | `            """Handle data messages, including test audio requests."""` |
| 243 | `            try:` |
| 244 | `                import json` |
| 245 | `                if data_packet.user and data_packet.user.payload:` |
| 246 | `                    data = data_packet.user.payload` |
| 247 | `                    message = json.loads(data.decode('utf-8'))` |
| 248 | `                    if message.get('type') == 'test_audio' and resources.session:` |
| 249 | `                        test_message = prepare_text_for_tts(` |
| 250 | `                            "Hello! This is an audio test. Can you hear me clearly?"` |
| 251 | `                        )` |
| 252 | `                        asyncio.create_task(` |
| 253 | `                            resources.session.say(test_message))` |
| 254 | `            except Exception:` |
| 255 | `                pass` |
| 256 | `` |
| 257 | `        ctx.room.on("data_received", handle_data_message)` |
| 258 | `` |
| 259 | `        # Execute LangGraph on first connection to generate initial greeting` |
| 260 | `        # LangGraph routes to greeting node when conversation_history is empty` |
| 261 | `        try:` |
| 262 | `            from src.core.database import AsyncSessionLocal` |
| 263 | `            from src.models.interview import Interview` |
| 264 | `            from src.models.user import User` |
| 265 | `            from src.services.data.state_manager import interview_to_state` |
| 266 | `            from sqlalchemy import select` |
| 267 | `` |
| 268 | `            if resources.db:` |
| 269 | `                interview_result = await resources.db.execute(` |
| 270 | `                    select(Interview).where(Interview.id == interview_id)` |
| 271 | `                )` |
| 272 | `                interview = interview_result.scalar_one_or_none()` |
| 273 | `` |
| 274 | `                if interview and interview.status == "in_progress":` |
| 275 | `                    user_result = await resources.db.execute(` |
| 276 | `                        select(User).where(User.id == interview.user_id)` |
| 277 | `                    )` |
| 278 | `                    user = user_result.scalar_one_or_none()` |
| 279 | `` |
| 280 | `                    conv_history = interview.conversation_history or []` |
| 281 | `                    actual_messages = [` |
| 282 | `                        msg for msg in conv_history if msg.get("role") != "system"]` |
| 283 | `` |
| 284 | `                    if not actual_messages:` |
| 285 | `                        state = interview_to_state(interview, user=user)` |
| 286 | `                        state = await resources.orchestrator_llm.orchestrator.execute_step(state)` |
| 287 | `` |
| 288 | `                        greeting = state.get("next_message")` |
| 289 | `                        if not greeting:` |
| 290 | `                            conv_history = state.get(` |
| 291 | `                                "conversation_history", [])` |
| 292 | `                            for msg in reversed(conv_history):` |
| 293 | `                                if msg.get("role") == "assistant" and msg.get("content"):` |
| 294 | `                                    greeting = msg.get("content")` |
| 295 | `                                    break` |
| 296 | `` |
| 297 | `                        if greeting and resources.session:` |
| 298 | `                            from src.agents.tts_utils import prepare_text_for_tts` |
| 299 | `                            from src.services.data.state_manager import state_to_interview` |
| 300 | `` |
| 301 | `                            greeting_tts = prepare_text_for_tts(greeting)` |
| 302 | `                            await resources.session.say(greeting_tts)` |
| 303 | `` |
| 304 | `                            state_to_interview(state, interview)` |
| 305 | `                            if resources.db:` |
| 306 | `                                await resources.db.commit()` |
| 307 | `                else:` |
| 308 | `                    logger.error(` |
| 309 | `                        f"Interview {interview_id} not found or not in_progress")` |
| 310 | `        except Exception as e:` |
| 311 | `            logger.error(` |
| 312 | `                f"Error executing initial LangGraph step: {e}", exc_info=True)` |
| 313 | `` |
| 314 | `        # Monitor interview status and room connection state` |
| 315 | `        try:` |
| 316 | `` |
| 317 | `            while True:` |
| 318 | `                await asyncio.sleep(5)` |
| 319 | `` |
| 320 | `                try:` |
| 321 | `                    async with AsyncSessionLocal() as check_db:` |
| 322 | `                        result = await check_db.execute(` |
| 323 | `                            select(Interview).where(` |
| 324 | `                                Interview.id == interview_id)` |
| 325 | `                        )` |
| 326 | `                        interview = result.scalar_one_or_none()` |
| 327 | `` |
| 328 | `                        if interview and interview.status == "completed":` |
| 329 | `                            # Clean up orchestrator state before exiting` |
| 330 | `                            if resources and resources.orchestrator_llm and resources.orchestrator_llm.orchestrator:` |
| 331 | `                                try:` |
| 332 | `                                    await resources.orchestrator_llm.orchestrator.cleanup_interview(interview_id)` |
| 333 | `                                except Exception as cleanup_error:` |
| 334 | `                                    logger.error(` |
| 335 | `                                        f"Failed to cleanup orchestrator: {cleanup_error}", exc_info=True)` |
| 336 | `                            break` |
| 337 | `                except Exception:` |
| 338 | `                    pass` |
| 339 | `` |
| 340 | `                if not ctx.room or not ctx.room.isconnected():` |
| 341 | `                    break` |
| 342 | `` |
| 343 | `        except asyncio.CancelledError:` |
| 344 | `            pass` |
| 345 | `        except Exception as e:` |
| 346 | `            logger.error(f"Error in agent monitoring loop: {e}", exc_info=True)` |
| 347 | `` |
| 348 | `    except Exception as e:` |
| 349 | `        logger.error(f"Agent entrypoint error: {e}", exc_info=True)` |
| 350 | `    finally:` |
| 351 | `        if resources:` |
| 352 | `            await resources.aclose()` |
| 353 | `` |
| 354 | `` |
| 355 | `if __name__ == "__main__":` |
| 356 | `    cli.run_app(server)` |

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
