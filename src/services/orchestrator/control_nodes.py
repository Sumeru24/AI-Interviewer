"""Control nodes for interview orchestrator.

This module contains all control nodes: initialize, ingest_input, detect_intent,
decide_next_action, and finalize_turn.
"""

import logging
import json
import uuid
import asyncio
from typing import TYPE_CHECKING
from datetime import datetime
from openai import AsyncOpenAI

from src.services.orchestrator.types import InterviewState, NextActionDecision
from src.services.orchestrator.context_builders import (
    build_decision_context, build_conversation_context, build_resume_context
)
from src.services.orchestrator.constants import (
    COMMON_SYSTEM_PROMPT,
    SUMMARY_UPDATE_INTERVAL, MAX_CONVERSATION_LENGTH_FOR_SUMMARY,
    TEMPERATURE_ANALYTICAL, TEMPERATURE_BALANCED
)
from src.services.orchestrator.intent_detection import detect_user_intent
from src.core.config import settings

logger = logging.getLogger(__name__)


def _is_dont_know_answer(answer: str) -> bool:
    """Detect explicit 'I don't know' style answers."""
    normalized = (answer or "").strip().lower()
    if not normalized:
        return False
    patterns = (
        "i don't know",
        "i dont know",
        "i do not know",
        "i'm not sure",
        "i am not sure",
        "not sure",
        "no idea",
        "i have no idea",
        "no clue",
        "not really",
        "i don't remember",
        "i dont remember",
        "skip",
    )
    return any(pattern in normalized for pattern in patterns)


def _is_explicit_action_request(answer: str) -> bool:
    """Detect common explicit interview requests before intent LLM returns."""
    normalized = (answer or "").strip().lower()
    if not normalized:
        return False
    return any(phrase in normalized for phrase in (
        "what do you mean",
        "i don't understand",
        "i dont understand",
        "can you clarify",
        "please clarify",
        "write code",
        "show you my code",
        "review my code",
        "review this code",
        "let's stop",
        "lets stop",
        "end the interview",
        "change the topic",
    ))


class ControlNodeMixin:
    """Mixin containing all control node methods."""

    async def initialize_node(self, state: InterviewState) -> InterviewState:
        """Initialize interview state with required fields.

        Idempotent: safe to call multiple times. Handles partial states from checkpoints.
        """
        defaults = {
            "conversation_history": [],
            "questions_asked": [],
            "detected_intents": [],
            "checkpoints": [],
            "sandbox": {
                "is_active": False,
                "last_activity_ts": 0.0,
                "submissions": [],
                "signals": [],
                "hints_provided": [],
                "initial_code": "",
                "exercise_description": "",
                "exercise_difficulty": "medium",
                "exercise_hints": [],
                "last_code_snapshot": "",
                "last_poll_time": 0.0,
            },
            "turn_count": 0,
            "phase": "intro",
            "code_submissions": [],
            "conversation_summary": "No conversation yet.",
            "candidate_name": None,
            "current_question": None,
            "current_question_reference": None,
            "question_style": "mixed",
            "active_user_request": None,
            "answer_quality": 0.0,
            "answer_assessment": None,
            "answer_feedback": None,
            "awaiting_answer": False,
            "last_action": None,
            "last_node": "initialize",
        }

        updates = {}
        for key, default_value in defaults.items():
            # Handle both missing keys and None values (but not empty lists/dicts which are valid)
            if key not in state or state.get(key) is None:
                updates[key] = default_value
            # Special case: if sandbox exists but is not a dict, reset it
            elif key == "sandbox" and not isinstance(state.get(key), dict):
                updates[key] = default_value

        if "topics_covered" not in state:
            updates["topics_covered"] = []

        return updates

    async def ingest_input_node(self, state: InterviewState) -> InterviewState:
        """Ingest user input and code submission into state.

        Single entry point for external data (LangGraph best practice).
        """
        updates = {
            "last_node": "ingest_input",
        }

        if state.get("last_response"):
            updates["turn_count"] = state.get("turn_count", 0) + 1

        updates["next_message"] = None
        # Do not carry the previous turn's intent into answer evaluation.
        # Intent detection runs concurrently for the new response.
        updates["active_user_request"] = None

        return updates

    async def detect_intent_node(self, state: InterviewState) -> InterviewState:
        """Detect user intent from their last response."""
        if not state.get("last_response"):
            return {
                "active_user_request": None,
                "last_node": "detect_intent",
            }

        # Automatic silence fallback: don't classify "I don't know" as a
        # clarification request, otherwise the interviewer would re-ask instead
        # of explaining the answer and moving on.
        assumed = settings.VOICE_SILENCE_ASSUMED_RESPONSE.strip().lower().rstrip(".! ")
        current = (state.get("last_response") or "").strip().lower().rstrip(".! ")
        if current == assumed:
            return {
                "active_user_request": None,
                "last_node": "detect_intent",
            }

        updates = await detect_user_intent(
            state,
            self.openai_client,
            self.interview_logger
        )

        # "I don't know" is an answer, not a clarification request. Clearing the
        # active request lets the evaluation/decision nodes explain and move on.
        if _is_dont_know_answer(state.get("last_response") or ""):
            updates["active_user_request"] = None

        return {
            **updates,
            "last_node": "detect_intent",
        }

    async def analyze_input_node(self, state: InterviewState) -> InterviewState:
        """Run intent detection and answer evaluation in parallel."""
        intent_task = asyncio.create_task(self.detect_intent_node(dict(state)))
        evaluation_task = asyncio.create_task(self.answer_evaluation_node(dict(state)))
        intent_updates, evaluation_updates = await asyncio.gather(
            intent_task,
            evaluation_task,
        )

        updates = dict(evaluation_updates)
        updates.update(intent_updates)
        updates["last_node"] = "analyze_input"
        return updates

    async def answer_evaluation_node(self, state: InterviewState) -> InterviewState:
        """Evaluate the candidate's last answer and prepare short spoken feedback.

        Runs only when the interviewer is actually waiting on an answer. Skips
        clarification/sandbox requests so a request is never treated as a wrong
        answer. The correct answer and explanation for wrong/missing answers are
        included in the spoken feedback by the analyzer.
        """
        updates: dict = {
            "last_node": "answer_evaluation",
            "answer_feedback": None,
            "answer_assessment": None,
            "answer_quality": 0.0,
        }

        if not state.get("awaiting_answer"):
            return updates

        question = (state.get("current_question") or "").strip()
        answer = (state.get("last_response") or "").strip()
        if not question or not answer:
            return updates

        if _is_explicit_action_request(answer):
            return updates

        active_request = state.get("active_user_request") or {}
        if active_request.get("type") in {
            "clarify",
            "write_code",
            "review_code",
            "show_code",
            "change_topic",
            "stop",
            "technical_assessment",
        } and not _is_dont_know_answer(answer):
            return updates

        try:
            analysis = await self.response_analyzer.analyze_answer(
                question,
                answer,
                {"resume_context": state.get("resume_structured", {})},
                reference_answer=state.get("current_question_reference"),
                question_style=state.get("question_style") or "mixed",
            )
        except Exception as e:
            logger.error(
                f"Failed to evaluate answer: {e}", exc_info=True)
            return updates

        assessment = {
            "status": analysis.answer_status,
            "quality_score": analysis.quality_score,
            "model_answer": analysis.model_answer,
            "explanation": analysis.explanation,
            "needs_followup": analysis.needs_followup,
        }

        feedback = (analysis.spoken_feedback or "").strip()
        if not feedback:
            # Safety net: make sure every evaluated answer gets short spoken
            # feedback, even if the analyzer omitted it.
            model_answer = (analysis.model_answer or "").strip()
            explanation = (analysis.explanation or "").strip()
            status = analysis.answer_status
            if status == "correct":
                feedback = "That's right."
            elif status == "partially_correct":
                detail = model_answer or explanation
                feedback = (
                    f"You're close. {detail}"
                    if detail
                    else "You're close, but a key point was missing."
                )
            elif status in ("incorrect", "no_answer"):
                parts = ["Not quite." if status == "incorrect" else "No problem."]
                if model_answer:
                    parts.append(model_answer)
                if explanation:
                    parts.append(explanation)
                if len(parts) == 1:
                    if (state.get("question_style") or "mixed") == "behavioral":
                        parts.append(
                            "For this kind of question, a strong answer describes "
                            "a specific situation and what you learned from it."
                        )
                    else:
                        parts.append("Let's move on to the next one.")
                feedback = " ".join(parts)
            else:
                feedback = "Thanks for sharing that."

        if self.interview_logger:
            self.interview_logger.log_llm_call(
                "answer_evaluation",
                question,
                feedback,
                settings.GROQ_LLM_MODEL,
            )

        updates.update({
            "answer_assessment": assessment,
            "answer_feedback": feedback or None,
            "answer_quality": analysis.quality_score,
        })
        return updates

    async def decide_next_action_node(self, state: InterviewState) -> InterviewState:
        """Decide which action node to execute next using LLM decision."""

        active_request = state.get("active_user_request")
        if active_request and self.interview_logger:
            self.interview_logger.log_intent_detection(
                state.get("last_response", ""),
                active_request
            )

        decision_ctx = build_decision_context(state, self.interview_logger)

        conversation_context = build_conversation_context(
            state, self.interview_logger
        )
        resume_context = build_resume_context(state)

        # The answer_evaluation node already analyzed this answer this turn;
        # reuse its result instead of making a duplicate LLM call.
        answer_quality = state.get("answer_quality") or 0.0
        assessment = state.get("answer_assessment") or {}
        quality_display = (
            f"{assessment.get('quality_score', 0.0):.2f}" if assessment else "n/a"
        )
        assessment_info = ""
        if assessment:
            assessment_info = (
                f"- Answer status: {assessment.get('status', 'unknown')}\n"
                f"- Answer quality: {assessment.get('quality_score', 0.0):.2f}\n"
                f"- Expected answer: {assessment.get('model_answer') or 'n/a'}\n"
            )

        conversation_history = state.get("conversation_history", [])
        conversation_text = "\n".join([
            f"{msg.get('role', 'unknown').upper()}: {msg.get('content', '')}"
            for msg in conversation_history[-20:]
        ])

        intent_info = ""
        if active_request:
            intent_info = f"\nDetected User Intent: {active_request.get('type')} (confidence: {active_request.get('confidence', 0):.2f})\nUser's last response: {state.get('last_response', '')}\n"
            if active_request.get('metadata'):
                intent_info += f"Intent metadata: {json.dumps(active_request.get('metadata'), indent=2)}\n"

        duration_minutes = int(state.get("duration_minutes") or 45)
        remaining_minutes = max(
            0.0,
            float(state.get("remaining_minutes", duration_minutes)),
        )

        prompt = f"""You are an experienced interviewer deciding the next action.

CONVERSATION:
{conversation_text}

STATE:
- Turn: {decision_ctx['turn']}, Phase: {decision_ctx['phase']}
- Questions: {decision_ctx['questions_count']}, Quality: {quality_display}
- Time budget: {duration_minutes} minutes total, approximately {remaining_minutes:.1f} minutes remaining
- Question style: {state.get('question_style') or 'mixed'}
- Sandbox: {'Active' if state.get('sandbox', {}).get('is_active') else 'Inactive'}
- Code: {'Yes' if state.get('current_code') else 'No'}
{assessment_info}{intent_info}
Latest candidate answer: {state.get('last_response') or 'None'}
Topics: {', '.join(decision_ctx.get('topics_covered', []) or ['None'])}

AVAILABLE ACTIONS:
- greeting: First interaction only
- question: New question about background (can transition to new topics naturally)
- followup: Deeper dive into last answer
- sandbox_guidance: Guide to code sandbox (auto-generates exercises, provides hints)
- code_review: Review submitted code (executes and analyzes)
- evaluation: Comprehensive interview evaluation
- closing: End interview

DECISION PRINCIPLES:
- Follow natural conversation flow
- Don't repeat same action consecutively
- Keep the number and depth of questions appropriate to the time budget
- In the final 20% of the session, prefer a concise follow-up or closing; don't start a lengthy new exercise
- Respect user's explicit requests (evaluate, move on, etc.)
- Use sandbox_guidance proactively for technical roles
- Adapt interview length based on quality, not turn counts
- Maintain variety - don't repeat same action type 2-3+ times
- Use question to naturally transition to new topics when needed
- Match the question style: technical asks knowledge questions, behavioral asks experience questions, mixed alternates
- If question style is behavioral, avoid sandbox_guidance and code_review unless the candidate explicitly asks for code
- If the last answer was wrong or missing, keep the explanation brief and continue with a new question rather than re-asking the same one
- When the candidate said they don't know (or was silent), the answer has already been explained in the feedback. Do NOT choose followup to re-ask; choose question to move on

Choose: greeting, question, followup, sandbox_guidance, code_review, evaluation, closing"""

        try:
            decision = await self.llm_helper.call_llm_with_instructor(
                system_prompt="You are an experienced interviewer with full autonomy. Make decisions based on what feels natural and productive. Trust your judgment - if the conversation is going well, continue. If it needs a change, make it. If it feels complete, wrap it up.",
                user_prompt=prompt,
                response_model=NextActionDecision,
                temperature=TEMPERATURE_BALANCED,
            )

            action = decision.action
            # If the candidate said "I don't know" and we already explained the
            # answer, don't re-ask it as a follow-up. Move to a new question.
            if (
                assessment.get("status") == "no_answer"
                or _is_dont_know_answer(state.get("last_response") or "")
            ) and action == "followup":
                action = "question"

            # Trust LLM decision - it has full context and can avoid repetition naturally
            return {
                "next_node": action,
                "last_node": "decide_next_action",
                "answer_quality": answer_quality,
            }

        except Exception as e:
            logger.warning(f"LLM decision failed: {e}, using fallback")
            # Simple fallback - just default to question to keep conversation flowing
            conversation_history = state.get("conversation_history", [])
            has_assistant_messages = any(
                msg.get("role") == "assistant" for msg in conversation_history
            )

            if not has_assistant_messages:
                action = "greeting"
            else:
                action = "question"

            return {
                "next_node": action,
                "last_node": "decide_next_action",
                "answer_quality": answer_quality,
            }

    async def finalize_turn_node(self, state: InterviewState) -> InterviewState:
        """Finalize the turn by writing conversation history and updating summary.

        This is the SINGLE writer for conversation_history.
        Following LangGraph best practice: one node writes append-only fields.

        This node:
        1. Writes user message (if last_response exists)
        2. Writes assistant message (if next_message exists)
        3. Updates turn metadata
        4. Updates conversation summary periodically
        """

        updates = {
            "last_node": "finalize_turn",
        }

        # Identify the action that produced this turn's message. ``last_node``
        # is set by the action node itself; ``next_node`` can be stale when the
        # graph entered through code_review without decide_next_action.
        action_nodes = {
            "greeting", "question", "followup", "sandbox_guidance",
            "code_review", "evaluation", "closing",
        }
        last_node = state.get("last_node")
        action = (
            last_node if last_node in action_nodes
            else (state.get("next_node") or last_node)
        )

        existing_history = state.get("conversation_history", []) or []
        previous_assistant = next(
            (
                msg for msg in reversed(existing_history)
                if msg.get("role") == "assistant"
            ),
            None,
        )
        previous_metadata = (
            (previous_assistant or {}).get("metadata") or {}
            if isinstance((previous_assistant or {}).get("metadata"), dict)
            else {}
        )
        previous_question_record = previous_metadata.get("question_record")
        if not isinstance(previous_question_record, dict):
            previous_question_record = None
        previous_question = (
            (previous_question_record or {}).get("text")
            or previous_metadata.get("question")
        )
        previous_question_id = (
            (previous_question_record or {}).get("id")
            or previous_metadata.get("question_id")
        )
        assessment = state.get("answer_assessment")
        if not isinstance(assessment, dict):
            assessment = None
        answer_feedback = (state.get("answer_feedback") or "").strip() or None
        awaiting_before_turn = bool(state.get("awaiting_answer"))

        def _next_question_number(history: list[dict]) -> int:
            highest = 0
            for message in history:
                metadata = message.get("metadata")
                if not isinstance(metadata, dict):
                    continue
                try:
                    highest = max(
                        highest, int(metadata.get("question_number") or 0)
                    )
                except (TypeError, ValueError):
                    continue
            return highest + 1

        # Add user message if present
        user_messages = []
        if state.get("last_response"):
            is_answer = bool(
                assessment
                or previous_question_record
                or previous_metadata.get("type") in ("question", "greeting")
                or awaiting_before_turn
            )
            user_metadata: dict = {
                "interview_id": state.get("interview_id"),
                "type": "answer" if is_answer else "candidate_message",
                "answered_at_turn": state.get("turn_count", 0),
            }
            if previous_question:
                user_metadata["question"] = previous_question
            if previous_question_id:
                user_metadata["question_id"] = str(previous_question_id)
            if previous_question_record:
                user_metadata["question_record"] = previous_question_record
            if assessment:
                user_metadata["answer_assessment"] = assessment
            if answer_feedback:
                user_metadata["answer_feedback"] = answer_feedback
            user_messages.append({
                "role": "user",
                "content": state["last_response"],
                "timestamp": datetime.utcnow().isoformat(),
                "metadata": user_metadata,
            })

        # Add assistant message if present. The answer feedback (if any) is
        # spoken in the same turn, immediately before the next question.
        assistant_messages = []
        feedback = (state.get("answer_feedback") or "").strip()
        next_message = (state.get("next_message") or "").strip()
        if feedback and next_message:
            combined_message = f"{feedback} {next_message}"
        else:
            combined_message = feedback or next_message

        assistant_metadata: dict = {
            "interview_id": state.get("interview_id"),
            "type": action or "assistant",
            "action": action,
            "asked_at_turn": state.get("turn_count", 0),
        }
        current_question = (state.get("current_question") or "").strip()
        if action in ("question", "followup", "code_review") and current_question:
            question_record = None
            for record in reversed(state.get("questions_asked", []) or []):
                if (
                    isinstance(record, dict)
                    and str(record.get("text") or "").strip() == current_question
                ):
                    question_record = record
                    break
            if question_record is None:
                question_record = {
                    "id": str(uuid.uuid4()),
                    "text": current_question,
                    "source": action,
                    "resume_anchor": None,
                    "aspect": "code_followup" if action == "code_review" else "general",
                    "asked_at_turn": state.get("turn_count", 0),
                    "reference_answer": "",
                }
                if not any(
                    isinstance(item, dict)
                    and item.get("text") == current_question
                    for item in state.get("questions_asked", []) or []
                ):
                    updates["questions_asked"] = [question_record]
            question_number = _next_question_number(existing_history)
            assistant_metadata.update({
                "question_record": question_record,
                "question": current_question,
                "question_id": str(question_record.get("id") or ""),
                "question_number": question_number,
                "question_type_hint": (
                    "technical" if question_record.get("reference_answer")
                    else None
                ),
            })
        elif action == "greeting":
            assistant_metadata["question"] = None

        if combined_message:
            assistant_messages.append({
                "role": "assistant",
                "content": combined_message,
                "timestamp": datetime.utcnow().isoformat(),
                "metadata": assistant_metadata,
            })

        # Return messages to append (reducer will handle the append)
        # CRITICAL: Only add messages that aren't already in conversation_history
        # This prevents duplication when state is restored from checkpoints
        messages_to_add = []

        def _is_message_duplicate(msg_to_check: dict, existing: list) -> bool:
            """Check if a message already exists in history."""
            return any(
                existing_msg.get("role") == msg_to_check.get("role") and
                existing_msg.get("content") == msg_to_check.get("content")
                for existing_msg in existing
            )

        for msg in user_messages + assistant_messages:
            if not _is_message_duplicate(msg, existing_history):
                messages_to_add.append(msg)

        if messages_to_add:
            updates["conversation_history"] = messages_to_add

        updates["last_response"] = None
        updates["next_node"] = None
        # Clear code after processing to prevent re-routing to code_review
        updates["current_code"] = None
        # Send exactly what was written to history (feedback + question in one turn)
        updates["next_message"] = combined_message or None
        # The action that produced this message determines whether we now wait
        # for a candidate answer (used by the answer evaluation and silence check).
        updates["last_action"] = action
        updates["awaiting_answer"] = action in (
            "question", "followup", "code_review"
        )
        updates["answer_feedback"] = None
        updates["answer_assessment"] = None
        # next_message preserved until next turn starts (allows reading after graph execution)

        # Update conversation summary periodically (merged from update_summary_node)
        conversation_history = state.get("conversation_history", [])
        current_summary = state.get("conversation_summary", "")
        turn_count = state.get("turn_count", 0)

        should_update = (
            turn_count % SUMMARY_UPDATE_INTERVAL == 0 or
            not current_summary or
            len(conversation_history) > MAX_CONVERSATION_LENGTH_FOR_SUMMARY
        )

        if should_update:
            recent_messages = conversation_history[-10:] if len(
                conversation_history) > 10 else conversation_history
            recent_context = "\n".join([
                f"{msg.get('role', 'unknown').upper()}: {msg.get('content', '')[:200]}"
                for msg in recent_messages
            ])

            prompt = f"""You are summarizing an interview conversation to maintain context.

CURRENT SUMMARY:
{current_summary if current_summary else "No summary yet."}

RECENT CONVERSATION (last 10 messages):
{recent_context}

Create or update a concise summary (2-3 sentences) that captures:
- Key topics discussed
- Important points about the candidate
- Current phase of the interview
- Any notable achievements or code submissions

Return ONLY the summary text, no additional formatting."""

            try:
                new_summary = await self.llm_helper.call_llm_analytical(
                    system_prompt="You are a conversation summarizer. Create concise, informative summaries that preserve key context.",
                    user_prompt=prompt,
                )
                updates["conversation_summary"] = new_summary
            except Exception as e:
                logger.error(
                    f"Failed to update conversation summary: {e}", exc_info=True)

        return updates
