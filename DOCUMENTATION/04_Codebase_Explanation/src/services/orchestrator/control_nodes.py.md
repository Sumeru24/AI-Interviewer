# File: `src/services/orchestrator/control_nodes.py`

## 1. File Path

- Repository path: `src/services/orchestrator/control_nodes.py`
- Source file line count: 693

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 7 | `import logging` |
| 8 | `import json` |
| 9 | `import uuid` |
| 10 | `import asyncio` |
| 11 | `from typing import TYPE_CHECKING` |
| 12 | `from datetime import datetime` |
| 13 | `from openai import AsyncOpenAI` |
| 15 | `from src.services.orchestrator.types import InterviewState, NextActionDecision` |
| 16 | `from src.services.orchestrator.context_builders import (
    build_decision_context, build_conversation_context, build_resume_context
)` |
| 19 | `from src.services.orchestrator.constants import (
    COMMON_SYSTEM_PROMPT,
    SUMMARY_UPDATE_INTERVAL, MAX_CONVERSATION_LENGTH_FOR_SUMMARY,
    TEMPERATURE_ANALYTICAL, TEMPERATURE_BALANCED
)` |
| 24 | `from src.services.orchestrator.intent_detection import detect_user_intent` |
| 25 | `from src.core.config import settings` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 30 | Function | `_is_dont_know_answer` |
| 53 | Function | `_is_explicit_action_request` |
| 75 | Class | `ControlNodeMixin` |
| 78 | Async function | `initialize_node` |
| 132 | Async function | `ingest_input_node` |
| 151 | Async function | `detect_intent_node` |
| 186 | Async function | `analyze_input_node` |
| 200 | Async function | `answer_evaluation_node` |
| 308 | Async function | `decide_next_action_node` |
| 443 | Async function | `finalize_turn_node` |
| 503 | Function | `_next_question_number` |
| 617 | Function | `_is_message_duplicate` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Control nodes for interview orchestrator.` |
| 2 | `` |
| 3 | `This module contains all control nodes: initialize, ingest_input, detect_intent,` |
| 4 | `decide_next_action, and finalize_turn.` |
| 5 | `"""` |
| 6 | `` |
| 7 | `import logging` |
| 8 | `import json` |
| 9 | `import uuid` |
| 10 | `import asyncio` |
| 11 | `from typing import TYPE_CHECKING` |
| 12 | `from datetime import datetime` |
| 13 | `from openai import AsyncOpenAI` |
| 14 | `` |
| 15 | `from src.services.orchestrator.types import InterviewState, NextActionDecision` |
| 16 | `from src.services.orchestrator.context_builders import (` |
| 17 | `    build_decision_context, build_conversation_context, build_resume_context` |
| 18 | `)` |
| 19 | `from src.services.orchestrator.constants import (` |
| 20 | `    COMMON_SYSTEM_PROMPT,` |
| 21 | `    SUMMARY_UPDATE_INTERVAL, MAX_CONVERSATION_LENGTH_FOR_SUMMARY,` |
| 22 | `    TEMPERATURE_ANALYTICAL, TEMPERATURE_BALANCED` |
| 23 | `)` |
| 24 | `from src.services.orchestrator.intent_detection import detect_user_intent` |
| 25 | `from src.core.config import settings` |
| 26 | `` |
| 27 | `logger = logging.getLogger(__name__)` |
| 28 | `` |
| 29 | `` |
| 30 | `def _is_dont_know_answer(answer: str) -&gt; bool:` |
| 31 | `    """Detect explicit 'I don't know' style answers."""` |
| 32 | `    normalized = (answer or "").strip().lower()` |
| 33 | `    if not normalized:` |
| 34 | `        return False` |
| 35 | `    patterns = (` |
| 36 | `        "i don't know",` |
| 37 | `        "i dont know",` |
| 38 | `        "i do not know",` |
| 39 | `        "i'm not sure",` |
| 40 | `        "i am not sure",` |
| 41 | `        "not sure",` |
| 42 | `        "no idea",` |
| 43 | `        "i have no idea",` |
| 44 | `        "no clue",` |
| 45 | `        "not really",` |
| 46 | `        "i don't remember",` |
| 47 | `        "i dont remember",` |
| 48 | `        "skip",` |
| 49 | `    )` |
| 50 | `    return any(pattern in normalized for pattern in patterns)` |
| 51 | `` |
| 52 | `` |
| 53 | `def _is_explicit_action_request(answer: str) -&gt; bool:` |
| 54 | `    """Detect common explicit interview requests before intent LLM returns."""` |
| 55 | `    normalized = (answer or "").strip().lower()` |
| 56 | `    if not normalized:` |
| 57 | `        return False` |
| 58 | `    return any(phrase in normalized for phrase in (` |
| 59 | `        "what do you mean",` |
| 60 | `        "i don't understand",` |
| 61 | `        "i dont understand",` |
| 62 | `        "can you clarify",` |
| 63 | `        "please clarify",` |
| 64 | `        "write code",` |
| 65 | `        "show you my code",` |
| 66 | `        "review my code",` |
| 67 | `        "review this code",` |
| 68 | `        "let's stop",` |
| 69 | `        "lets stop",` |
| 70 | `        "end the interview",` |
| 71 | `        "change the topic",` |
| 72 | `    ))` |
| 73 | `` |
| 74 | `` |
| 75 | `class ControlNodeMixin:` |
| 76 | `    """Mixin containing all control node methods."""` |
| 77 | `` |
| 78 | `    async def initialize_node(self, state: InterviewState) -&gt; InterviewState:` |
| 79 | `        """Initialize interview state with required fields.` |
| 80 | `` |
| 81 | `        Idempotent: safe to call multiple times. Handles partial states from checkpoints.` |
| 82 | `        """` |
| 83 | `        defaults = {` |
| 84 | `            "conversation_history": [],` |
| 85 | `            "questions_asked": [],` |
| 86 | `            "detected_intents": [],` |
| 87 | `            "checkpoints": [],` |
| 88 | `            "sandbox": {` |
| 89 | `                "is_active": False,` |
| 90 | `                "last_activity_ts": 0.0,` |
| 91 | `                "submissions": [],` |
| 92 | `                "signals": [],` |
| 93 | `                "hints_provided": [],` |
| 94 | `                "initial_code": "",` |
| 95 | `                "exercise_description": "",` |
| 96 | `                "exercise_difficulty": "medium",` |
| 97 | `                "exercise_hints": [],` |
| 98 | `                "last_code_snapshot": "",` |
| 99 | `                "last_poll_time": 0.0,` |
| 100 | `            },` |
| 101 | `            "turn_count": 0,` |
| 102 | `            "phase": "intro",` |
| 103 | `            "code_submissions": [],` |
| 104 | `            "conversation_summary": "No conversation yet.",` |
| 105 | `            "candidate_name": None,` |
| 106 | `            "current_question": None,` |
| 107 | `            "current_question_reference": None,` |
| 108 | `            "question_style": "mixed",` |
| 109 | `            "active_user_request": None,` |
| 110 | `            "answer_quality": 0.0,` |
| 111 | `            "answer_assessment": None,` |
| 112 | `            "answer_feedback": None,` |
| 113 | `            "awaiting_answer": False,` |
| 114 | `            "last_action": None,` |
| 115 | `            "last_node": "initialize",` |
| 116 | `        }` |
| 117 | `` |
| 118 | `        updates = {}` |
| 119 | `        for key, default_value in defaults.items():` |
| 120 | `            # Handle both missing keys and None values (but not empty lists/dicts which are valid)` |
| 121 | `            if key not in state or state.get(key) is None:` |
| 122 | `                updates[key] = default_value` |
| 123 | `            # Special case: if sandbox exists but is not a dict, reset it` |
| 124 | `            elif key == "sandbox" and not isinstance(state.get(key), dict):` |
| 125 | `                updates[key] = default_value` |
| 126 | `` |
| 127 | `        if "topics_covered" not in state:` |
| 128 | `            updates["topics_covered"] = []` |
| 129 | `` |
| 130 | `        return updates` |
| 131 | `` |
| 132 | `    async def ingest_input_node(self, state: InterviewState) -&gt; InterviewState:` |
| 133 | `        """Ingest user input and code submission into state.` |
| 134 | `` |
| 135 | `        Single entry point for external data (LangGraph best practice).` |
| 136 | `        """` |
| 137 | `        updates = {` |
| 138 | `            "last_node": "ingest_input",` |
| 139 | `        }` |
| 140 | `` |
| 141 | `        if state.get("last_response"):` |
| 142 | `            updates["turn_count"] = state.get("turn_count", 0) + 1` |
| 143 | `` |
| 144 | `        updates["next_message"] = None` |
| 145 | `        # Do not carry the previous turn's intent into answer evaluation.` |
| 146 | `        # Intent detection runs concurrently for the new response.` |
| 147 | `        updates["active_user_request"] = None` |
| 148 | `` |
| 149 | `        return updates` |
| 150 | `` |
| 151 | `    async def detect_intent_node(self, state: InterviewState) -&gt; InterviewState:` |
| 152 | `        """Detect user intent from their last response."""` |
| 153 | `        if not state.get("last_response"):` |
| 154 | `            return {` |
| 155 | `                "active_user_request": None,` |
| 156 | `                "last_node": "detect_intent",` |
| 157 | `            }` |
| 158 | `` |
| 159 | `        # Automatic silence fallback: don't classify "I don't know" as a` |
| 160 | `        # clarification request, otherwise the interviewer would re-ask instead` |
| 161 | `        # of explaining the answer and moving on.` |
| 162 | `        assumed = settings.VOICE_SILENCE_ASSUMED_RESPONSE.strip().lower().rstrip(".! ")` |
| 163 | `        current = (state.get("last_response") or "").strip().lower().rstrip(".! ")` |
| 164 | `        if current == assumed:` |
| 165 | `            return {` |
| 166 | `                "active_user_request": None,` |
| 167 | `                "last_node": "detect_intent",` |
| 168 | `            }` |
| 169 | `` |
| 170 | `        updates = await detect_user_intent(` |
| 171 | `            state,` |
| 172 | `            self.openai_client,` |
| 173 | `            self.interview_logger` |
| 174 | `        )` |
| 175 | `` |
| 176 | `        # "I don't know" is an answer, not a clarification request. Clearing the` |
| 177 | `        # active request lets the evaluation/decision nodes explain and move on.` |
| 178 | `        if _is_dont_know_answer(state.get("last_response") or ""):` |
| 179 | `            updates["active_user_request"] = None` |
| 180 | `` |
| 181 | `        return {` |
| 182 | `            **updates,` |
| 183 | `            "last_node": "detect_intent",` |
| 184 | `        }` |
| 185 | `` |
| 186 | `    async def analyze_input_node(self, state: InterviewState) -&gt; InterviewState:` |
| 187 | `        """Run intent detection and answer evaluation in parallel."""` |
| 188 | `        intent_task = asyncio.create_task(self.detect_intent_node(dict(state)))` |
| 189 | `        evaluation_task = asyncio.create_task(self.answer_evaluation_node(dict(state)))` |
| 190 | `        intent_updates, evaluation_updates = await asyncio.gather(` |
| 191 | `            intent_task,` |
| 192 | `            evaluation_task,` |
| 193 | `        )` |
| 194 | `` |
| 195 | `        updates = dict(evaluation_updates)` |
| 196 | `        updates.update(intent_updates)` |
| 197 | `        updates["last_node"] = "analyze_input"` |
| 198 | `        return updates` |
| 199 | `` |
| 200 | `    async def answer_evaluation_node(self, state: InterviewState) -&gt; InterviewState:` |
| 201 | `        """Evaluate the candidate's last answer and prepare short spoken feedback.` |
| 202 | `` |
| 203 | `        Runs only when the interviewer is actually waiting on an answer. Skips` |
| 204 | `        clarification/sandbox requests so a request is never treated as a wrong` |
| 205 | `        answer. The correct answer and explanation for wrong/missing answers are` |
| 206 | `        included in the spoken feedback by the analyzer.` |
| 207 | `        """` |
| 208 | `        updates: dict = {` |
| 209 | `            "last_node": "answer_evaluation",` |
| 210 | `            "answer_feedback": None,` |
| 211 | `            "answer_assessment": None,` |
| 212 | `            "answer_quality": 0.0,` |
| 213 | `        }` |
| 214 | `` |
| 215 | `        if not state.get("awaiting_answer"):` |
| 216 | `            return updates` |
| 217 | `` |
| 218 | `        question = (state.get("current_question") or "").strip()` |
| 219 | `        answer = (state.get("last_response") or "").strip()` |
| 220 | `        if not question or not answer:` |
| 221 | `            return updates` |
| 222 | `` |
| 223 | `        if _is_explicit_action_request(answer):` |
| 224 | `            return updates` |
| 225 | `` |
| 226 | `        active_request = state.get("active_user_request") or {}` |
| 227 | `        if active_request.get("type") in {` |
| 228 | `            "clarify",` |
| 229 | `            "write_code",` |
| 230 | `            "review_code",` |
| 231 | `            "show_code",` |
| 232 | `            "change_topic",` |
| 233 | `            "stop",` |
| 234 | `            "technical_assessment",` |
| 235 | `        } and not _is_dont_know_answer(answer):` |
| 236 | `            return updates` |
| 237 | `` |
| 238 | `        try:` |
| 239 | `            analysis = await self.response_analyzer.analyze_answer(` |
| 240 | `                question,` |
| 241 | `                answer,` |
| 242 | `                {"resume_context": state.get("resume_structured", {})},` |
| 243 | `                reference_answer=state.get("current_question_reference"),` |
| 244 | `                question_style=state.get("question_style") or "mixed",` |
| 245 | `            )` |
| 246 | `        except Exception as e:` |
| 247 | `            logger.error(` |
| 248 | `                f"Failed to evaluate answer: {e}", exc_info=True)` |
| 249 | `            return updates` |
| 250 | `` |
| 251 | `        assessment = {` |
| 252 | `            "status": analysis.answer_status,` |
| 253 | `            "quality_score": analysis.quality_score,` |
| 254 | `            "model_answer": analysis.model_answer,` |
| 255 | `            "explanation": analysis.explanation,` |
| 256 | `            "needs_followup": analysis.needs_followup,` |
| 257 | `        }` |
| 258 | `` |
| 259 | `        feedback = (analysis.spoken_feedback or "").strip()` |
| 260 | `        if not feedback:` |
| 261 | `            # Safety net: make sure every evaluated answer gets short spoken` |
| 262 | `            # feedback, even if the analyzer omitted it.` |
| 263 | `            model_answer = (analysis.model_answer or "").strip()` |
| 264 | `            explanation = (analysis.explanation or "").strip()` |
| 265 | `            status = analysis.answer_status` |
| 266 | `            if status == "correct":` |
| 267 | `                feedback = "That's right."` |
| 268 | `            elif status == "partially_correct":` |
| 269 | `                detail = model_answer or explanation` |
| 270 | `                feedback = (` |
| 271 | `                    f"You're close. {detail}"` |
| 272 | `                    if detail` |
| 273 | `                    else "You're close, but a key point was missing."` |
| 274 | `                )` |
| 275 | `            elif status in ("incorrect", "no_answer"):` |
| 276 | `                parts = ["Not quite." if status == "incorrect" else "No problem."]` |
| 277 | `                if model_answer:` |
| 278 | `                    parts.append(model_answer)` |
| 279 | `                if explanation:` |
| 280 | `                    parts.append(explanation)` |
| 281 | `                if len(parts) == 1:` |
| 282 | `                    if (state.get("question_style") or "mixed") == "behavioral":` |
| 283 | `                        parts.append(` |
| 284 | `                            "For this kind of question, a strong answer describes "` |
| 285 | `                            "a specific situation and what you learned from it."` |
| 286 | `                        )` |
| 287 | `                    else:` |
| 288 | `                        parts.append("Let's move on to the next one.")` |
| 289 | `                feedback = " ".join(parts)` |
| 290 | `            else:` |
| 291 | `                feedback = "Thanks for sharing that."` |
| 292 | `` |
| 293 | `        if self.interview_logger:` |
| 294 | `            self.interview_logger.log_llm_call(` |
| 295 | `                "answer_evaluation",` |
| 296 | `                question,` |
| 297 | `                feedback,` |
| 298 | `                settings.GROQ_LLM_MODEL,` |
| 299 | `            )` |
| 300 | `` |
| 301 | `        updates.update({` |
| 302 | `            "answer_assessment": assessment,` |
| 303 | `            "answer_feedback": feedback or None,` |
| 304 | `            "answer_quality": analysis.quality_score,` |
| 305 | `        })` |
| 306 | `        return updates` |
| 307 | `` |
| 308 | `    async def decide_next_action_node(self, state: InterviewState) -&gt; InterviewState:` |
| 309 | `        """Decide which action node to execute next using LLM decision."""` |
| 310 | `` |
| 311 | `        active_request = state.get("active_user_request")` |
| 312 | `        if active_request and self.interview_logger:` |
| 313 | `            self.interview_logger.log_intent_detection(` |
| 314 | `                state.get("last_response", ""),` |
| 315 | `                active_request` |
| 316 | `            )` |
| 317 | `` |
| 318 | `        decision_ctx = build_decision_context(state, self.interview_logger)` |
| 319 | `` |
| 320 | `        conversation_context = build_conversation_context(` |
| 321 | `            state, self.interview_logger` |
| 322 | `        )` |
| 323 | `        resume_context = build_resume_context(state)` |
| 324 | `` |
| 325 | `        # The answer_evaluation node already analyzed this answer this turn;` |
| 326 | `        # reuse its result instead of making a duplicate LLM call.` |
| 327 | `        answer_quality = state.get("answer_quality") or 0.0` |
| 328 | `        assessment = state.get("answer_assessment") or {}` |
| 329 | `        quality_display = (` |
| 330 | `            f"{assessment.get('quality_score', 0.0):.2f}" if assessment else "n/a"` |
| 331 | `        )` |
| 332 | `        assessment_info = ""` |
| 333 | `        if assessment:` |
| 334 | `            assessment_info = (` |
| 335 | `                f"- Answer status: {assessment.get('status', 'unknown')}\n"` |
| 336 | `                f"- Answer quality: {assessment.get('quality_score', 0.0):.2f}\n"` |
| 337 | `                f"- Expected answer: {assessment.get('model_answer') or 'n/a'}\n"` |
| 338 | `            )` |
| 339 | `` |
| 340 | `        conversation_history = state.get("conversation_history", [])` |
| 341 | `        conversation_text = "\n".join([` |
| 342 | `            f"{msg.get('role', 'unknown').upper()}: {msg.get('content', '')}"` |
| 343 | `            for msg in conversation_history[-20:]` |
| 344 | `        ])` |
| 345 | `` |
| 346 | `        intent_info = ""` |
| 347 | `        if active_request:` |
| 348 | `            intent_info = f"\nDetected User Intent: {active_request.get('type')} (confidence: {active_request.get('confidence', 0):.2f})\nUser's last response: {state.get('last_response', '')}\n"` |
| 349 | `            if active_request.get('metadata'):` |
| 350 | `                intent_info += f"Intent metadata: {json.dumps(active_request.get('metadata'), indent=2)}\n"` |
| 351 | `` |
| 352 | `        duration_minutes = int(state.get("duration_minutes") or 45)` |
| 353 | `        remaining_minutes = max(` |
| 354 | `            0.0,` |
| 355 | `            float(state.get("remaining_minutes", duration_minutes)),` |
| 356 | `        )` |
| 357 | `` |
| 358 | `        prompt = f"""You are an experienced interviewer deciding the next action.` |
| 359 | `` |
| 360 | `CONVERSATION:` |
| 361 | `{conversation_text}` |
| 362 | `` |
| 363 | `STATE:` |
| 364 | `- Turn: {decision_ctx['turn']}, Phase: {decision_ctx['phase']}` |
| 365 | `- Questions: {decision_ctx['questions_count']}, Quality: {quality_display}` |
| 366 | `- Time budget: {duration_minutes} minutes total, approximately {remaining_minutes:.1f} minutes remaining` |
| 367 | `- Question style: {state.get('question_style') or 'mixed'}` |
| 368 | `- Sandbox: {'Active' if state.get('sandbox', {}).get('is_active') else 'Inactive'}` |
| 369 | `- Code: {'Yes' if state.get('current_code') else 'No'}` |
| 370 | `{assessment_info}{intent_info}` |
| 371 | `Latest candidate answer: {state.get('last_response') or 'None'}` |
| 372 | `Topics: {', '.join(decision_ctx.get('topics_covered', []) or ['None'])}` |
| 373 | `` |
| 374 | `AVAILABLE ACTIONS:` |
| 375 | `- greeting: First interaction only` |
| 376 | `- question: New question about background (can transition to new topics naturally)` |
| 377 | `- followup: Deeper dive into last answer` |
| 378 | `- sandbox_guidance: Guide to code sandbox (auto-generates exercises, provides hints)` |
| 379 | `- code_review: Review submitted code (executes and analyzes)` |
| 380 | `- evaluation: Comprehensive interview evaluation` |
| 381 | `- closing: End interview` |
| 382 | `` |
| 383 | `DECISION PRINCIPLES:` |
| 384 | `- Follow natural conversation flow` |
| 385 | `- Don't repeat same action consecutively` |
| 386 | `- Keep the number and depth of questions appropriate to the time budget` |
| 387 | `- In the final 20% of the session, prefer a concise follow-up or closing; don't start a lengthy new exercise` |
| 388 | `- Respect user's explicit requests (evaluate, move on, etc.)` |
| 389 | `- Use sandbox_guidance proactively for technical roles` |
| 390 | `- Adapt interview length based on quality, not turn counts` |
| 391 | `- Maintain variety - don't repeat same action type 2-3+ times` |
| 392 | `- Use question to naturally transition to new topics when needed` |
| 393 | `- Match the question style: technical asks knowledge questions, behavioral asks experience questions, mixed alternates` |
| 394 | `- If question style is behavioral, avoid sandbox_guidance and code_review unless the candidate explicitly asks for code` |
| 395 | `- If the last answer was wrong or missing, keep the explanation brief and continue with a new question rather than re-asking the same one` |
| 396 | `- When the candidate said they don't know (or was silent), the answer has already been explained in the feedback. Do NOT choose followup to re-ask; choose question to move on` |
| 397 | `` |
| 398 | `Choose: greeting, question, followup, sandbox_guidance, code_review, evaluation, closing"""` |
| 399 | `` |
| 400 | `        try:` |
| 401 | `            decision = await self.llm_helper.call_llm_with_instructor(` |
| 402 | `                system_prompt="You are an experienced interviewer with full autonomy. Make decisions based on what feels natural and productive. Trust your judgment - if the conversation is going well, continue. If it needs a change, make it. If it feels complete, wrap it up.",` |
| 403 | `                user_prompt=prompt,` |
| 404 | `                response_model=NextActionDecision,` |
| 405 | `                temperature=TEMPERATURE_BALANCED,` |
| 406 | `            )` |
| 407 | `` |
| 408 | `            action = decision.action` |
| 409 | `            # If the candidate said "I don't know" and we already explained the` |
| 410 | `            # answer, don't re-ask it as a follow-up. Move to a new question.` |
| 411 | `            if (` |
| 412 | `                assessment.get("status") == "no_answer"` |
| 413 | `                or _is_dont_know_answer(state.get("last_response") or "")` |
| 414 | `            ) and action == "followup":` |
| 415 | `                action = "question"` |
| 416 | `` |
| 417 | `            # Trust LLM decision - it has full context and can avoid repetition naturally` |
| 418 | `            return {` |
| 419 | `                "next_node": action,` |
| 420 | `                "last_node": "decide_next_action",` |
| 421 | `                "answer_quality": answer_quality,` |
| 422 | `            }` |
| 423 | `` |
| 424 | `        except Exception as e:` |
| 425 | `            logger.warning(f"LLM decision failed: {e}, using fallback")` |
| 426 | `            # Simple fallback - just default to question to keep conversation flowing` |
| 427 | `            conversation_history = state.get("conversation_history", [])` |
| 428 | `            has_assistant_messages = any(` |
| 429 | `                msg.get("role") == "assistant" for msg in conversation_history` |
| 430 | `            )` |
| 431 | `` |
| 432 | `            if not has_assistant_messages:` |
| 433 | `                action = "greeting"` |
| 434 | `            else:` |
| 435 | `                action = "question"` |
| 436 | `` |
| 437 | `            return {` |
| 438 | `                "next_node": action,` |
| 439 | `                "last_node": "decide_next_action",` |
| 440 | `                "answer_quality": answer_quality,` |
| 441 | `            }` |
| 442 | `` |
| 443 | `    async def finalize_turn_node(self, state: InterviewState) -&gt; InterviewState:` |
| 444 | `        """Finalize the turn by writing conversation history and updating summary.` |
| 445 | `` |
| 446 | `        This is the SINGLE writer for conversation_history.` |
| 447 | `        Following LangGraph best practice: one node writes append-only fields.` |
| 448 | `` |
| 449 | `        This node:` |
| 450 | `        1. Writes user message (if last_response exists)` |
| 451 | `        2. Writes assistant message (if next_message exists)` |
| 452 | `        3. Updates turn metadata` |
| 453 | `        4. Updates conversation summary periodically` |
| 454 | `        """` |
| 455 | `` |
| 456 | `        updates = {` |
| 457 | `            "last_node": "finalize_turn",` |
| 458 | `        }` |
| 459 | `` |
| 460 | `        # Identify the action that produced this turn's message. ``last_node``` |
| 461 | `        # is set by the action node itself; ``next_node`` can be stale when the` |
| 462 | `        # graph entered through code_review without decide_next_action.` |
| 463 | `        action_nodes = {` |
| 464 | `            "greeting", "question", "followup", "sandbox_guidance",` |
| 465 | `            "code_review", "evaluation", "closing",` |
| 466 | `        }` |
| 467 | `        last_node = state.get("last_node")` |
| 468 | `        action = (` |
| 469 | `            last_node if last_node in action_nodes` |
| 470 | `            else (state.get("next_node") or last_node)` |
| 471 | `        )` |
| 472 | `` |
| 473 | `        existing_history = state.get("conversation_history", []) or []` |
| 474 | `        previous_assistant = next(` |
| 475 | `            (` |
| 476 | `                msg for msg in reversed(existing_history)` |
| 477 | `                if msg.get("role") == "assistant"` |
| 478 | `            ),` |
| 479 | `            None,` |
| 480 | `        )` |
| 481 | `        previous_metadata = (` |
| 482 | `            (previous_assistant or {}).get("metadata") or {}` |
| 483 | `            if isinstance((previous_assistant or {}).get("metadata"), dict)` |
| 484 | `            else {}` |
| 485 | `        )` |
| 486 | `        previous_question_record = previous_metadata.get("question_record")` |
| 487 | `        if not isinstance(previous_question_record, dict):` |
| 488 | `            previous_question_record = None` |
| 489 | `        previous_question = (` |
| 490 | `            (previous_question_record or {}).get("text")` |
| 491 | `            or previous_metadata.get("question")` |
| 492 | `        )` |
| 493 | `        previous_question_id = (` |
| 494 | `            (previous_question_record or {}).get("id")` |
| 495 | `            or previous_metadata.get("question_id")` |
| 496 | `        )` |
| 497 | `        assessment = state.get("answer_assessment")` |
| 498 | `        if not isinstance(assessment, dict):` |
| 499 | `            assessment = None` |
| 500 | `        answer_feedback = (state.get("answer_feedback") or "").strip() or None` |
| 501 | `        awaiting_before_turn = bool(state.get("awaiting_answer"))` |
| 502 | `` |
| 503 | `        def _next_question_number(history: list[dict]) -&gt; int:` |
| 504 | `            highest = 0` |
| 505 | `            for message in history:` |
| 506 | `                metadata = message.get("metadata")` |
| 507 | `                if not isinstance(metadata, dict):` |
| 508 | `                    continue` |
| 509 | `                try:` |
| 510 | `                    highest = max(` |
| 511 | `                        highest, int(metadata.get("question_number") or 0)` |
| 512 | `                    )` |
| 513 | `                except (TypeError, ValueError):` |
| 514 | `                    continue` |
| 515 | `            return highest + 1` |
| 516 | `` |
| 517 | `        # Add user message if present` |
| 518 | `        user_messages = []` |
| 519 | `        if state.get("last_response"):` |
| 520 | `            is_answer = bool(` |
| 521 | `                assessment` |
| 522 | `                or previous_question_record` |
| 523 | `                or previous_metadata.get("type") in ("question", "greeting")` |
| 524 | `                or awaiting_before_turn` |
| 525 | `            )` |
| 526 | `            user_metadata: dict = {` |
| 527 | `                "interview_id": state.get("interview_id"),` |
| 528 | `                "type": "answer" if is_answer else "candidate_message",` |
| 529 | `                "answered_at_turn": state.get("turn_count", 0),` |
| 530 | `            }` |
| 531 | `            if previous_question:` |
| 532 | `                user_metadata["question"] = previous_question` |
| 533 | `            if previous_question_id:` |
| 534 | `                user_metadata["question_id"] = str(previous_question_id)` |
| 535 | `            if previous_question_record:` |
| 536 | `                user_metadata["question_record"] = previous_question_record` |
| 537 | `            if assessment:` |
| 538 | `                user_metadata["answer_assessment"] = assessment` |
| 539 | `            if answer_feedback:` |
| 540 | `                user_metadata["answer_feedback"] = answer_feedback` |
| 541 | `            user_messages.append({` |
| 542 | `                "role": "user",` |
| 543 | `                "content": state["last_response"],` |
| 544 | `                "timestamp": datetime.utcnow().isoformat(),` |
| 545 | `                "metadata": user_metadata,` |
| 546 | `            })` |
| 547 | `` |
| 548 | `        # Add assistant message if present. The answer feedback (if any) is` |
| 549 | `        # spoken in the same turn, immediately before the next question.` |
| 550 | `        assistant_messages = []` |
| 551 | `        feedback = (state.get("answer_feedback") or "").strip()` |
| 552 | `        next_message = (state.get("next_message") or "").strip()` |
| 553 | `        if feedback and next_message:` |
| 554 | `            combined_message = f"{feedback} {next_message}"` |
| 555 | `        else:` |
| 556 | `            combined_message = feedback or next_message` |
| 557 | `` |
| 558 | `        assistant_metadata: dict = {` |
| 559 | `            "interview_id": state.get("interview_id"),` |
| 560 | `            "type": action or "assistant",` |
| 561 | `            "action": action,` |
| 562 | `            "asked_at_turn": state.get("turn_count", 0),` |
| 563 | `        }` |
| 564 | `        current_question = (state.get("current_question") or "").strip()` |
| 565 | `        if action in ("question", "followup", "code_review") and current_question:` |
| 566 | `            question_record = None` |
| 567 | `            for record in reversed(state.get("questions_asked", []) or []):` |
| 568 | `                if (` |
| 569 | `                    isinstance(record, dict)` |
| 570 | `                    and str(record.get("text") or "").strip() == current_question` |
| 571 | `                ):` |
| 572 | `                    question_record = record` |
| 573 | `                    break` |
| 574 | `            if question_record is None:` |
| 575 | `                question_record = {` |
| 576 | `                    "id": str(uuid.uuid4()),` |
| 577 | `                    "text": current_question,` |
| 578 | `                    "source": action,` |
| 579 | `                    "resume_anchor": None,` |
| 580 | `                    "aspect": "code_followup" if action == "code_review" else "general",` |
| 581 | `                    "asked_at_turn": state.get("turn_count", 0),` |
| 582 | `                    "reference_answer": "",` |
| 583 | `                }` |
| 584 | `                if not any(` |
| 585 | `                    isinstance(item, dict)` |
| 586 | `                    and item.get("text") == current_question` |
| 587 | `                    for item in state.get("questions_asked", []) or []` |
| 588 | `                ):` |
| 589 | `                    updates["questions_asked"] = [question_record]` |
| 590 | `            question_number = _next_question_number(existing_history)` |
| 591 | `            assistant_metadata.update({` |
| 592 | `                "question_record": question_record,` |
| 593 | `                "question": current_question,` |
| 594 | `                "question_id": str(question_record.get("id") or ""),` |
| 595 | `                "question_number": question_number,` |
| 596 | `                "question_type_hint": (` |
| 597 | `                    "technical" if question_record.get("reference_answer")` |
| 598 | `                    else None` |
| 599 | `                ),` |
| 600 | `            })` |
| 601 | `        elif action == "greeting":` |
| 602 | `            assistant_metadata["question"] = None` |
| 603 | `` |
| 604 | `        if combined_message:` |
| 605 | `            assistant_messages.append({` |
| 606 | `                "role": "assistant",` |
| 607 | `                "content": combined_message,` |
| 608 | `                "timestamp": datetime.utcnow().isoformat(),` |
| 609 | `                "metadata": assistant_metadata,` |
| 610 | `            })` |
| 611 | `` |
| 612 | `        # Return messages to append (reducer will handle the append)` |
| 613 | `        # CRITICAL: Only add messages that aren't already in conversation_history` |
| 614 | `        # This prevents duplication when state is restored from checkpoints` |
| 615 | `        messages_to_add = []` |
| 616 | `` |
| 617 | `        def _is_message_duplicate(msg_to_check: dict, existing: list) -&gt; bool:` |
| 618 | `            """Check if a message already exists in history."""` |
| 619 | `            return any(` |
| 620 | `                existing_msg.get("role") == msg_to_check.get("role") and` |
| 621 | `                existing_msg.get("content") == msg_to_check.get("content")` |
| 622 | `                for existing_msg in existing` |
| 623 | `            )` |
| 624 | `` |
| 625 | `        for msg in user_messages + assistant_messages:` |
| 626 | `            if not _is_message_duplicate(msg, existing_history):` |
| 627 | `                messages_to_add.append(msg)` |
| 628 | `` |
| 629 | `        if messages_to_add:` |
| 630 | `            updates["conversation_history"] = messages_to_add` |
| 631 | `` |
| 632 | `        updates["last_response"] = None` |
| 633 | `        updates["next_node"] = None` |
| 634 | `        # Clear code after processing to prevent re-routing to code_review` |
| 635 | `        updates["current_code"] = None` |
| 636 | `        # Send exactly what was written to history (feedback + question in one turn)` |
| 637 | `        updates["next_message"] = combined_message or None` |
| 638 | `        # The action that produced this message determines whether we now wait` |
| 639 | `        # for a candidate answer (used by the answer evaluation and silence check).` |
| 640 | `        updates["last_action"] = action` |
| 641 | `        updates["awaiting_answer"] = action in (` |
| 642 | `            "question", "followup", "code_review"` |
| 643 | `        )` |
| 644 | `        updates["answer_feedback"] = None` |
| 645 | `        updates["answer_assessment"] = None` |
| 646 | `        # next_message preserved until next turn starts (allows reading after graph execution)` |
| 647 | `` |
| 648 | `        # Update conversation summary periodically (merged from update_summary_node)` |
| 649 | `        conversation_history = state.get("conversation_history", [])` |
| 650 | `        current_summary = state.get("conversation_summary", "")` |
| 651 | `        turn_count = state.get("turn_count", 0)` |
| 652 | `` |
| 653 | `        should_update = (` |
| 654 | `            turn_count % SUMMARY_UPDATE_INTERVAL == 0 or` |
| 655 | `            not current_summary or` |
| 656 | `            len(conversation_history) &gt; MAX_CONVERSATION_LENGTH_FOR_SUMMARY` |
| 657 | `        )` |
| 658 | `` |
| 659 | `        if should_update:` |
| 660 | `            recent_messages = conversation_history[-10:] if len(` |
| 661 | `                conversation_history) &gt; 10 else conversation_history` |
| 662 | `            recent_context = "\n".join([` |
| 663 | `                f"{msg.get('role', 'unknown').upper()}: {msg.get('content', '')[:200]}"` |
| 664 | `                for msg in recent_messages` |
| 665 | `            ])` |
| 666 | `` |
| 667 | `            prompt = f"""You are summarizing an interview conversation to maintain context.` |
| 668 | `` |
| 669 | `CURRENT SUMMARY:` |
| 670 | `{current_summary if current_summary else "No summary yet."}` |
| 671 | `` |
| 672 | `RECENT CONVERSATION (last 10 messages):` |
| 673 | `{recent_context}` |
| 674 | `` |
| 675 | `Create or update a concise summary (2-3 sentences) that captures:` |
| 676 | `- Key topics discussed` |
| 677 | `- Important points about the candidate` |
| 678 | `- Current phase of the interview` |
| 679 | `- Any notable achievements or code submissions` |
| 680 | `` |
| 681 | `Return ONLY the summary text, no additional formatting."""` |
| 682 | `` |
| 683 | `            try:` |
| 684 | `                new_summary = await self.llm_helper.call_llm_analytical(` |
| 685 | `                    system_prompt="You are a conversation summarizer. Create concise, informative summaries that preserve key context.",` |
| 686 | `                    user_prompt=prompt,` |
| 687 | `                )` |
| 688 | `                updates["conversation_summary"] = new_summary` |
| 689 | `            except Exception as e:` |
| 690 | `                logger.error(` |
| 691 | `                    f"Failed to update conversation summary: {e}", exc_info=True)` |
| 692 | `` |
| 693 | `        return updates` |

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
