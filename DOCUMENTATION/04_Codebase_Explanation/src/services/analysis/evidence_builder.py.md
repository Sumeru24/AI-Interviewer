# File: `src/services/analysis/evidence_builder.py`

## 1. File Path

- Repository path: `src/services/analysis/evidence_builder.py`
- Source file line count: 759

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 12 | `from __future__ import annotations` |
| 14 | `import re` |
| 15 | `from collections import Counter` |
| 16 | `from datetime import datetime` |
| 17 | `from typing import Any, Literal` |
| 19 | `from pydantic import BaseModel, Field` |
| 21 | `from src.models.interview import Interview` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 60 | Function | `_normalise` |
| 64 | Function | `_words` |
| 68 | Function | `_word_count` |
| 72 | Function | `_is_substantive_answer` |
| 91 | Function | `_extract_last_question` |
| 143 | Function | `_message_metadata` |
| 148 | Function | `_latest_checkpoint_snapshot` |
| 160 | Function | `_all_checkpoint_snapshots` |
| 180 | Class | `EvidenceTurn` |
| 203 | Function | `answered` |
| 207 | Function | `substantive` |
| 211 | Class | `CodeEvidence` |
| 225 | Class | `TranscriptMetrics` |
| 252 | Class | `DataAvailabilityFlags` |
| 262 | Class | `InterviewEvidenceLedger` |
| 281 | Function | `substantive_turns` |
| 289 | Function | `_resume_digest` |
| 303 | Function | `_code_from_snapshot` |
| 324 | Function | `extract_code_submissions` |
| 394 | Function | `_question_type_hint` |
| 405 | Function | `_match_checkpoint_record` |
| 427 | Function | `_build_turns` |
| 439 | Function | `finalize_pending` |
| 549 | Function | `_compute_metrics` |
| 573 | Function | `median` |
| 644 | Function | `_duration_minutes` |
| 655 | Function | `_candidate_name` |
| 666 | Function | `build_evidence_ledger` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Build a verifiable evidence ledger for the Interview Intelligence Report.` |
| 2 | `` |
| 3 | `The ledger is the single source of truth for report generation. It only` |
| 4 | `contains data that is actually stored on the interview: conversation history,` |
| 5 | `checkpointed question records, sandbox submissions, and interview metadata.` |
| 6 | `` |
| 7 | `Nothing in this module calls an LLM or invents content. Legacy interviews are` |
| 8 | `reconstructed deterministically from transcript and checkpoint snapshots and` |
| 9 | `are explicitly marked as reconstructed.` |
| 10 | `"""` |
| 11 | `` |
| 12 | `from __future__ import annotations` |
| 13 | `` |
| 14 | `import re` |
| 15 | `from collections import Counter` |
| 16 | `from datetime import datetime` |
| 17 | `from typing import Any, Literal` |
| 18 | `` |
| 19 | `from pydantic import BaseModel, Field` |
| 20 | `` |
| 21 | `from src.models.interview import Interview` |
| 22 | `` |
| 23 | `# ---------------------------------------------------------------------------` |
| 24 | `# Transcript helpers` |
| 25 | `# ---------------------------------------------------------------------------` |
| 26 | `` |
| 27 | `_WORD_RE = re.compile(r"[A-Za-z0-9']+")` |
| 28 | `_SENTENCE_RE = re.compile(r"[.!?]+")` |
| 29 | `_QUESTION_RE = re.compile(r"[^.?!\n]*\?")` |
| 30 | `` |
| 31 | `_FILLER_PATTERNS: dict[str, str] = {` |
| 32 | `    "um": r"\bum\b",` |
| 33 | `    "uh": r"\buh\b",` |
| 34 | `    "erm": r"\berm\b",` |
| 35 | `    "like": r"\blike\b",` |
| 36 | `    "you know": r"\byou know\b",` |
| 37 | `    "sort of": r"\bsort of\b",` |
| 38 | `    "kind of": r"\bkind of\b",` |
| 39 | `    "basically": r"\bbasically\b",` |
| 40 | `    "actually": r"\bactually\b",` |
| 41 | `    "literally": r"\bliterally\b",` |
| 42 | `    "i mean": r"\bi mean\b",` |
| 43 | `}` |
| 44 | `` |
| 45 | `_STOPWORDS = {` |
| 46 | `    "a", "an", "and", "are", "as", "at", "be", "because", "but", "by", "can",` |
| 47 | `    "could", "do", "does", "for", "from", "had", "has", "have", "how", "i",` |
| 48 | `    "if", "in", "is", "it", "its", "just", "me", "more", "my", "of", "on",` |
| 49 | `    "or", "our", "so", "than", "that", "the", "their", "them", "then", "there",` |
| 50 | `    "these", "they", "this", "to", "was", "we", "were", "what", "when",` |
| 51 | `    "where", "which", "who", "will", "with", "would", "you", "your",` |
| 52 | `}` |
| 53 | `` |
| 54 | `_NON_ANSWER_PREFIXES = (` |
| 55 | `    "huh", "what", "pardon", "sorry", "hold on", "one moment", "give me a",` |
| 56 | `    "can you repeat", "could you repeat", "i didn't catch", "i did not catch",` |
| 57 | `)` |
| 58 | `` |
| 59 | `` |
| 60 | `def _normalise(text: str) -&gt; str:` |
| 61 | `    return re.sub(r"\s+", " ", (text or "").strip()).lower()` |
| 62 | `` |
| 63 | `` |
| 64 | `def _words(text: str) -&gt; list[str]:` |
| 65 | `    return _WORD_RE.findall((text or "").lower())` |
| 66 | `` |
| 67 | `` |
| 68 | `def _word_count(text: str) -&gt; int:` |
| 69 | `    return len(_words(text))` |
| 70 | `` |
| 71 | `` |
| 72 | `def _is_substantive_answer(turn: "EvidenceTurn") -&gt; bool:` |
| 73 | `    answer = (turn.candidate_answer or "").strip()` |
| 74 | `    if not answer:` |
| 75 | `        return False` |
| 76 | `    if turn.answer_status and turn.answer_status not in ("no_answer", "not_evaluated"):` |
| 77 | `        return True` |
| 78 | `    if turn.live_assessment:` |
| 79 | `        return True` |
| 80 | `    words = _words(answer)` |
| 81 | `    if len(words) &gt;= 3:` |
| 82 | `        return True` |
| 83 | `    # One-word answers such as "Polymorphism." can be meaningful when a` |
| 84 | `    # reference answer exists; keep them only if they are not filler/requests.` |
| 85 | `    normalised = _normalise(answer)` |
| 86 | `    return bool(turn.reference_answer) and not any(` |
| 87 | `        normalised.startswith(prefix) for prefix in _NON_ANSWER_PREFIXES` |
| 88 | `    )` |
| 89 | `` |
| 90 | `` |
| 91 | `def _extract_last_question(text: str) -&gt; str:` |
| 92 | `    """Extract the last question asked in an interviewer turn.` |
| 93 | `` |
| 94 | `    This is intentionally conservative: it only returns text that actually` |
| 95 | `    appears in the stored assistant message. It never composes a question.` |
| 96 | `    Multi-sentence questions and a single directly preceding setup sentence` |
| 97 | `    (for example "Suppose you need to ...") are kept so the reconstructed` |
| 98 | `    question remains understandable.` |
| 99 | `    """` |
| 100 | `    cleaned = (text or "").strip()` |
| 101 | `    if not cleaned:` |
| 102 | `        return ""` |
| 103 | `    sentences = [` |
| 104 | `        sentence.strip()` |
| 105 | `        for sentence in re.split(r"(?&lt;=[.!?])\s+", cleaned)` |
| 106 | `        if sentence.strip()` |
| 107 | `    ]` |
| 108 | `    question_indexes = [` |
| 109 | `        index for index, sentence in enumerate(sentences)` |
| 110 | `        if "?" in sentence and len(_words(sentence)) &gt;= 3` |
| 111 | `    ]` |
| 112 | `    if question_indexes:` |
| 113 | `        start = question_indexes[-1]` |
| 114 | `        # Include directly preceding question sentences, such as a two-part` |
| 115 | `        # question split across sentences.` |
| 116 | `        while (` |
| 117 | `            start &gt; 0` |
| 118 | `            and "?" in sentences[start - 1]` |
| 119 | `            and len(_words(sentences[start - 1])) &gt;= 3` |
| 120 | `        ):` |
| 121 | `            start -= 1` |
| 122 | `        # Include one setup sentence when it clearly introduces the question.` |
| 123 | `        if start &gt; 0:` |
| 124 | `            previous = sentences[start - 1].strip()` |
| 125 | `            previous_lower = previous.lower()` |
| 126 | `            if previous_lower.startswith(("hey ", "suppose ", "imagine ", "given ")) or (` |
| 127 | `                "suppose" in previous_lower or "imagine" in previous_lower` |
| 128 | `            ):` |
| 129 | `                start -= 1` |
| 130 | `        return " ".join(sentences[start:])` |
| 131 | `` |
| 132 | `    # The interviewer greeting asks the candidate to introduce themselves` |
| 133 | `    # without always ending in a question mark.` |
| 134 | `    lowered = cleaned.lower()` |
| 135 | `    if "tell me a little about yourself" in lowered or "tell me about yourself" in lowered:` |
| 136 | `        for sentence in _SENTENCE_RE.split(cleaned):` |
| 137 | `            sentence = sentence.strip()` |
| 138 | `            if "tell me" in sentence.lower() and "yourself" in sentence.lower():` |
| 139 | `                return sentence` |
| 140 | `    return ""` |
| 141 | `` |
| 142 | `` |
| 143 | `def _message_metadata(message: dict[str, Any]) -&gt; dict[str, Any]:` |
| 144 | `    metadata = message.get("metadata")` |
| 145 | `    return metadata if isinstance(metadata, dict) else {}` |
| 146 | `` |
| 147 | `` |
| 148 | `def _latest_checkpoint_snapshot(history: list[dict[str, Any]]) -&gt; dict[str, Any]:` |
| 149 | `    for message in reversed(history):` |
| 150 | `        if (` |
| 151 | `            message.get("role") == "system"` |
| 152 | `            and str(message.get("content", "")).startswith("CHECKPOINT:")` |
| 153 | `        ):` |
| 154 | `            snapshot = _message_metadata(message).get("state_snapshot")` |
| 155 | `            if isinstance(snapshot, dict):` |
| 156 | `                return snapshot` |
| 157 | `    return {}` |
| 158 | `` |
| 159 | `` |
| 160 | `def _all_checkpoint_snapshots(history: list[dict[str, Any]]) -&gt; list[dict[str, Any]]:` |
| 161 | `    snapshots: list[dict[str, Any]] = []` |
| 162 | `    for message in history:` |
| 163 | `        if (` |
| 164 | `            message.get("role") == "system"` |
| 165 | `            and str(message.get("content", "")).startswith("CHECKPOINT:")` |
| 166 | `        ):` |
| 167 | `            snapshot = _message_metadata(message).get("state_snapshot")` |
| 168 | `            if isinstance(snapshot, dict):` |
| 169 | `                snapshots.append(snapshot)` |
| 170 | `    return snapshots` |
| 171 | `` |
| 172 | `` |
| 173 | `# ---------------------------------------------------------------------------` |
| 174 | `# Ledger models` |
| 175 | `# ---------------------------------------------------------------------------` |
| 176 | `` |
| 177 | `QuestionOrigin = Literal["metadata", "checkpoint", "transcript", "synthesized"]` |
| 178 | `` |
| 179 | `` |
| 180 | `class EvidenceTurn(BaseModel):` |
| 181 | `    """A question paired with the candidate answer stored in the transcript."""` |
| 182 | `` |
| 183 | `    question_number: int = Field(ge=1)` |
| 184 | `    question_id: str \| None = None` |
| 185 | `    question: str` |
| 186 | `    question_type_hint: str \| None = None` |
| 187 | `    origin: QuestionOrigin = "transcript"` |
| 188 | `    source: str \| None = None` |
| 189 | `    aspect: str \| None = None` |
| 190 | `    reference_answer: str \| None = None` |
| 191 | `    asked_at_turn: int \| None = None` |
| 192 | `    candidate_answer: str = ""` |
| 193 | `    answer_status: str \| None = None` |
| 194 | `    quality_score: float \| None = None` |
| 195 | `    live_model_answer: str \| None = None` |
| 196 | `    live_explanation: str \| None = None` |
| 197 | `    live_feedback: str \| None = None` |
| 198 | `    live_assessment: dict[str, Any] \| None = None` |
| 199 | `    asked_at: str \| None = None` |
| 200 | `    answered_at: str \| None = None` |
| 201 | `` |
| 202 | `    @property` |
| 203 | `    def answered(self) -&gt; bool:` |
| 204 | `        return bool((self.candidate_answer or "").strip())` |
| 205 | `` |
| 206 | `    @property` |
| 207 | `    def substantive(self) -&gt; bool:` |
| 208 | `        return _is_substantive_answer(self)` |
| 209 | `` |
| 210 | `` |
| 211 | `class CodeEvidence(BaseModel):` |
| 212 | `    """One distinct code submission with execution and quality evidence."""` |
| 213 | `` |
| 214 | `    submission_index: int = Field(ge=1)` |
| 215 | `    language: str = "python"` |
| 216 | `    code: str` |
| 217 | `    execution_result: dict[str, Any] \| None = None` |
| 218 | `    code_quality: dict[str, Any] \| None = None` |
| 219 | `    timestamp: str \| None = None` |
| 220 | `    problem_statement: str \| None = None` |
| 221 | `    origin: str = "sandbox"` |
| 222 | `    attempt_count: int = 1` |
| 223 | `` |
| 224 | `` |
| 225 | `class TranscriptMetrics(BaseModel):` |
| 226 | `    """Deterministic metrics computed from the stored transcript only."""` |
| 227 | `` |
| 228 | `    question_count: int = 0` |
| 229 | `    answered_question_count: int = 0` |
| 230 | `    substantive_answer_count: int = 0` |
| 231 | `    answer_count: int = 0` |
| 232 | `    total_words: int = 0` |
| 233 | `    average_words: float = 0.0` |
| 234 | `    median_words: float = 0.0` |
| 235 | `    shortest_answer_words: int = 0` |
| 236 | `    longest_answer_words: int = 0` |
| 237 | `    answer_lengths: list[int] = Field(default_factory=list)` |
| 238 | `    short_answer_count: int = 0` |
| 239 | `    long_answer_count: int = 0` |
| 240 | `    sentence_count: int = 0` |
| 241 | `    average_sentence_words: float = 0.0` |
| 242 | `    filler_counts: dict[str, int] = Field(default_factory=dict)` |
| 243 | `    filler_total: int = 0` |
| 244 | `    filler_per_100_words: float = 0.0` |
| 245 | `    lexical_diversity: float = 0.0` |
| 246 | `    repeated_phrases: list[str] = Field(default_factory=list)` |
| 247 | `    duplicate_answers: list[str] = Field(default_factory=list)` |
| 248 | `    unmatched_candidate_messages: int = 0` |
| 249 | `    unavailable_reason: str \| None = None` |
| 250 | `` |
| 251 | `` |
| 252 | `class DataAvailabilityFlags(BaseModel):` |
| 253 | `    transcript_available: bool = False` |
| 254 | `    audio_available: bool = False` |
| 255 | `    code_available: bool = False` |
| 256 | `    resume_available: bool = False` |
| 257 | `    job_description_available: bool = False` |
| 258 | `    reference_answers_available: bool = False` |
| 259 | `    question_metadata_available: bool = False` |
| 260 | `` |
| 261 | `` |
| 262 | `class InterviewEvidenceLedger(BaseModel):` |
| 263 | `    interview_id: int` |
| 264 | `    title: str` |
| 265 | `    candidate_name: str = "Candidate"` |
| 266 | `    job_description: str \| None = None` |
| 267 | `    question_style: str = "mixed"` |
| 268 | `    started_at: str \| None = None` |
| 269 | `    completed_at: str \| None = None` |
| 270 | `    duration_minutes: float \| None = None` |
| 271 | `    topics_covered: list[str] = Field(default_factory=list)` |
| 272 | `    turns: list[EvidenceTurn] = Field(default_factory=list)` |
| 273 | `    code_submissions: list[CodeEvidence] = Field(default_factory=list)` |
| 274 | `    metrics: TranscriptMetrics = Field(default_factory=TranscriptMetrics)` |
| 275 | `    availability: DataAvailabilityFlags = Field(default_factory=DataAvailabilityFlags)` |
| 276 | `    notes: list[str] = Field(default_factory=list)` |
| 277 | `    transcript: list[dict[str, str]] = Field(default_factory=list)` |
| 278 | `    resume_digest: str = ""` |
| 279 | `` |
| 280 | `    @property` |
| 281 | `    def substantive_turns(self) -&gt; list[EvidenceTurn]:` |
| 282 | `        return [t for t in self.turns if t.substantive]` |
| 283 | `` |
| 284 | `` |
| 285 | `# ---------------------------------------------------------------------------` |
| 286 | `# Builders` |
| 287 | `# ---------------------------------------------------------------------------` |
| 288 | `` |
| 289 | `def _resume_digest(resume_context: Any, limit: int = 1600) -&gt; str:` |
| 290 | `    if not isinstance(resume_context, dict) or not resume_context:` |
| 291 | `        return ""` |
| 292 | `    parts: list[str] = []` |
| 293 | `    for key in ("profile", "summary", "experience", "education", "skills", "projects"):` |
| 294 | `        value = resume_context.get(key)` |
| 295 | `        if isinstance(value, str) and value.strip():` |
| 296 | `            parts.append(f"{key.title()}: {value.strip()}")` |
| 297 | `        elif isinstance(value, (list, dict)) and value:` |
| 298 | `            parts.append(f"{key.title()}: {str(value)[:600]}")` |
| 299 | `    digest = "\n".join(parts)` |
| 300 | `    return digest[:limit]` |
| 301 | `` |
| 302 | `` |
| 303 | `def _code_from_snapshot(snapshot: dict[str, Any]) -&gt; list[dict[str, Any]]:` |
| 304 | `    entries: list[dict[str, Any]] = []` |
| 305 | `    submissions = snapshot.get("code_submissions")` |
| 306 | `    if isinstance(submissions, list):` |
| 307 | `        for item in submissions:` |
| 308 | `            if isinstance(item, dict) and item.get("code"):` |
| 309 | `                entries.append({**item, "_origin": "checkpoint"})` |
| 310 | `    sandbox = snapshot.get("sandbox")` |
| 311 | `    if isinstance(sandbox, dict):` |
| 312 | `        nested = sandbox.get("submissions")` |
| 313 | `        if isinstance(nested, list):` |
| 314 | `            for item in nested:` |
| 315 | `                if isinstance(item, dict) and item.get("code"):` |
| 316 | `                    entries.append({**item, "_origin": "sandbox"})` |
| 317 | `        problem = sandbox.get("exercise_description")` |
| 318 | `        if problem:` |
| 319 | `            for entry in entries:` |
| 320 | `                entry.setdefault("problem_statement", problem)` |
| 321 | `    return entries` |
| 322 | `` |
| 323 | `` |
| 324 | `def extract_code_submissions(interview: Interview) -&gt; list[CodeEvidence]:` |
| 325 | `    """Extract distinct code submissions from every stored source.` |
| 326 | `` |
| 327 | `    Sources: resume_context._sandbox.submissions, checkpoint state snapshots,` |
| 328 | `    and legacy code_review message metadata. Duplicate submissions of the same` |
| 329 | `    code are merged instead of repeated.` |
| 330 | `    """` |
| 331 | `    raw: list[dict[str, Any]] = []` |
| 332 | `    resume_context = interview.resume_context` |
| 333 | `    if isinstance(resume_context, dict):` |
| 334 | `        sandbox = resume_context.get("_sandbox")` |
| 335 | `        if isinstance(sandbox, dict):` |
| 336 | `            for item in sandbox.get("submissions") or []:` |
| 337 | `                if isinstance(item, dict) and item.get("code"):` |
| 338 | `                    raw.append({` |
| 339 | `                        **item,` |
| 340 | `                        "_origin": "sandbox",` |
| 341 | `                        "problem_statement": sandbox.get("exercise_description"),` |
| 342 | `                    })` |
| 343 | `` |
| 344 | `    history = interview.conversation_history or []` |
| 345 | `    if isinstance(history, list):` |
| 346 | `        for snapshot in _all_checkpoint_snapshots(history):` |
| 347 | `            raw.extend(_code_from_snapshot(snapshot))` |
| 348 | `        for message in history:` |
| 349 | `            metadata = _message_metadata(message)` |
| 350 | `            if metadata.get("type") == "code_review" and metadata.get("code"):` |
| 351 | `                raw.append({` |
| 352 | `                    "code": metadata.get("code"),` |
| 353 | `                    "language": metadata.get("language", "python"),` |
| 354 | `                    "execution_result": metadata.get("execution_result"),` |
| 355 | `                    "code_quality": metadata.get("code_quality"),` |
| 356 | `                    "timestamp": message.get("timestamp"),` |
| 357 | `                    "_origin": "message_metadata",` |
| 358 | `                })` |
| 359 | `` |
| 360 | `    merged: dict[str, CodeEvidence] = {}` |
| 361 | `    for item in raw:` |
| 362 | `        code = str(item.get("code") or "").strip()` |
| 363 | `        if not code:` |
| 364 | `            continue` |
| 365 | `        key = re.sub(r"\s+", "", code)` |
| 366 | `        execution = item.get("execution_result")` |
| 367 | `        quality = item.get("code_quality")` |
| 368 | `        existing = merged.get(key)` |
| 369 | `        if existing:` |
| 370 | `            existing.attempt_count += 1` |
| 371 | `            if not existing.execution_result and isinstance(execution, dict):` |
| 372 | `                existing.execution_result = execution` |
| 373 | `            if not existing.code_quality and isinstance(quality, dict):` |
| 374 | `                existing.code_quality = quality` |
| 375 | `            if not existing.problem_statement and item.get("problem_statement"):` |
| 376 | `                existing.problem_statement = str(item["problem_statement"])` |
| 377 | `            continue` |
| 378 | `        merged[key] = CodeEvidence(` |
| 379 | `            submission_index=len(merged) + 1,` |
| 380 | `            language=str(item.get("language") or "python"),` |
| 381 | `            code=code,` |
| 382 | `            execution_result=execution if isinstance(execution, dict) else None,` |
| 383 | `            code_quality=quality if isinstance(quality, dict) else None,` |
| 384 | `            timestamp=item.get("timestamp"),` |
| 385 | `            problem_statement=(` |
| 386 | `                str(item.get("problem_statement"))` |
| 387 | `                if item.get("problem_statement") else None` |
| 388 | `            ),` |
| 389 | `            origin=str(item.get("_origin") or "sandbox"),` |
| 390 | `        )` |
| 391 | `    return list(merged.values())` |
| 392 | `` |
| 393 | `` |
| 394 | `def _question_type_hint(record: dict[str, Any], style: str) -&gt; str \| None:` |
| 395 | `    if record.get("reference_answer"):` |
| 396 | `        return "technical"` |
| 397 | `    source = str(record.get("source") or "")` |
| 398 | `    if source == "followup":` |
| 399 | `        return "followup"` |
| 400 | `    if style == "behavioral":` |
| 401 | `        return "behavioral"` |
| 402 | `    return None` |
| 403 | `` |
| 404 | `` |
| 405 | `def _match_checkpoint_record(` |
| 406 | `    question_text: str,` |
| 407 | `    records: list[dict[str, Any]],` |
| 408 | `    used_ids: set[str],` |
| 409 | `) -&gt; dict[str, Any] \| None:` |
| 410 | `    wanted = _normalise(question_text)` |
| 411 | `    if not wanted:` |
| 412 | `        return None` |
| 413 | `    for record in records:` |
| 414 | `        record_id = str(record.get("id") or "")` |
| 415 | `        if record_id and record_id in used_ids:` |
| 416 | `            continue` |
| 417 | `        text = _normalise(str(record.get("text") or ""))` |
| 418 | `        if not text:` |
| 419 | `            continue` |
| 420 | `        if text == wanted or (len(wanted) &gt; 24 and wanted in text) or (` |
| 421 | `            len(text) &gt; 24 and text in wanted` |
| 422 | `        ):` |
| 423 | `            return record` |
| 424 | `    return None` |
| 425 | `` |
| 426 | `` |
| 427 | `def _build_turns(` |
| 428 | `    history: list[dict[str, Any]],` |
| 429 | `    checkpoint_records: list[dict[str, Any]],` |
| 430 | `    style: str,` |
| 431 | `) -&gt; tuple[list[EvidenceTurn], int, bool]:` |
| 432 | `    """Pair interviewer questions with candidate answers in order."""` |
| 433 | `    turns: list[EvidenceTurn] = []` |
| 434 | `    pending: dict[str, Any] \| None = None` |
| 435 | `    unmatched_candidate_messages = 0` |
| 436 | `    used_checkpoint_ids: set[str] = set()` |
| 437 | `    had_metadata_question = False` |
| 438 | `` |
| 439 | `    def finalize_pending() -&gt; None:` |
| 440 | `        nonlocal pending` |
| 441 | `        if not pending:` |
| 442 | `            return` |
| 443 | `        record = pending.get("record") or {}` |
| 444 | `        match = _match_checkpoint_record(` |
| 445 | `            pending["question"], checkpoint_records, used_checkpoint_ids` |
| 446 | `        )` |
| 447 | `        if match:` |
| 448 | `            used_checkpoint_ids.add(str(match.get("id") or ""))` |
| 449 | `            record = {**match, **(record or {})}` |
| 450 | `        reference = (record.get("reference_answer") or "").strip() or None` |
| 451 | `        answer = pending.get("answer") or ""` |
| 452 | `        assessment = None` |
| 453 | `        user_metadata: dict[str, Any] = {}` |
| 454 | `        if pending.get("answer_message"):` |
| 455 | `            user_metadata = _message_metadata(pending["answer_message"])` |
| 456 | `            candidate_assessment = user_metadata.get("answer_assessment")` |
| 457 | `            if isinstance(candidate_assessment, dict):` |
| 458 | `                assessment = candidate_assessment` |
| 459 | `        question_id = (` |
| 460 | `            record.get("id")` |
| 461 | `            or pending.get("question_id")` |
| 462 | `            or user_metadata.get("question_id")` |
| 463 | `        )` |
| 464 | `        turns.append(EvidenceTurn(` |
| 465 | `            question_number=len(turns) + 1,` |
| 466 | `            question_id=str(question_id) if question_id else None,` |
| 467 | `            question=pending["question"],` |
| 468 | `            question_type_hint=_question_type_hint(record, style),` |
| 469 | `            origin=pending.get("origin", "transcript"),` |
| 470 | `            source=record.get("source") or pending.get("source"),` |
| 471 | `            aspect=record.get("aspect") or pending.get("aspect"),` |
| 472 | `            reference_answer=reference,` |
| 473 | `            asked_at_turn=record.get("asked_at_turn"),` |
| 474 | `            candidate_answer=answer,` |
| 475 | `            answer_status=(` |
| 476 | `                assessment.get("status") if assessment else` |
| 477 | `                ("no_answer" if not answer else None)` |
| 478 | `            ),` |
| 479 | `            quality_score=(` |
| 480 | `                float(assessment["quality_score"])` |
| 481 | `                if assessment and assessment.get("quality_score") is not None` |
| 482 | `                else None` |
| 483 | `            ),` |
| 484 | `            live_model_answer=(assessment or {}).get("model_answer"),` |
| 485 | `            live_explanation=(assessment or {}).get("explanation"),` |
| 486 | `            live_feedback=user_metadata.get("answer_feedback"),` |
| 487 | `            live_assessment=assessment,` |
| 488 | `            asked_at=pending.get("asked_at"),` |
| 489 | `            answered_at=pending.get("answered_at"),` |
| 490 | `        ))` |
| 491 | `        pending = None` |
| 492 | `` |
| 493 | `    for message in history:` |
| 494 | `        role = message.get("role")` |
| 495 | `        content = str(message.get("content") or "").strip()` |
| 496 | `        if not content:` |
| 497 | `            continue` |
| 498 | `        metadata = _message_metadata(message)` |
| 499 | `` |
| 500 | `        if role == "assistant":` |
| 501 | `            question_record = metadata.get("question_record")` |
| 502 | `            if not isinstance(question_record, dict):` |
| 503 | `                question_record = None` |
| 504 | `            question = ""` |
| 505 | `            origin: QuestionOrigin = "transcript"` |
| 506 | `            if question_record and question_record.get("text"):` |
| 507 | `                question = str(question_record["text"]).strip()` |
| 508 | `                origin = "metadata"` |
| 509 | `                had_metadata_question = True` |
| 510 | `            elif metadata.get("question"):` |
| 511 | `                question = str(metadata["question"]).strip()` |
| 512 | `                origin = "metadata"` |
| 513 | `                had_metadata_question = True` |
| 514 | `            else:` |
| 515 | `                question = _extract_last_question(content)` |
| 516 | `            if not question:` |
| 517 | `                continue` |
| 518 | `            normalised = _normalise(question)` |
| 519 | `            if pending and _normalise(pending["question"]) == normalised:` |
| 520 | `                # Duplicate assistant question before any answer: keep one.` |
| 521 | `                continue` |
| 522 | `            finalize_pending()` |
| 523 | `            pending = {` |
| 524 | `                "question": question,` |
| 525 | `                "record": question_record or {},` |
| 526 | `                "origin": origin,` |
| 527 | `                "source": metadata.get("source"),` |
| 528 | `                "aspect": metadata.get("aspect"),` |
| 529 | `                "asked_at": message.get("timestamp"),` |
| 530 | `                "question_id": metadata.get("question_id"),` |
| 531 | `            }` |
| 532 | `        elif role == "user":` |
| 533 | `            if pending:` |
| 534 | `                pending["answer"] = content` |
| 535 | `                pending["answer_message"] = message` |
| 536 | `                pending["answered_at"] = message.get("timestamp")` |
| 537 | `                finalize_pending()` |
| 538 | `            else:` |
| 539 | `                unmatched_candidate_messages += 1` |
| 540 | `` |
| 541 | `    finalize_pending()` |
| 542 | `` |
| 543 | `    # Add checkpoint questions that never appeared verbatim in the transcript` |
| 544 | `    # (for example if an assistant message was lost) only when an answer can be` |
| 545 | `    # paired from the transcript; otherwise leave them out rather than invent.` |
| 546 | `    return turns, unmatched_candidate_messages, had_metadata_question` |
| 547 | `` |
| 548 | `` |
| 549 | `def _compute_metrics(` |
| 550 | `    turns: list[EvidenceTurn],` |
| 551 | `    unmatched_candidate_messages: int,` |
| 552 | `) -&gt; TranscriptMetrics:` |
| 553 | `    answers = [t.candidate_answer for t in turns if t.answered]` |
| 554 | `    lengths = [_word_count(a) for a in answers]` |
| 555 | `    all_words = [word for answer in answers for word in _words(answer)]` |
| 556 | `    sentences = [` |
| 557 | `        part.strip()` |
| 558 | `        for answer in answers` |
| 559 | `        for part in _SENTENCE_RE.split(answer)` |
| 560 | `        if part.strip()` |
| 561 | `    ]` |
| 562 | `` |
| 563 | `    filler_counts: dict[str, int] = {}` |
| 564 | `    for label, pattern in _FILLER_PATTERNS.items():` |
| 565 | `        count = sum(` |
| 566 | `            len(re.findall(pattern, answer.lower())) for answer in answers` |
| 567 | `        )` |
| 568 | `        if count:` |
| 569 | `            filler_counts[label] = count` |
| 570 | `    filler_total = sum(filler_counts.values())` |
| 571 | `    total_words = len(all_words)` |
| 572 | `` |
| 573 | `    def median(values: list[int]) -&gt; float:` |
| 574 | `        if not values:` |
| 575 | `            return 0.0` |
| 576 | `        ordered = sorted(values)` |
| 577 | `        middle = len(ordered) // 2` |
| 578 | `        if len(ordered) % 2:` |
| 579 | `            return float(ordered[middle])` |
| 580 | `        return (ordered[middle - 1] + ordered[middle]) / 2` |
| 581 | `` |
| 582 | `    # Repeated content phrases (4-word shingles appearing in 2+ answers).` |
| 583 | `    shingles: Counter[str] = Counter()` |
| 584 | `    for answer in answers:` |
| 585 | `        words = [w for w in _words(answer)]` |
| 586 | `        seen: set[str] = set()` |
| 587 | `        for i in range(len(words) - 3):` |
| 588 | `            shingle_words = words[i:i + 4]` |
| 589 | `            content = [w for w in shingle_words if w not in _STOPWORDS]` |
| 590 | `            if len(content) &lt; 2:` |
| 591 | `                continue` |
| 592 | `            phrase = " ".join(shingle_words)` |
| 593 | `            if phrase not in seen:` |
| 594 | `                shingles[phrase] += 1` |
| 595 | `                seen.add(phrase)` |
| 596 | `    repeated_phrases = [` |
| 597 | `        f'"{phrase}" ({count} answers)'` |
| 598 | `        for phrase, count in shingles.most_common(5)` |
| 599 | `        if count &gt;= 2` |
| 600 | `    ]` |
| 601 | `` |
| 602 | `    duplicate_answers = [` |
| 603 | `        f'"{answer[:120]}" ({count} occurrences)'` |
| 604 | `        for answer, count in Counter(` |
| 605 | `            _normalise(a) for a in answers if len(_words(a)) &gt;= 3` |
| 606 | `        ).items()` |
| 607 | `        if count &gt;= 2` |
| 608 | `    ][:3]` |
| 609 | `` |
| 610 | `    lexical_diversity = (` |
| 611 | `        len({w for w in all_words if w not in _STOPWORDS})` |
| 612 | `        / max(1, len([w for w in all_words if w not in _STOPWORDS]))` |
| 613 | `    )` |
| 614 | `` |
| 615 | `    return TranscriptMetrics(` |
| 616 | `        question_count=len(turns),` |
| 617 | `        answered_question_count=sum(1 for t in turns if t.answered),` |
| 618 | `        substantive_answer_count=sum(1 for t in turns if t.substantive),` |
| 619 | `        answer_count=len(answers),` |
| 620 | `        total_words=total_words,` |
| 621 | `        average_words=round(total_words / len(answers), 1) if answers else 0.0,` |
| 622 | `        median_words=median(lengths),` |
| 623 | `        shortest_answer_words=min(lengths) if lengths else 0,` |
| 624 | `        longest_answer_words=max(lengths) if lengths else 0,` |
| 625 | `        answer_lengths=lengths,` |
| 626 | `        short_answer_count=sum(1 for n in lengths if n &lt; 20),` |
| 627 | `        long_answer_count=sum(1 for n in lengths if n &gt; 300),` |
| 628 | `        sentence_count=len(sentences),` |
| 629 | `        average_sentence_words=(` |
| 630 | `            round(len(all_words) / len(sentences), 1) if sentences else 0.0` |
| 631 | `        ),` |
| 632 | `        filler_counts=filler_counts,` |
| 633 | `        filler_total=filler_total,` |
| 634 | `        filler_per_100_words=(` |
| 635 | `            round(filler_total / total_words * 100, 1) if total_words else 0.0` |
| 636 | `        ),` |
| 637 | `        lexical_diversity=round(lexical_diversity, 2),` |
| 638 | `        repeated_phrases=repeated_phrases,` |
| 639 | `        duplicate_answers=duplicate_answers,` |
| 640 | `        unmatched_candidate_messages=unmatched_candidate_messages,` |
| 641 | `    )` |
| 642 | `` |
| 643 | `` |
| 644 | `def _duration_minutes(interview: Interview) -&gt; float \| None:` |
| 645 | `    if not interview.started_at or not interview.completed_at:` |
| 646 | `        return None` |
| 647 | `    try:` |
| 648 | `        delta = interview.completed_at - interview.started_at` |
| 649 | `        minutes = delta.total_seconds() / 60` |
| 650 | `        return round(minutes, 1) if minutes &gt;= 0 else None` |
| 651 | `    except TypeError:` |
| 652 | `        return None` |
| 653 | `` |
| 654 | `` |
| 655 | `def _candidate_name(interview: Interview, user_name: str \| None) -&gt; str:` |
| 656 | `    if user_name and user_name.strip():` |
| 657 | `        return user_name.strip()` |
| 658 | `    resume_context = interview.resume_context` |
| 659 | `    if isinstance(resume_context, dict):` |
| 660 | `        profile = resume_context.get("profile")` |
| 661 | `        if isinstance(profile, str) and profile.strip():` |
| 662 | `            return profile.strip().split()[0]` |
| 663 | `    return "Candidate"` |
| 664 | `` |
| 665 | `` |
| 666 | `def build_evidence_ledger(` |
| 667 | `    interview: Interview,` |
| 668 | `    *,` |
| 669 | `    candidate_name: str \| None = None,` |
| 670 | `) -&gt; InterviewEvidenceLedger:` |
| 671 | `    """Build the evidence ledger for a completed interview."""` |
| 672 | `    raw_history = interview.conversation_history or []` |
| 673 | `    history = [m for m in raw_history if isinstance(m, dict)] if isinstance(raw_history, list) else []` |
| 674 | `    snapshot = _latest_checkpoint_snapshot(history)` |
| 675 | `    raw_checkpoint_records = snapshot.get("questions_asked")` |
| 676 | `    checkpoint_records = (` |
| 677 | `        [r for r in raw_checkpoint_records if isinstance(r, dict)]` |
| 678 | `        if isinstance(raw_checkpoint_records, list)` |
| 679 | `        else []` |
| 680 | `    )` |
| 681 | `` |
| 682 | `    style = getattr(interview, "question_style", "mixed") or "mixed"` |
| 683 | `    turns, unmatched, had_metadata_question = _build_turns(` |
| 684 | `        history,` |
| 685 | `        checkpoint_records,` |
| 686 | `        style,` |
| 687 | `    )` |
| 688 | `    metrics = _compute_metrics(turns, unmatched)` |
| 689 | `    code_submissions = extract_code_submissions(interview)` |
| 690 | `` |
| 691 | `    transcript = [` |
| 692 | `        {` |
| 693 | `            "role": str(message.get("role") or ""),` |
| 694 | `            "content": str(message.get("content") or ""),` |
| 695 | `            "timestamp": str(message.get("timestamp") or ""),` |
| 696 | `        }` |
| 697 | `        for message in history` |
| 698 | `        if message.get("role") in ("user", "assistant") and message.get("content")` |
| 699 | `    ]` |
| 700 | `` |
| 701 | `    topics = snapshot.get("topics_covered")` |
| 702 | `    if not isinstance(topics, list):` |
| 703 | `        topics = []` |
| 704 | `    topics = [str(topic) for topic in topics if topic]` |
| 705 | `` |
| 706 | `    notes: list[str] = []` |
| 707 | `    if not had_metadata_question and turns:` |
| 708 | `        notes.append(` |
| 709 | `            "Questions were reconstructed from the stored transcript and "` |
| 710 | `            "checkpoint snapshots because live per-question metadata was not "` |
| 711 | `            "recorded for this interview."` |
| 712 | `        )` |
| 713 | `    notes.append(` |
| 714 | `        "No audio recording or word-level timing was stored, so speaking pace, "` |
| 715 | `        "long pauses, tone, and other voice-only signals were not evaluated."` |
| 716 | `    )` |
| 717 | `    if unmatched:` |
| 718 | `        notes.append(` |
| 719 | `            f"{unmatched} candidate message(s) could not be tied to a recorded "` |
| 720 | `            "question and were excluded from question-level analysis."` |
| 721 | `        )` |
| 722 | `    unanswered = sum(1 for t in turns if not t.answered)` |
| 723 | `    if unanswered:` |
| 724 | `        notes.append(` |
| 725 | `            f"{unanswered} question(s) had no recorded candidate answer."` |
| 726 | `        )` |
| 727 | `    if not code_submissions:` |
| 728 | `        notes.append("No code submission was recorded during this interview.")` |
| 729 | `` |
| 730 | `    return InterviewEvidenceLedger(` |
| 731 | `        interview_id=interview.id,` |
| 732 | `        title=interview.title,` |
| 733 | `        candidate_name=_candidate_name(interview, candidate_name),` |
| 734 | `        job_description=interview.job_description,` |
| 735 | `        question_style=style,` |
| 736 | `        started_at=interview.started_at.isoformat() if interview.started_at else None,` |
| 737 | `        completed_at=(` |
| 738 | `            interview.completed_at.isoformat() if interview.completed_at else None` |
| 739 | `        ),` |
| 740 | `        duration_minutes=_duration_minutes(interview),` |
| 741 | `        topics_covered=topics,` |
| 742 | `        turns=turns,` |
| 743 | `        code_submissions=code_submissions,` |
| 744 | `        metrics=metrics,` |
| 745 | `        availability=DataAvailabilityFlags(` |
| 746 | `            transcript_available=bool(transcript),` |
| 747 | `            audio_available=False,` |
| 748 | `            code_available=bool(code_submissions),` |
| 749 | `            resume_available=bool(` |
| 750 | `                isinstance(interview.resume_context, dict) and interview.resume_context` |
| 751 | `            ),` |
| 752 | `            job_description_available=bool(interview.job_description),` |
| 753 | `            reference_answers_available=any(t.reference_answer for t in turns),` |
| 754 | `            question_metadata_available=had_metadata_question,` |
| 755 | `        ),` |
| 756 | `        notes=notes,` |
| 757 | `        transcript=transcript,` |
| 758 | `        resume_digest=_resume_digest(interview.resume_context),` |
| 759 | `    )` |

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
