# File: `src/services/orchestrator/action_nodes.py`

## 1. File Path

- Repository path: `src/services/orchestrator/action_nodes.py`
- Source file line count: 906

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
| 10 | `import time` |
| 11 | `from typing import TYPE_CHECKING` |
| 12 | `from datetime import datetime` |
| 14 | `from src.services.execution.sandbox_service import SandboxService, Language as SandboxLanguage` |
| 15 | `from src.services.analysis.code_metrics import get_code_metrics` |
| 16 | `from src.services.orchestrator.types import InterviewState, QuestionRecord, QuestionGeneration` |
| 17 | `from src.services.orchestrator.context_builders import (
    build_resume_context, build_conversation_context, build_job_context
)` |
| 20 | `from src.services.orchestrator.constants import (
    COMMON_SYSTEM_PROMPT,
    SANDBOX_POLL_INTERVAL_SECONDS, SANDBOX_STUCK_THRESHOLD_SECONDS,
    TEMPERATURE_CREATIVE, TEMPERATURE_BALANCED, TEMPERATURE_ANALYTICAL, TEMPERATURE_QUESTION,
    DEFAULT_MODEL
)` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 29 | Class | `ActionNodeMixin` |
| 32 | Function | `_is_duplicate_question` |
| 47 | Async function | `greeting_node` |
| 126 | Async function | `question_node` |
| 305 | Async function | `followup_node` |
| 397 | Async function | `evaluation_node` |
| 435 | Async function | `closing_node` |
| 468 | Async function | `sandbox_guidance_node` |
| 562 | Async function | `_should_provide_exercise` |
| 582 | Async function | `_generate_coding_exercise` |
| 660 | Async function | `check_sandbox_code_changes` |
| 722 | Async function | `code_review_node` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Action nodes for interview orchestrator.` |
| 2 | `` |
| 3 | `This module contains all action nodes: greeting, question, followup,` |
| 4 | `sandbox_guidance, code_review, evaluation, and closing.` |
| 5 | `"""` |
| 6 | `` |
| 7 | `import logging` |
| 8 | `import json` |
| 9 | `import uuid` |
| 10 | `import time` |
| 11 | `from typing import TYPE_CHECKING` |
| 12 | `from datetime import datetime` |
| 13 | `` |
| 14 | `from src.services.execution.sandbox_service import SandboxService, Language as SandboxLanguage` |
| 15 | `from src.services.analysis.code_metrics import get_code_metrics` |
| 16 | `from src.services.orchestrator.types import InterviewState, QuestionRecord, QuestionGeneration` |
| 17 | `from src.services.orchestrator.context_builders import (` |
| 18 | `    build_resume_context, build_conversation_context, build_job_context` |
| 19 | `)` |
| 20 | `from src.services.orchestrator.constants import (` |
| 21 | `    COMMON_SYSTEM_PROMPT,` |
| 22 | `    SANDBOX_POLL_INTERVAL_SECONDS, SANDBOX_STUCK_THRESHOLD_SECONDS,` |
| 23 | `    TEMPERATURE_CREATIVE, TEMPERATURE_BALANCED, TEMPERATURE_ANALYTICAL, TEMPERATURE_QUESTION,` |
| 24 | `    DEFAULT_MODEL` |
| 25 | `)` |
| 26 | `logger = logging.getLogger(__name__)` |
| 27 | `` |
| 28 | `` |
| 29 | `class ActionNodeMixin:` |
| 30 | `    """Mixin containing all action node methods."""` |
| 31 | `` |
| 32 | `    def _is_duplicate_question(` |
| 33 | `        self,` |
| 34 | `        question_text: str,` |
| 35 | `        state: InterviewState` |
| 36 | `    ) -&gt; bool:` |
| 37 | `        """Check if question is duplicate using exact text match."""` |
| 38 | `        questions_asked = state.get("questions_asked", [])` |
| 39 | `        normalized = question_text.lower().strip()` |
| 40 | `` |
| 41 | `        for q in questions_asked:` |
| 42 | `            if q["text"].lower().strip() == normalized:` |
| 43 | `                return True` |
| 44 | `` |
| 45 | `        return False` |
| 46 | `` |
| 47 | `    async def greeting_node(self, state: InterviewState) -&gt; InterviewState:` |
| 48 | `        """Generate personalized greeting.` |
| 49 | `` |
| 50 | `        Returns partial state update. Prevents duplicate greetings on reconnects.` |
| 51 | `        """` |
| 52 | `        # Check if greeting was already shown (state-based check)` |
| 53 | `        last_node = state.get("last_node", "")` |
| 54 | `        conv_history = state.get("conversation_history", [])` |
| 55 | `` |
| 56 | `        # If greeting node was already executed, return existing greeting from history` |
| 57 | `        if last_node == "greeting":` |
| 58 | `            for msg in reversed(conv_history):` |
| 59 | `                if msg.get("role") == "assistant" and msg.get("content"):` |
| 60 | `                    return {` |
| 61 | `                        "last_node": "greeting",` |
| 62 | `                        "phase": "intro",` |
| 63 | `                        "next_message": msg.get("content"),` |
| 64 | `                    }` |
| 65 | `` |
| 66 | `        job_context = build_job_context(state)` |
| 67 | `        candidate_name = state.get("candidate_name")` |
| 68 | `` |
| 69 | `        # Generate interviewer persona from job description` |
| 70 | `        persona_prompt = f"""Based on this job description, create a realistic interviewer persona.` |
| 71 | `` |
| 72 | `        Job Description:` |
| 73 | `        {job_context if job_context else "No specific job description provided."}` |
| 74 | `` |
| 75 | `        Generate:` |
| 76 | `        1. A male name for the interviewer` |
| 77 | `        2. The company name (extract from job description or use a realistic tech company name)` |
| 78 | `        3. The interviewer's role/title (e.g., Senior Engineering Manager, Tech Lead, etc.)` |
| 79 | `` |
| 80 | `        Return ONLY a JSON object with: "name", "company", "role"` |
| 81 | `        Example: {{"name": "Sarah", "company": "TechCorp", "role": "Senior Engineering Manager"}}"""` |
| 82 | `` |
| 83 | `        try:` |
| 84 | `            persona_json = await self.llm_helper.call_llm_json(` |
| 85 | `                system_prompt="You are generating a realistic interviewer persona. Return only valid JSON.",` |
| 86 | `                user_prompt=persona_prompt,` |
| 87 | `                temperature=TEMPERATURE_BALANCED,` |
| 88 | `            )` |
| 89 | `            persona = json.loads(persona_json)` |
| 90 | `            interviewer_name = persona.get("name", "Sarah")` |
| 91 | `            company_name = persona.get("company", "our company")` |
| 92 | `            interviewer_role = persona.get("role", "Engineering Manager")` |
| 93 | `        except Exception as e:` |
| 94 | `            logger.warning(f"Failed to generate persona, using defaults: {e}")` |
| 95 | `            interviewer_name = "Sarah"` |
| 96 | `            company_name = "our company"` |
| 97 | `            interviewer_role = "Engineering Manager"` |
| 98 | `` |
| 99 | `        first_name = candidate_name.split()[0] if candidate_name else None` |
| 100 | `` |
| 101 | `        # Keep the introduction deliberately short and predictable. The old` |
| 102 | `        # generated greeting often rambled about the interviewer/company, so we` |
| 103 | `        # use a fixed three-sentence intro instead.` |
| 104 | `        if company_name and company_name != "our company":` |
| 105 | `            self_intro = (` |
| 106 | `                f"Hi, I'm {interviewer_name}, a {interviewer_role} at {company_name}."` |
| 107 | `            )` |
| 108 | `        else:` |
| 109 | `            self_intro = f"Hi, I'm {interviewer_name}, the {interviewer_role}."` |
| 110 | `` |
| 111 | `        welcome = (` |
| 112 | `            f"Thanks for joining me today, {first_name}."` |
| 113 | `            if first_name else` |
| 114 | `            "Thanks for joining me today."` |
| 115 | `        )` |
| 116 | `        opener = "To get started, tell me a little about yourself."` |
| 117 | `        greeting = f"{self_intro} {welcome} {opener}"` |
| 118 | `` |
| 119 | `        return {` |
| 120 | `            "last_node": "greeting",` |
| 121 | `            "phase": "intro",` |
| 122 | `            "awaiting_answer": False,` |
| 123 | `            "next_message": greeting,` |
| 124 | `        }` |
| 125 | `` |
| 126 | `    async def question_node(self, state: InterviewState) -&gt; InterviewState:` |
| 127 | `        """Generate adaptive question based on resume exploration.` |
| 128 | `` |
| 129 | `        Returns partial state update. conversation_history is written by finalize_turn_node.` |
| 130 | `        """` |
| 131 | `        conversation_context = build_conversation_context(` |
| 132 | `            state, self.interview_logger)` |
| 133 | `        resume_context = build_resume_context(state)` |
| 134 | `        job_context = build_job_context(state)` |
| 135 | `        candidate_name = state.get("candidate_name")` |
| 136 | `` |
| 137 | `        if self.interview_logger:` |
| 138 | `            self.interview_logger.log_context_injection("question_generation", {` |
| 139 | `                "conversation_length": len(conversation_context),` |
| 140 | `                "resume_context_length": len(resume_context),` |
| 141 | `                "turn": state.get("turn_count", 0),` |
| 142 | `                "last_node": state.get("last_node"),` |
| 143 | `            })` |
| 144 | `` |
| 145 | `        topics_covered = state.get("topics_covered", [])` |
| 146 | `        questions_asked = [q["text"]` |
| 147 | `                           for q in state.get("questions_asked", [])[-10:]]` |
| 148 | `` |
| 149 | `        last_user_response = ""` |
| 150 | `        if state.get("conversation_history"):` |
| 151 | `            for msg in reversed(state.get("conversation_history", [])):` |
| 152 | `                if msg.get("role") == "user":` |
| 153 | `                    last_user_response = msg.get("content", "")` |
| 154 | `                    break` |
| 155 | `` |
| 156 | `        name_note = f"\nCandidate's name: {candidate_name.split()[0] if candidate_name else 'Not provided'}\nYou can use their first name naturally if it feels appropriate." if candidate_name else ""` |
| 157 | `` |
| 158 | `        topics_info = ""` |
| 159 | `        if topics_covered:` |
| 160 | `            topics_info = f"\nTopics Already Covered: {', '.join(topics_covered)}\nTry to explore new topics or go deeper into existing ones."` |
| 161 | `` |
| 162 | `        question_style = state.get("question_style") or "mixed"` |
| 163 | `        if question_style == "technical":` |
| 164 | `            style_instruction = (` |
| 165 | `                "Question style is TECHNICAL. Ask a technical knowledge or concept question "` |
| 166 | `                "with a clear correct answer. Fill reference_answer with a concise expected "` |
| 167 | `                "answer or the key points that must be mentioned."` |
| 168 | `            )` |
| 169 | `        elif question_style == "behavioral":` |
| 170 | `            style_instruction = (` |
| 171 | `                "Question style is BEHAVIORAL. Ask an open-ended experience or behavioral "` |
| 172 | `                "question about their background, projects, or teamwork. Leave reference_answer "` |
| 173 | `                "empty because there is no single correct answer."` |
| 174 | `            )` |
| 175 | `        else:` |
| 176 | `            style_instruction = (` |
| 177 | `                "Question style is MIXED. Mix technical knowledge questions and behavioral "` |
| 178 | `                "questions. For technical questions, fill reference_answer with a concise "` |
| 179 | `                "expected answer. For behavioral questions, leave reference_answer empty."` |
| 180 | `            )` |
| 181 | `` |
| 182 | `        duration_minutes = int(state.get("duration_minutes") or 45)` |
| 183 | `        remaining_minutes = max(` |
| 184 | `            0.0,` |
| 185 | `            float(state.get("remaining_minutes", duration_minutes)),` |
| 186 | `        )` |
| 187 | `        pacing_instruction = f"""Interview time budget:` |
| 188 | `        - Total duration: {duration_minutes} minutes; estimated time remaining: {remaining_minutes:.1f} minutes.` |
| 189 | `        - Keep the interview proportionate: about 10% introduction, 20% experience, 50% technical/problem-solving, and the final 20% for wrap-up.` |
| 190 | `        - For short sessions, prioritize a small number of high-value questions and one focused exercise when relevant.` |
| 191 | `        - When 20% or less of the total time remains, avoid introducing new topics or lengthy exercises."""` |
| 192 | `` |
| 193 | `        assessment = state.get("answer_assessment") or {}` |
| 194 | `        feedback = (state.get("answer_feedback") or "").strip()` |
| 195 | `        feedback_note = ""` |
| 196 | `        if assessment or feedback:` |
| 197 | `            feedback_note = f"""` |
| 198 | `        Answer Assessment (feedback was already spoken):` |
| 199 | `        - Status: {assessment.get('status', 'unknown')}` |
| 200 | `        - Feedback already given: {feedback or 'None'}` |
| 201 | `        Do not repeat or rephrase this feedback, and do not praise or evaluate the answer again.` |
| 202 | `        Start the next question directly.` |
| 203 | `        """` |
| 204 | `` |
| 205 | `        prompt = f"""You are conducting an interview. Generate the next question based on the full context below.` |
| 206 | `        {name_note}` |
| 207 | `        {job_context}Resume Context:` |
| 208 | `        {resume_context}` |
| 209 | `        {topics_info}` |
| 210 | `` |
| 211 | `        Full Conversation History:` |
| 212 | `        {conversation_context}` |
| 213 | `` |
| 214 | `        Latest Candidate Answer:` |
| 215 | `        {(state.get("last_response") or last_user_response) if (state.get("last_response") or last_user_response) else "No answer yet"}` |
| 216 | `        {feedback_note}` |
| 217 | `        Questions Already Asked:` |
| 218 | `        {chr(10).join(f"- {q}" for q in questions_asked) if questions_asked else "None yet"}` |
| 219 | `` |
| 220 | `        {pacing_instruction}` |
| 221 | `` |
| 222 | `        {style_instruction}` |
| 223 | `` |
| 224 | `        Your response will be spoken aloud. ` |
| 225 | `        - Generate a natural, authentic question that flows from the conversation` |
| 226 | `        - Be genuine and conversational` |
| 227 | `        - Do not acknowledge, praise, or summarize the previous answer; feedback has already been given` |
| 228 | `        - Ask about something relevant to their background, the job, or what they've mentioned` |
| 229 | `        - Avoid repeating questions you've already asked` |
| 230 | `        - Keep it natural, not formal or robotic"""` |
| 231 | `` |
| 232 | `        try:` |
| 233 | `            response = await self.llm_helper.call_llm_with_instructor(` |
| 234 | `                system_prompt=COMMON_SYSTEM_PROMPT + " Generate questions that are genuine, relevant, and flow naturally from the conversation. Acknowledge when it makes sense, but don't force it. Show you're listening through natural conversation.",` |
| 235 | `                user_prompt=prompt,` |
| 236 | `                response_model=QuestionGeneration,` |
| 237 | `                temperature=TEMPERATURE_QUESTION,` |
| 238 | `            )` |
| 239 | `` |
| 240 | `            question_text = response.question.strip()` |
| 241 | `            resume_anchor = response.resume_anchor` |
| 242 | `            aspect = response.aspect` |
| 243 | `            reference_answer = (response.reference_answer or "").strip()` |
| 244 | `` |
| 245 | `            if self._is_duplicate_question(question_text, state):` |
| 246 | `                question_text = "Can you tell me more about a challenging project you've worked on?"` |
| 247 | `                resume_anchor = None` |
| 248 | `                aspect = "challenges"` |
| 249 | `                reference_answer = ""` |
| 250 | `` |
| 251 | `            question_record: QuestionRecord = {` |
| 252 | `                "id": str(uuid.uuid4()),` |
| 253 | `                "text": question_text,` |
| 254 | `                "source": "resume",` |
| 255 | `                "resume_anchor": resume_anchor,` |
| 256 | `                "aspect": aspect,` |
| 257 | `                "asked_at_turn": state["turn_count"],` |
| 258 | `                "reference_answer": reference_answer,` |
| 259 | `            }` |
| 260 | `` |
| 261 | `            existing_questions = state.get("questions_asked", [])` |
| 262 | `            question_already_asked = any(` |
| 263 | `                q.get("text") == question_text` |
| 264 | `                for q in existing_questions` |
| 265 | `            )` |
| 266 | `` |
| 267 | `            # Track topic if resume_anchor is provided (simplified - just add the anchor as a topic)` |
| 268 | `            # NOTE: topics_covered is NOT a reducer field - we manually merge to allow deduplication` |
| 269 | `            topics_update = []` |
| 270 | `            if resume_anchor and resume_anchor not in topics_covered:` |
| 271 | `                topics_update.append(resume_anchor)` |
| 272 | `` |
| 273 | `            updates = {` |
| 274 | `                "last_node": "question",` |
| 275 | `                "phase": "exploration",` |
| 276 | `                "current_question": question_text,` |
| 277 | `                "current_question_reference": reference_answer or None,` |
| 278 | `                "next_message": question_text,` |
| 279 | `                "last_action": "question",` |
| 280 | `                "awaiting_answer": True,` |
| 281 | `            }` |
| 282 | `            if not question_already_asked:` |
| 283 | `                updates["questions_asked"] = [question_record]` |
| 284 | `            if topics_update:` |
| 285 | `                # Manual merge (not using reducer) to allow deduplication logic above` |
| 286 | `                current_topics = list(state.get("topics_covered", []))` |
| 287 | `                current_topics.extend(topics_update)` |
| 288 | `                updates["topics_covered"] = current_topics` |
| 289 | `` |
| 290 | `            return updates` |
| 291 | `` |
| 292 | `        except Exception as e:` |
| 293 | `            logger.error(f"Error generating question: {e}", exc_info=True)` |
| 294 | `            fallback = "Can you tell me about a challenging project you've worked on?"` |
| 295 | `            return {` |
| 296 | `                "last_node": "question",` |
| 297 | `                "phase": "exploration",` |
| 298 | `                "current_question": fallback,` |
| 299 | `                "current_question_reference": None,` |
| 300 | `                "next_message": fallback,` |
| 301 | `                "last_action": "question",` |
| 302 | `                "awaiting_answer": True,` |
| 303 | `            }` |
| 304 | `` |
| 305 | `    async def followup_node(self, state: InterviewState) -&gt; InterviewState:` |
| 306 | `        """Generate follow-up question or clarification.` |
| 307 | `` |
| 308 | `        Returns partial state update. conversation_history is written by finalize_turn_node.` |
| 309 | `        """` |
| 310 | `        last_question = state.get("current_question", "")` |
| 311 | `        last_answer = state.get("last_response", "")` |
| 312 | `` |
| 313 | `        active_request = state.get("active_user_request")` |
| 314 | `        needs_clarification = (` |
| 315 | `            active_request and` |
| 316 | `            active_request.get("type") == "clarify"` |
| 317 | `        )` |
| 318 | `        # A clarification is a rephrase of the same question, so keep its` |
| 319 | `        # reference answer. A real follow-up is a new question, so clear it.` |
| 320 | `        next_reference = (` |
| 321 | `            state.get("current_question_reference")` |
| 322 | `            if needs_clarification else None` |
| 323 | `        )` |
| 324 | `` |
| 325 | `        if needs_clarification:` |
| 326 | `            prompt = f"""The user asked for clarification on this question: "{last_question}"` |
| 327 | `` |
| 328 | `        Your response will be spoken aloud. ` |
| 329 | `        - Rephrase the question in a clearer, simpler way` |
| 330 | `        - Be natural and conversational` |
| 331 | `        - Break it down if needed"""` |
| 332 | `        else:` |
| 333 | `            feedback = (state.get("answer_feedback") or "").strip()` |
| 334 | `            feedback_note = (` |
| 335 | `                f"\n        Feedback already given to the candidate: {feedback}\n"` |
| 336 | `                "        Do not repeat or rephrase this feedback. Ask the follow-up directly."` |
| 337 | `                if feedback else ""` |
| 338 | `            )` |
| 339 | `            prompt = f"""Generate a follow-up question based on the conversation context.` |
| 340 | `` |
| 341 | `        Previous Question: {last_question}` |
| 342 | `        Candidate's Answer: {last_answer}` |
| 343 | `` |
| 344 | `        Full Conversation History:` |
| 345 | `        {build_conversation_context(state, self.interview_logger)}` |
| 346 | `        {feedback_note}` |
| 347 | `` |
| 348 | `        Your response will be spoken aloud. ` |
| 349 | `        - Generate a natural follow-up that builds on what they just shared` |
| 350 | `        - Be authentic and genuine. Ask what you're genuinely curious about` |
| 351 | `        - Do not acknowledge, praise, or evaluate the answer again` |
| 352 | `        - Keep it conversational, not formal"""` |
| 353 | `` |
| 354 | `        try:` |
| 355 | `            followup = await self.llm_helper.call_llm_creative(` |
| 356 | `                system_prompt=COMMON_SYSTEM_PROMPT +` |
| 357 | `                " Generate follow-up questions that build naturally on what the candidate just shared. Respond naturally to their answers without forcing acknowledgments.",` |
| 358 | `                user_prompt=prompt,` |
| 359 | `            )` |
| 360 | `            question_record: QuestionRecord = {` |
| 361 | `                "id": str(uuid.uuid4()),` |
| 362 | `                "text": followup,` |
| 363 | `                "source": "followup",` |
| 364 | `                "resume_anchor": None,` |
| 365 | `                "aspect": "deep_dive",` |
| 366 | `                "asked_at_turn": state["turn_count"],` |
| 367 | `            }` |
| 368 | `            existing_questions = state.get("questions_asked", [])` |
| 369 | `            question_already_asked = any(` |
| 370 | `                q.get("text") == followup` |
| 371 | `                for q in existing_questions` |
| 372 | `            )` |
| 373 | `` |
| 374 | `            updates = {` |
| 375 | `                "last_node": "followup",` |
| 376 | `                "current_question": followup,` |
| 377 | `                "current_question_reference": next_reference,` |
| 378 | `                "next_message": followup,` |
| 379 | `                "last_action": "followup",` |
| 380 | `                "awaiting_answer": True,` |
| 381 | `            }` |
| 382 | `            if not question_already_asked:` |
| 383 | `                updates["questions_asked"] = [question_record]` |
| 384 | `` |
| 385 | `            return updates` |
| 386 | `        except Exception:` |
| 387 | `            fallback = "Can you provide more details about that?"` |
| 388 | `            return {` |
| 389 | `                "last_node": "followup",` |
| 390 | `                "current_question": fallback,` |
| 391 | `                "current_question_reference": next_reference,` |
| 392 | `                "next_message": fallback,` |
| 393 | `                "last_action": "followup",` |
| 394 | `                "awaiting_answer": True,` |
| 395 | `            }` |
| 396 | `` |
| 397 | `    async def evaluation_node(self, state: InterviewState) -&gt; InterviewState:` |
| 398 | `        """Generate comprehensive interview evaluation and feedback.` |
| 399 | `` |
| 400 | `        Returns partial state update. conversation_history is written by finalize_turn_node.` |
| 401 | `        """` |
| 402 | `` |
| 403 | `        try:` |
| 404 | `            topics_covered = state.get("topics_covered", [])` |
| 405 | `            comprehensive_feedback = await self.feedback_generator.generate_feedback(` |
| 406 | `                conversation_history=state.get("conversation_history", []),` |
| 407 | `                resume_context=state.get("resume_structured", {}),` |
| 408 | `                code_submissions=state.get("code_submissions", []),` |
| 409 | `                topics_covered=topics_covered,` |
| 410 | `                job_description=state.get("job_description"),` |
| 411 | `            )` |
| 412 | `` |
| 413 | `            feedback_dict = comprehensive_feedback.model_dump()` |
| 414 | `            return {` |
| 415 | `                "last_node": "evaluation",` |
| 416 | `                "phase": "closing",` |
| 417 | `                "feedback": feedback_dict,` |
| 418 | `            }` |
| 419 | `        except Exception as e:` |
| 420 | `            logger.error(` |
| 421 | `                f"Failed to generate comprehensive feedback: {e}", exc_info=True)` |
| 422 | `            topics_covered = state.get("topics_covered", [])` |
| 423 | `            return {` |
| 424 | `                "last_node": "evaluation",` |
| 425 | `                "phase": "closing",` |
| 426 | `                "feedback": {` |
| 427 | `                    "summary": "Interview completed. Detailed feedback could not be generated.",` |
| 428 | `                    "topics_covered": topics_covered,` |
| 429 | `                    "turn_count": state.get("turn_count", 0),` |
| 430 | `                    "overall_score": None,` |
| 431 | `                    "feedback_unavailable": True,` |
| 432 | `                },` |
| 433 | `            }` |
| 434 | `` |
| 435 | `    async def closing_node(self, state: InterviewState) -&gt; InterviewState:` |
| 436 | `        """Generate closing message.` |
| 437 | `` |
| 438 | `        Returns partial state update. conversation_history is written by finalize_turn_node.` |
| 439 | `        """` |
| 440 | `        conversation_summary = build_conversation_context(` |
| 441 | `            state, self.interview_logger)` |
| 442 | `` |
| 443 | `        prompt = f"""Generate a closing message for the interview.` |
| 444 | `` |
| 445 | `        Conversation Summary:` |
| 446 | `        {conversation_summary}` |
| 447 | `` |
| 448 | `        Your closing will be spoken aloud. Thank them genuinely. Reference something specific from the conversation if relevant. Be warm and authentic."""` |
| 449 | `` |
| 450 | `        try:` |
| 451 | `            closing = await self.llm_helper.call_llm_creative(` |
| 452 | `                system_prompt=COMMON_SYSTEM_PROMPT +` |
| 453 | `                " You are closing an interview. Be warm and appreciative. Reference the conversation naturally.",` |
| 454 | `                user_prompt=prompt,` |
| 455 | `            )` |
| 456 | `            return {` |
| 457 | `                "last_node": "closing",` |
| 458 | `                "phase": "closing",` |
| 459 | `                "next_message": closing,` |
| 460 | `            }` |
| 461 | `        except Exception:` |
| 462 | `            return {` |
| 463 | `                "last_node": "closing",` |
| 464 | `                "phase": "closing",` |
| 465 | `                "next_message": "Thank you for your time today. It was great learning more about your background!",` |
| 466 | `            }` |
| 467 | `` |
| 468 | `    async def sandbox_guidance_node(self, state: InterviewState) -&gt; InterviewState:` |
| 469 | `        """Guide user to use sandbox for writing code, optionally providing an exercise.` |
| 470 | `` |
| 471 | `        Returns partial state update.` |
| 472 | `        """` |
| 473 | `        if self.interview_logger:` |
| 474 | `            self.interview_logger.log_state("sandbox_guidance", state)` |
| 475 | `` |
| 476 | `        sandbox = state.get("sandbox", {})` |
| 477 | `        should_provide_exercise = await self._should_provide_exercise(state)` |
| 478 | `        exercise = None` |
| 479 | `        if should_provide_exercise:` |
| 480 | `            exercise = await self._generate_coding_exercise(state)` |
| 481 | `` |
| 482 | `        resume_context = build_resume_context(state)` |
| 483 | `        job_context = build_job_context(state)` |
| 484 | `        conversation_context = build_conversation_context(` |
| 485 | `            state, self.interview_logger)` |
| 486 | `` |
| 487 | `        if should_provide_exercise:` |
| 488 | `            prompt = f"""Generate a message introducing a coding exercise to the candidate.` |
| 489 | `` |
| 490 | `        {job_context}` |
| 491 | `` |
| 492 | `        Resume Context:` |
| 493 | `        {resume_context}` |
| 494 | `` |
| 495 | `        Exercise Description:` |
| 496 | `        {exercise.get('description', '')}` |
| 497 | `` |
| 498 | `        Your message will be spoken aloud. ` |
| 499 | `        - Introduce the coding exercise naturally and conversationally` |
| 500 | `        - Tell them the code sandbox is already set up with starter code` |
| 501 | `        - Guide them to look at the sandbox on the right side of their screen` |
| 502 | `        - Be clear and supportive. Keep it natural."""` |
| 503 | `        else:` |
| 504 | `            prompt = f"""Generate a message guiding the candidate to use the code sandbox.` |
| 505 | `` |
| 506 | `        Conversation Context:` |
| 507 | `        {conversation_context}` |
| 508 | `` |
| 509 | `        Resume Context:` |
| 510 | `        {resume_context}` |
| 511 | `` |
| 512 | `        Your message will be spoken aloud. ` |
| 513 | `        - Acknowledge their request to write code` |
| 514 | `        - Guide them to the code sandbox on the right side of their screen` |
| 515 | `        - Let them know you'll review it when they submit` |
| 516 | `        - Be natural and helpful. Keep it conversational."""` |
| 517 | `` |
| 518 | `        try:` |
| 519 | `            guidance_message = await self.llm_helper.call_llm_creative(` |
| 520 | `                system_prompt=COMMON_SYSTEM_PROMPT +` |
| 521 | `                " You are guiding a candidate to use the code sandbox. Be clear and helpful.",` |
| 522 | `                user_prompt=prompt,` |
| 523 | `            )` |
| 524 | `` |
| 525 | `            if self.interview_logger:` |
| 526 | `                self.interview_logger.log_llm_call(` |
| 527 | `                    "sandbox_guidance", prompt, guidance_message, DEFAULT_MODEL` |
| 528 | `                )` |
| 529 | `` |
| 530 | `            sandbox = state.get("sandbox", {})` |
| 531 | `            sandbox_update = {` |
| 532 | `                **sandbox,` |
| 533 | `                "is_active": True,` |
| 534 | `                "last_activity_ts": time.time(),` |
| 535 | `            }` |
| 536 | `            if should_provide_exercise and exercise:` |
| 537 | `                sandbox_update.update({` |
| 538 | `                    "initial_code": exercise.get("starter_code", ""),` |
| 539 | `                    "exercise_description": exercise.get("description", ""),` |
| 540 | `                    "exercise_difficulty": exercise.get("difficulty", "medium"),` |
| 541 | `                    "exercise_hints": exercise.get("hints", []),` |
| 542 | `                })` |
| 543 | `                if "hints_provided" not in sandbox_update:` |
| 544 | `                    sandbox_update["hints_provided"] = []` |
| 545 | `` |
| 546 | `            return {` |
| 547 | `                "last_node": "sandbox_guidance",` |
| 548 | `                "next_message": guidance_message,` |
| 549 | `                "sandbox": sandbox_update,` |
| 550 | `            }` |
| 551 | `        except Exception as e:` |
| 552 | `            logger.error(` |
| 553 | `                f"Error generating sandbox guidance: {e}", exc_info=True)` |
| 554 | `            if self.interview_logger:` |
| 555 | `                self.interview_logger.log_error("sandbox_guidance", e)` |
| 556 | `            fallback = "Great! I'd love to see your code. Please use the code sandbox on the right side of your screen. Write your code there and submit it when you're ready, and I'll review it for you."` |
| 557 | `            return {` |
| 558 | `                "last_node": "sandbox_guidance",` |
| 559 | `                "next_message": fallback,` |
| 560 | `            }` |
| 561 | `` |
| 562 | `    async def _should_provide_exercise(self, state: InterviewState) -&gt; bool:` |
| 563 | `        """Determine if agent should provide a coding exercise."""` |
| 564 | `        active_request = state.get("active_user_request")` |
| 565 | `        if active_request and active_request.get("type") == "write_code":` |
| 566 | `            return True` |
| 567 | `` |
| 568 | `        job_desc = state.get("job_description", "").lower(` |
| 569 | `        ) if state.get("job_description") else ""` |
| 570 | `        coding_keywords = ["python", "javascript", "code",` |
| 571 | `                           "programming", "developer", "engineer", "software"]` |
| 572 | `        if job_desc and any(keyword in job_desc for keyword in coding_keywords):` |
| 573 | `            return True` |
| 574 | `` |
| 575 | `        conversation = build_conversation_context(` |
| 576 | `            state, self.interview_logger)` |
| 577 | `        if "technical" in conversation.lower() or "coding" in conversation.lower():` |
| 578 | `            return True` |
| 579 | `` |
| 580 | `        return False` |
| 581 | `` |
| 582 | `    async def _generate_coding_exercise(self, state: InterviewState) -&gt; dict:` |
| 583 | `        """Generate a coding exercise based on job description and resume."""` |
| 584 | `        job_context = build_job_context(state)` |
| 585 | `        resume_context = build_resume_context(state)` |
| 586 | `        conversation_context = build_conversation_context(` |
| 587 | `            state, self.interview_logger)` |
| 588 | `` |
| 589 | `        prompt = f"""Generate a coding exercise for an interview candidate.` |
| 590 | `` |
| 591 | `        {job_context}` |
| 592 | `` |
| 593 | `        Resume Context:` |
| 594 | `        {resume_context}` |
| 595 | `` |
| 596 | `        Recent Conversation:` |
| 597 | `        {conversation_context}` |
| 598 | `` |
| 599 | `        Create a coding exercise that:` |
| 600 | `        1. Is relevant to the job requirements` |
| 601 | `        2. Matches the candidate's experience level` |
| 602 | `        3. Can be completed in 15-30 minutes` |
| 603 | `        4. Tests practical programming skills` |
| 604 | `` |
| 605 | `        Return a JSON object with:` |
| 606 | `        - "description": Clear problem description (2-3 sentences)` |
| 607 | `        - "starter_code": Python code with function signatures and docstrings, comments explaining the problem` |
| 608 | `        - "language": "python" or "javascript"` |
| 609 | `        - "difficulty": "easy", "medium", or "hard"` |
| 610 | `        - "hints": List of 2-3 hints if candidate gets stuck` |
| 611 | `` |
| 612 | `        Example starter_code format:` |
| 613 | `        ```python` |
| 614 | `    def solve_problem(input_data):` |
| 615 | `        \"\"\"` |
| 616 | `        Problem: [description]` |
| 617 | `` |
| 618 | `        Args:` |
| 619 | `        input_data: [description]` |
| 620 | `` |
| 621 | `        Returns:` |
| 622 | `        [description]` |
| 623 | `        \"\"\"` |
| 624 | `        # TODO: Implement your solution here` |
| 625 | `        pass` |
| 626 | `        ```` |
| 627 | `` |
| 628 | `        Return ONLY valid JSON, no markdown formatting."""` |
| 629 | `` |
| 630 | `        try:` |
| 631 | `            exercise_json = await self.llm_helper.call_llm_json(` |
| 632 | `                system_prompt=COMMON_SYSTEM_PROMPT +` |
| 633 | `                " You are creating coding interview exercises. Generate practical, relevant problems.",` |
| 634 | `                user_prompt=prompt,` |
| 635 | `                temperature=TEMPERATURE_CREATIVE,` |
| 636 | `            )` |
| 637 | `            exercise = json.loads(exercise_json)` |
| 638 | `            return exercise` |
| 639 | `        except Exception as e:` |
| 640 | `            logger.error(f"Error generating exercise: {e}", exc_info=True)` |
| 641 | `            return {` |
| 642 | `                "description": "Implement a function that finds the maximum value in a list.",` |
| 643 | `                "starter_code": """def find_max(numbers):` |
| 644 | `        \"\"\"` |
| 645 | `        Find the maximum value in a list of numbers.` |
| 646 | `` |
| 647 | `        Args:` |
| 648 | `        numbers: List of integers` |
| 649 | `` |
| 650 | `        Returns:` |
| 651 | `        Maximum integer in the list` |
| 652 | `        \"\"\"` |
| 653 | `        # TODO: Implement your solution here` |
| 654 | `        pass""",` |
| 655 | `                "language": "python",` |
| 656 | `                "difficulty": "easy",` |
| 657 | `                "hints": ["Think about iterating through the list", "Keep track of the maximum value seen so far"]` |
| 658 | `            }` |
| 659 | `` |
| 660 | `    async def check_sandbox_code_changes(self, state: InterviewState) -&gt; dict:` |
| 661 | `        """Poll sandbox for code changes and provide real-time guidance if needed.` |
| 662 | `` |
| 663 | `        Returns state updates (no mutations). Used by polling endpoint.` |
| 664 | `        """` |
| 665 | `        updates: dict = {}` |
| 666 | `` |
| 667 | `        if not state.get("sandbox", {}).get("is_active"):` |
| 668 | `            return updates` |
| 669 | `` |
| 670 | `        sandbox = state.get("sandbox", {})` |
| 671 | `        last_poll = sandbox.get("last_poll_time", 0.0)` |
| 672 | `        current_time = time.time()` |
| 673 | `` |
| 674 | `        if current_time - last_poll &lt; SANDBOX_POLL_INTERVAL_SECONDS:` |
| 675 | `            return updates` |
| 676 | `` |
| 677 | `        current_code = state.get("current_code", "")` |
| 678 | `        last_snapshot = sandbox.get("last_code_snapshot", "")` |
| 679 | `        initial_code = sandbox.get("initial_code", "")` |
| 680 | `        last_activity_ts = sandbox.get("last_activity_ts", 0.0)` |
| 681 | `` |
| 682 | `        # Simplified: Check if stuck based on time since last activity` |
| 683 | `        time_since_activity = current_time - \` |
| 684 | `            last_activity_ts if last_activity_ts &gt; 0 else 0` |
| 685 | `        is_stuck = time_since_activity &gt; SANDBOX_STUCK_THRESHOLD_SECONDS and current_code != initial_code` |
| 686 | `` |
| 687 | `        sandbox_updates = {` |
| 688 | `            **sandbox,` |
| 689 | `            "last_poll_time": current_time,` |
| 690 | `        }` |
| 691 | `` |
| 692 | `        # Track code changes` |
| 693 | `        if current_code and current_code != last_snapshot:` |
| 694 | `            if current_code != initial_code:` |
| 695 | `                sandbox_updates["last_code_snapshot"] = current_code` |
| 696 | `                sandbox_updates["last_activity_ts"] = current_time` |
| 697 | `` |
| 698 | `        # Provide hints if stuck` |
| 699 | `        if is_stuck:` |
| 700 | `            exercise_hints = sandbox.get("exercise_hints", [])` |
| 701 | `            hints_provided = list(sandbox.get("hints_provided", []))` |
| 702 | `` |
| 703 | `            if exercise_hints and len(hints_provided) &lt; len(exercise_hints):` |
| 704 | `                next_hint_index = len(hints_provided)` |
| 705 | `                next_hint = exercise_hints[next_hint_index]` |
| 706 | `                hint_message = f"You seem to be stuck. Here's a hint to help you: {next_hint}"` |
| 707 | `` |
| 708 | `                updates["next_message"] = hint_message` |
| 709 | `                hints_provided.append(next_hint)` |
| 710 | `                sandbox_updates["hints_provided"] = hints_provided` |
| 711 | `` |
| 712 | `                signals = list(sandbox.get("signals", []))` |
| 713 | `                if "needs_help" not in signals:` |
| 714 | `                    signals.append("needs_help")` |
| 715 | `                    sandbox_updates["signals"] = signals` |
| 716 | `` |
| 717 | `        if sandbox_updates != sandbox:` |
| 718 | `            updates["sandbox"] = sandbox_updates` |
| 719 | `` |
| 720 | `        return updates` |
| 721 | `` |
| 722 | `    async def code_review_node(self, state: InterviewState) -&gt; InterviewState:` |
| 723 | `        """Execute code, analyze it, and generate feedback.` |
| 724 | `` |
| 725 | `        Returns partial state update. conversation_history is written by finalize_turn_node.` |
| 726 | `        """` |
| 727 | `        if self.interview_logger:` |
| 728 | `            self.interview_logger.log_state("code_review_start", state)` |
| 729 | `` |
| 730 | `        code = state.get("current_code")` |
| 731 | `        if not code:` |
| 732 | `            return {` |
| 733 | `                "last_node": "code_review",` |
| 734 | `                "next_message": "I don't see any code to review. Please submit your code.",` |
| 735 | `            }` |
| 736 | `` |
| 737 | `        sandbox = state.get("sandbox", {})` |
| 738 | `        exercise_description = sandbox.get("exercise_description", "")` |
| 739 | `        initial_code = sandbox.get("initial_code", "")` |
| 740 | `` |
| 741 | `        exercise_mismatch_note = ""` |
| 742 | `        if exercise_description and initial_code:` |
| 743 | `            try:` |
| 744 | `                check_prompt = f"""You are reviewing code submitted by a candidate. ` |
| 745 | `` |
| 746 | `        EXERCISE PROVIDED:` |
| 747 | `        {exercise_description}` |
| 748 | `` |
| 749 | `        STARTER CODE PROVIDED:` |
| 750 | `        ```python` |
| 751 | `        {initial_code[:500]}` |
| 752 | `        ```` |
| 753 | `` |
| 754 | `        CODE SUBMITTED BY CANDIDATE:` |
| 755 | `        ```python` |
| 756 | `        {code[:1000]}` |
| 757 | `        ```` |
| 758 | `` |
| 759 | `        Determine if the submitted code is an attempt to solve the exercise provided, or if it's completely different code.` |
| 760 | `` |
| 761 | `        IMPORTANT: The candidate must solve the EXACT exercise provided. If the exercise asks for "task management API" but code implements "book management API", that's a MISMATCH. Only consider it a match if the code addresses the specific domain and requirements of the exercise.` |
| 762 | `` |
| 763 | `        Return a JSON object with:` |
| 764 | `        - "matches_exercise": true/false` |
| 765 | `        - "reason": Brief explanation (1 sentence)` |
| 766 | `` |
| 767 | `        If the code doesn't match, the candidate may have submitted unrelated code instead of working on the exercise."""` |
| 768 | `` |
| 769 | `                check_result_json = await self.llm_helper.call_llm_json(` |
| 770 | `                    system_prompt=COMMON_SYSTEM_PROMPT +` |
| 771 | `                    " You are a code reviewer. Analyze if submitted code matches the exercise.",` |
| 772 | `                    user_prompt=check_prompt,` |
| 773 | `                    temperature=TEMPERATURE_ANALYTICAL,` |
| 774 | `                )` |
| 775 | `                check_result = json.loads(check_result_json)` |
| 776 | `` |
| 777 | `                if not check_result.get("matches_exercise", True):` |
| 778 | `                    reason = check_result.get(` |
| 779 | `                        "reason", "The code doesn't appear to match the exercise.")` |
| 780 | `                    exercise_mismatch_note = f"\n\nNote: I notice you submitted code that doesn't match the exercise I provided ({exercise_description[:100]}...). I'll review what you submitted, but I'd also like to see your solution to the original exercise when you're ready."` |
| 781 | `            except Exception:` |
| 782 | `                pass` |
| 783 | `` |
| 784 | `        sandbox = state.get("sandbox", {})` |
| 785 | `        sandbox_update = {` |
| 786 | `            **sandbox,` |
| 787 | `            "is_active": True,` |
| 788 | `            "last_activity_ts": datetime.utcnow().timestamp(),` |
| 789 | `            "signals": list(set(sandbox.get("signals", []) + ["code_submitted"])),` |
| 790 | `        }` |
| 791 | `` |
| 792 | `        language_str = state.get("current_language", "python").lower()` |
| 793 | `        try:` |
| 794 | `            sandbox_language = SandboxLanguage(language_str)` |
| 795 | `        except ValueError:` |
| 796 | `            sandbox_language = SandboxLanguage.PYTHON` |
| 797 | `` |
| 798 | `        try:` |
| 799 | `            execution_result = await self.sandbox_service.execute_code(` |
| 800 | `                code=code,` |
| 801 | `                language=sandbox_language,` |
| 802 | `            )` |
| 803 | `` |
| 804 | `            exec_result_dict = execution_result.to_dict()` |
| 805 | `            # Will be included in return statement below` |
| 806 | `` |
| 807 | `            conversation_summary = build_conversation_context(` |
| 808 | `                state, self.interview_logger)` |
| 809 | `            job_context = build_job_context(state)` |
| 810 | `            code_quality = await self.code_analyzer.analyze_code(` |
| 811 | `                code=code,` |
| 812 | `                language=language_str,` |
| 813 | `                execution_result=exec_result_dict,` |
| 814 | `                context={` |
| 815 | `                    "question": state.get("current_question", ""),` |
| 816 | `                    "conversation_summary": conversation_summary,` |
| 817 | `                    "job_description": job_context,` |
| 818 | `                },` |
| 819 | `            )` |
| 820 | `` |
| 821 | `            code_quality_dict = {` |
| 822 | `                "quality_score": code_quality.quality_score,` |
| 823 | `                "correctness_score": code_quality.correctness_score,` |
| 824 | `                "efficiency_score": code_quality.efficiency_score,` |
| 825 | `                "readability_score": code_quality.readability_score,` |
| 826 | `                "best_practices_score": code_quality.best_practices_score,` |
| 827 | `                "strengths": code_quality.strengths,` |
| 828 | `                "weaknesses": code_quality.weaknesses,` |
| 829 | `                "feedback": code_quality.feedback,` |
| 830 | `                "suggestions": code_quality.suggestions,` |
| 831 | `            }` |
| 832 | `` |
| 833 | `            feedback_message = await self.code_analyzer.generate_code_feedback_message(` |
| 834 | `                code_quality=code_quality,` |
| 835 | `                execution_result=exec_result_dict,` |
| 836 | `            )` |
| 837 | `` |
| 838 | `            followup_question = await self.code_analyzer.generate_adaptive_question(` |
| 839 | `                code_quality=code_quality,` |
| 840 | `                execution_result=exec_result_dict,` |
| 841 | `                conversation_context=conversation_summary,` |
| 842 | `            )` |
| 843 | `` |
| 844 | `            combined_message = f"{feedback_message}{exercise_mismatch_note}\n\n{followup_question}"` |
| 845 | `` |
| 846 | `            submission = {` |
| 847 | `                "code": code,` |
| 848 | `                "language": language_str,` |
| 849 | `                "execution_result": exec_result_dict,` |
| 850 | `                "code_quality": code_quality_dict,` |
| 851 | `                "timestamp": datetime.utcnow().isoformat(),` |
| 852 | `            }` |
| 853 | `` |
| 854 | `            sandbox_update = {` |
| 855 | `                **sandbox,` |
| 856 | `                "is_active": True,` |
| 857 | `                "last_activity_ts": datetime.utcnow().timestamp(),` |
| 858 | `                "submissions": sandbox.get("submissions", []) + [submission],` |
| 859 | `                "signals": list(set(sandbox.get("signals", []) + ["code_submitted"])),` |
| 860 | `            }` |
| 861 | `` |
| 862 | `            try:` |
| 863 | `                metrics = get_code_metrics()` |
| 864 | `                metrics.record_execution(` |
| 865 | `                    user_id=state["user_id"],` |
| 866 | `                    interview_id=state["interview_id"],` |
| 867 | `                    code=code,` |
| 868 | `                    language=language_str,` |
| 869 | `                    execution_result=exec_result_dict,` |
| 870 | `                    code_quality=code_quality_dict,` |
| 871 | `                )` |
| 872 | `            except Exception:` |
| 873 | `                pass` |
| 874 | `` |
| 875 | `            existing_submissions = state.get("code_submissions", [])` |
| 876 | `            code_already_submitted = any(` |
| 877 | `                sub.get("code") == submission.get("code")` |
| 878 | `                for sub in existing_submissions` |
| 879 | `            )` |
| 880 | `` |
| 881 | `            updates = {` |
| 882 | `                "last_node": "code_review",` |
| 883 | `                "next_message": combined_message,` |
| 884 | `                "current_question": followup_question,` |
| 885 | `                "code_execution_result": exec_result_dict,` |
| 886 | `                "code_quality": code_quality_dict,` |
| 887 | `                "sandbox": sandbox_update,` |
| 888 | `            }` |
| 889 | `            if not code_already_submitted:` |
| 890 | `                updates["code_submissions"] = [submission]` |
| 891 | `` |
| 892 | `            return updates` |
| 893 | `` |
| 894 | `        except Exception as e:` |
| 895 | `            logger.error(f"Error in code review: {e}", exc_info=True)` |
| 896 | `            sandbox = state.get("sandbox", {})` |
| 897 | `            sandbox_update = {` |
| 898 | `                **sandbox,` |
| 899 | `                "signals": list(set(sandbox.get("signals", []) + ["execution_error"])),` |
| 900 | `            }` |
| 901 | `            return {` |
| 902 | `                "last_node": "code_review",` |
| 903 | `                "next_message": "I encountered an issue reviewing your code. Please try submitting it again.",` |
| 904 | `                "code_execution_result": {"error": str(e)},` |
| 905 | `                "sandbox": sandbox_update,` |
| 906 | `            }` |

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
