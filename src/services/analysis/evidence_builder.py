"""Build a verifiable evidence ledger for the Interview Intelligence Report.

The ledger is the single source of truth for report generation. It only
contains data that is actually stored on the interview: conversation history,
checkpointed question records, sandbox submissions, and interview metadata.

Nothing in this module calls an LLM or invents content. Legacy interviews are
reconstructed deterministically from transcript and checkpoint snapshots and
are explicitly marked as reconstructed.
"""

from __future__ import annotations

import re
from collections import Counter
from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field

from src.models.interview import Interview

# ---------------------------------------------------------------------------
# Transcript helpers
# ---------------------------------------------------------------------------

_WORD_RE = re.compile(r"[A-Za-z0-9']+")
_SENTENCE_RE = re.compile(r"[.!?]+")
_QUESTION_RE = re.compile(r"[^.?!\n]*\?")

_FILLER_PATTERNS: dict[str, str] = {
    "um": r"\bum\b",
    "uh": r"\buh\b",
    "erm": r"\berm\b",
    "like": r"\blike\b",
    "you know": r"\byou know\b",
    "sort of": r"\bsort of\b",
    "kind of": r"\bkind of\b",
    "basically": r"\bbasically\b",
    "actually": r"\bactually\b",
    "literally": r"\bliterally\b",
    "i mean": r"\bi mean\b",
}

_STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "because", "but", "by", "can",
    "could", "do", "does", "for", "from", "had", "has", "have", "how", "i",
    "if", "in", "is", "it", "its", "just", "me", "more", "my", "of", "on",
    "or", "our", "so", "than", "that", "the", "their", "them", "then", "there",
    "these", "they", "this", "to", "was", "we", "were", "what", "when",
    "where", "which", "who", "will", "with", "would", "you", "your",
}

_NON_ANSWER_PREFIXES = (
    "huh", "what", "pardon", "sorry", "hold on", "one moment", "give me a",
    "can you repeat", "could you repeat", "i didn't catch", "i did not catch",
)


def _normalise(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").strip()).lower()


def _words(text: str) -> list[str]:
    return _WORD_RE.findall((text or "").lower())


def _word_count(text: str) -> int:
    return len(_words(text))


def _is_substantive_answer(turn: "EvidenceTurn") -> bool:
    answer = (turn.candidate_answer or "").strip()
    if not answer:
        return False
    if turn.answer_status and turn.answer_status not in ("no_answer", "not_evaluated"):
        return True
    if turn.live_assessment:
        return True
    words = _words(answer)
    if len(words) >= 3:
        return True
    # One-word answers such as "Polymorphism." can be meaningful when a
    # reference answer exists; keep them only if they are not filler/requests.
    normalised = _normalise(answer)
    return bool(turn.reference_answer) and not any(
        normalised.startswith(prefix) for prefix in _NON_ANSWER_PREFIXES
    )


def _extract_last_question(text: str) -> str:
    """Extract the last question asked in an interviewer turn.

    This is intentionally conservative: it only returns text that actually
    appears in the stored assistant message. It never composes a question.
    Multi-sentence questions and a single directly preceding setup sentence
    (for example "Suppose you need to ...") are kept so the reconstructed
    question remains understandable.
    """
    cleaned = (text or "").strip()
    if not cleaned:
        return ""
    sentences = [
        sentence.strip()
        for sentence in re.split(r"(?<=[.!?])\s+", cleaned)
        if sentence.strip()
    ]
    question_indexes = [
        index for index, sentence in enumerate(sentences)
        if "?" in sentence and len(_words(sentence)) >= 3
    ]
    if question_indexes:
        start = question_indexes[-1]
        # Include directly preceding question sentences, such as a two-part
        # question split across sentences.
        while (
            start > 0
            and "?" in sentences[start - 1]
            and len(_words(sentences[start - 1])) >= 3
        ):
            start -= 1
        # Include one setup sentence when it clearly introduces the question.
        if start > 0:
            previous = sentences[start - 1].strip()
            previous_lower = previous.lower()
            if previous_lower.startswith(("hey ", "suppose ", "imagine ", "given ")) or (
                "suppose" in previous_lower or "imagine" in previous_lower
            ):
                start -= 1
        return " ".join(sentences[start:])

    # The interviewer greeting asks the candidate to introduce themselves
    # without always ending in a question mark.
    lowered = cleaned.lower()
    if "tell me a little about yourself" in lowered or "tell me about yourself" in lowered:
        for sentence in _SENTENCE_RE.split(cleaned):
            sentence = sentence.strip()
            if "tell me" in sentence.lower() and "yourself" in sentence.lower():
                return sentence
    return ""


def _message_metadata(message: dict[str, Any]) -> dict[str, Any]:
    metadata = message.get("metadata")
    return metadata if isinstance(metadata, dict) else {}


def _latest_checkpoint_snapshot(history: list[dict[str, Any]]) -> dict[str, Any]:
    for message in reversed(history):
        if (
            message.get("role") == "system"
            and str(message.get("content", "")).startswith("CHECKPOINT:")
        ):
            snapshot = _message_metadata(message).get("state_snapshot")
            if isinstance(snapshot, dict):
                return snapshot
    return {}


def _all_checkpoint_snapshots(history: list[dict[str, Any]]) -> list[dict[str, Any]]:
    snapshots: list[dict[str, Any]] = []
    for message in history:
        if (
            message.get("role") == "system"
            and str(message.get("content", "")).startswith("CHECKPOINT:")
        ):
            snapshot = _message_metadata(message).get("state_snapshot")
            if isinstance(snapshot, dict):
                snapshots.append(snapshot)
    return snapshots


# ---------------------------------------------------------------------------
# Ledger models
# ---------------------------------------------------------------------------

QuestionOrigin = Literal["metadata", "checkpoint", "transcript", "synthesized"]


class EvidenceTurn(BaseModel):
    """A question paired with the candidate answer stored in the transcript."""

    question_number: int = Field(ge=1)
    question_id: str | None = None
    question: str
    question_type_hint: str | None = None
    origin: QuestionOrigin = "transcript"
    source: str | None = None
    aspect: str | None = None
    reference_answer: str | None = None
    asked_at_turn: int | None = None
    candidate_answer: str = ""
    answer_status: str | None = None
    quality_score: float | None = None
    live_model_answer: str | None = None
    live_explanation: str | None = None
    live_feedback: str | None = None
    live_assessment: dict[str, Any] | None = None
    asked_at: str | None = None
    answered_at: str | None = None

    @property
    def answered(self) -> bool:
        return bool((self.candidate_answer or "").strip())

    @property
    def substantive(self) -> bool:
        return _is_substantive_answer(self)


class CodeEvidence(BaseModel):
    """One distinct code submission with execution and quality evidence."""

    submission_index: int = Field(ge=1)
    language: str = "python"
    code: str
    execution_result: dict[str, Any] | None = None
    code_quality: dict[str, Any] | None = None
    timestamp: str | None = None
    problem_statement: str | None = None
    origin: str = "sandbox"
    attempt_count: int = 1


class TranscriptMetrics(BaseModel):
    """Deterministic metrics computed from the stored transcript only."""

    question_count: int = 0
    answered_question_count: int = 0
    substantive_answer_count: int = 0
    answer_count: int = 0
    total_words: int = 0
    average_words: float = 0.0
    median_words: float = 0.0
    shortest_answer_words: int = 0
    longest_answer_words: int = 0
    answer_lengths: list[int] = Field(default_factory=list)
    short_answer_count: int = 0
    long_answer_count: int = 0
    sentence_count: int = 0
    average_sentence_words: float = 0.0
    filler_counts: dict[str, int] = Field(default_factory=dict)
    filler_total: int = 0
    filler_per_100_words: float = 0.0
    lexical_diversity: float = 0.0
    repeated_phrases: list[str] = Field(default_factory=list)
    duplicate_answers: list[str] = Field(default_factory=list)
    unmatched_candidate_messages: int = 0
    unavailable_reason: str | None = None


class DataAvailabilityFlags(BaseModel):
    transcript_available: bool = False
    audio_available: bool = False
    code_available: bool = False
    resume_available: bool = False
    job_description_available: bool = False
    reference_answers_available: bool = False
    question_metadata_available: bool = False


class InterviewEvidenceLedger(BaseModel):
    interview_id: int
    title: str
    candidate_name: str = "Candidate"
    job_description: str | None = None
    question_style: str = "mixed"
    started_at: str | None = None
    completed_at: str | None = None
    duration_minutes: float | None = None
    topics_covered: list[str] = Field(default_factory=list)
    turns: list[EvidenceTurn] = Field(default_factory=list)
    code_submissions: list[CodeEvidence] = Field(default_factory=list)
    metrics: TranscriptMetrics = Field(default_factory=TranscriptMetrics)
    availability: DataAvailabilityFlags = Field(default_factory=DataAvailabilityFlags)
    notes: list[str] = Field(default_factory=list)
    transcript: list[dict[str, str]] = Field(default_factory=list)
    resume_digest: str = ""

    @property
    def substantive_turns(self) -> list[EvidenceTurn]:
        return [t for t in self.turns if t.substantive]


# ---------------------------------------------------------------------------
# Builders
# ---------------------------------------------------------------------------

def _resume_digest(resume_context: Any, limit: int = 1600) -> str:
    if not isinstance(resume_context, dict) or not resume_context:
        return ""
    parts: list[str] = []
    for key in ("profile", "summary", "experience", "education", "skills", "projects"):
        value = resume_context.get(key)
        if isinstance(value, str) and value.strip():
            parts.append(f"{key.title()}: {value.strip()}")
        elif isinstance(value, (list, dict)) and value:
            parts.append(f"{key.title()}: {str(value)[:600]}")
    digest = "\n".join(parts)
    return digest[:limit]


def _code_from_snapshot(snapshot: dict[str, Any]) -> list[dict[str, Any]]:
    entries: list[dict[str, Any]] = []
    submissions = snapshot.get("code_submissions")
    if isinstance(submissions, list):
        for item in submissions:
            if isinstance(item, dict) and item.get("code"):
                entries.append({**item, "_origin": "checkpoint"})
    sandbox = snapshot.get("sandbox")
    if isinstance(sandbox, dict):
        nested = sandbox.get("submissions")
        if isinstance(nested, list):
            for item in nested:
                if isinstance(item, dict) and item.get("code"):
                    entries.append({**item, "_origin": "sandbox"})
        problem = sandbox.get("exercise_description")
        if problem:
            for entry in entries:
                entry.setdefault("problem_statement", problem)
    return entries


def extract_code_submissions(interview: Interview) -> list[CodeEvidence]:
    """Extract distinct code submissions from every stored source.

    Sources: resume_context._sandbox.submissions, checkpoint state snapshots,
    and legacy code_review message metadata. Duplicate submissions of the same
    code are merged instead of repeated.
    """
    raw: list[dict[str, Any]] = []
    resume_context = interview.resume_context
    if isinstance(resume_context, dict):
        sandbox = resume_context.get("_sandbox")
        if isinstance(sandbox, dict):
            for item in sandbox.get("submissions") or []:
                if isinstance(item, dict) and item.get("code"):
                    raw.append({
                        **item,
                        "_origin": "sandbox",
                        "problem_statement": sandbox.get("exercise_description"),
                    })

    history = interview.conversation_history or []
    if isinstance(history, list):
        for snapshot in _all_checkpoint_snapshots(history):
            raw.extend(_code_from_snapshot(snapshot))
        for message in history:
            metadata = _message_metadata(message)
            if metadata.get("type") == "code_review" and metadata.get("code"):
                raw.append({
                    "code": metadata.get("code"),
                    "language": metadata.get("language", "python"),
                    "execution_result": metadata.get("execution_result"),
                    "code_quality": metadata.get("code_quality"),
                    "timestamp": message.get("timestamp"),
                    "_origin": "message_metadata",
                })

    merged: dict[str, CodeEvidence] = {}
    for item in raw:
        code = str(item.get("code") or "").strip()
        if not code:
            continue
        key = re.sub(r"\s+", "", code)
        execution = item.get("execution_result")
        quality = item.get("code_quality")
        existing = merged.get(key)
        if existing:
            existing.attempt_count += 1
            if not existing.execution_result and isinstance(execution, dict):
                existing.execution_result = execution
            if not existing.code_quality and isinstance(quality, dict):
                existing.code_quality = quality
            if not existing.problem_statement and item.get("problem_statement"):
                existing.problem_statement = str(item["problem_statement"])
            continue
        merged[key] = CodeEvidence(
            submission_index=len(merged) + 1,
            language=str(item.get("language") or "python"),
            code=code,
            execution_result=execution if isinstance(execution, dict) else None,
            code_quality=quality if isinstance(quality, dict) else None,
            timestamp=item.get("timestamp"),
            problem_statement=(
                str(item.get("problem_statement"))
                if item.get("problem_statement") else None
            ),
            origin=str(item.get("_origin") or "sandbox"),
        )
    return list(merged.values())


def _question_type_hint(record: dict[str, Any], style: str) -> str | None:
    if record.get("reference_answer"):
        return "technical"
    source = str(record.get("source") or "")
    if source == "followup":
        return "followup"
    if style == "behavioral":
        return "behavioral"
    return None


def _match_checkpoint_record(
    question_text: str,
    records: list[dict[str, Any]],
    used_ids: set[str],
) -> dict[str, Any] | None:
    wanted = _normalise(question_text)
    if not wanted:
        return None
    for record in records:
        record_id = str(record.get("id") or "")
        if record_id and record_id in used_ids:
            continue
        text = _normalise(str(record.get("text") or ""))
        if not text:
            continue
        if text == wanted or (len(wanted) > 24 and wanted in text) or (
            len(text) > 24 and text in wanted
        ):
            return record
    return None


def _build_turns(
    history: list[dict[str, Any]],
    checkpoint_records: list[dict[str, Any]],
    style: str,
) -> tuple[list[EvidenceTurn], int, bool]:
    """Pair interviewer questions with candidate answers in order."""
    turns: list[EvidenceTurn] = []
    pending: dict[str, Any] | None = None
    unmatched_candidate_messages = 0
    used_checkpoint_ids: set[str] = set()
    had_metadata_question = False

    def finalize_pending() -> None:
        nonlocal pending
        if not pending:
            return
        record = pending.get("record") or {}
        match = _match_checkpoint_record(
            pending["question"], checkpoint_records, used_checkpoint_ids
        )
        if match:
            used_checkpoint_ids.add(str(match.get("id") or ""))
            record = {**match, **(record or {})}
        reference = (record.get("reference_answer") or "").strip() or None
        answer = pending.get("answer") or ""
        assessment = None
        user_metadata: dict[str, Any] = {}
        if pending.get("answer_message"):
            user_metadata = _message_metadata(pending["answer_message"])
            candidate_assessment = user_metadata.get("answer_assessment")
            if isinstance(candidate_assessment, dict):
                assessment = candidate_assessment
        question_id = (
            record.get("id")
            or pending.get("question_id")
            or user_metadata.get("question_id")
        )
        turns.append(EvidenceTurn(
            question_number=len(turns) + 1,
            question_id=str(question_id) if question_id else None,
            question=pending["question"],
            question_type_hint=_question_type_hint(record, style),
            origin=pending.get("origin", "transcript"),
            source=record.get("source") or pending.get("source"),
            aspect=record.get("aspect") or pending.get("aspect"),
            reference_answer=reference,
            asked_at_turn=record.get("asked_at_turn"),
            candidate_answer=answer,
            answer_status=(
                assessment.get("status") if assessment else
                ("no_answer" if not answer else None)
            ),
            quality_score=(
                float(assessment["quality_score"])
                if assessment and assessment.get("quality_score") is not None
                else None
            ),
            live_model_answer=(assessment or {}).get("model_answer"),
            live_explanation=(assessment or {}).get("explanation"),
            live_feedback=user_metadata.get("answer_feedback"),
            live_assessment=assessment,
            asked_at=pending.get("asked_at"),
            answered_at=pending.get("answered_at"),
        ))
        pending = None

    for message in history:
        role = message.get("role")
        content = str(message.get("content") or "").strip()
        if not content:
            continue
        metadata = _message_metadata(message)

        if role == "assistant":
            question_record = metadata.get("question_record")
            if not isinstance(question_record, dict):
                question_record = None
            question = ""
            origin: QuestionOrigin = "transcript"
            if question_record and question_record.get("text"):
                question = str(question_record["text"]).strip()
                origin = "metadata"
                had_metadata_question = True
            elif metadata.get("question"):
                question = str(metadata["question"]).strip()
                origin = "metadata"
                had_metadata_question = True
            else:
                question = _extract_last_question(content)
            if not question:
                continue
            normalised = _normalise(question)
            if pending and _normalise(pending["question"]) == normalised:
                # Duplicate assistant question before any answer: keep one.
                continue
            finalize_pending()
            pending = {
                "question": question,
                "record": question_record or {},
                "origin": origin,
                "source": metadata.get("source"),
                "aspect": metadata.get("aspect"),
                "asked_at": message.get("timestamp"),
                "question_id": metadata.get("question_id"),
            }
        elif role == "user":
            if pending:
                pending["answer"] = content
                pending["answer_message"] = message
                pending["answered_at"] = message.get("timestamp")
                finalize_pending()
            else:
                unmatched_candidate_messages += 1

    finalize_pending()

    # Add checkpoint questions that never appeared verbatim in the transcript
    # (for example if an assistant message was lost) only when an answer can be
    # paired from the transcript; otherwise leave them out rather than invent.
    return turns, unmatched_candidate_messages, had_metadata_question


def _compute_metrics(
    turns: list[EvidenceTurn],
    unmatched_candidate_messages: int,
) -> TranscriptMetrics:
    answers = [t.candidate_answer for t in turns if t.answered]
    lengths = [_word_count(a) for a in answers]
    all_words = [word for answer in answers for word in _words(answer)]
    sentences = [
        part.strip()
        for answer in answers
        for part in _SENTENCE_RE.split(answer)
        if part.strip()
    ]

    filler_counts: dict[str, int] = {}
    for label, pattern in _FILLER_PATTERNS.items():
        count = sum(
            len(re.findall(pattern, answer.lower())) for answer in answers
        )
        if count:
            filler_counts[label] = count
    filler_total = sum(filler_counts.values())
    total_words = len(all_words)

    def median(values: list[int]) -> float:
        if not values:
            return 0.0
        ordered = sorted(values)
        middle = len(ordered) // 2
        if len(ordered) % 2:
            return float(ordered[middle])
        return (ordered[middle - 1] + ordered[middle]) / 2

    # Repeated content phrases (4-word shingles appearing in 2+ answers).
    shingles: Counter[str] = Counter()
    for answer in answers:
        words = [w for w in _words(answer)]
        seen: set[str] = set()
        for i in range(len(words) - 3):
            shingle_words = words[i:i + 4]
            content = [w for w in shingle_words if w not in _STOPWORDS]
            if len(content) < 2:
                continue
            phrase = " ".join(shingle_words)
            if phrase not in seen:
                shingles[phrase] += 1
                seen.add(phrase)
    repeated_phrases = [
        f'"{phrase}" ({count} answers)'
        for phrase, count in shingles.most_common(5)
        if count >= 2
    ]

    duplicate_answers = [
        f'"{answer[:120]}" ({count} occurrences)'
        for answer, count in Counter(
            _normalise(a) for a in answers if len(_words(a)) >= 3
        ).items()
        if count >= 2
    ][:3]

    lexical_diversity = (
        len({w for w in all_words if w not in _STOPWORDS})
        / max(1, len([w for w in all_words if w not in _STOPWORDS]))
    )

    return TranscriptMetrics(
        question_count=len(turns),
        answered_question_count=sum(1 for t in turns if t.answered),
        substantive_answer_count=sum(1 for t in turns if t.substantive),
        answer_count=len(answers),
        total_words=total_words,
        average_words=round(total_words / len(answers), 1) if answers else 0.0,
        median_words=median(lengths),
        shortest_answer_words=min(lengths) if lengths else 0,
        longest_answer_words=max(lengths) if lengths else 0,
        answer_lengths=lengths,
        short_answer_count=sum(1 for n in lengths if n < 20),
        long_answer_count=sum(1 for n in lengths if n > 300),
        sentence_count=len(sentences),
        average_sentence_words=(
            round(len(all_words) / len(sentences), 1) if sentences else 0.0
        ),
        filler_counts=filler_counts,
        filler_total=filler_total,
        filler_per_100_words=(
            round(filler_total / total_words * 100, 1) if total_words else 0.0
        ),
        lexical_diversity=round(lexical_diversity, 2),
        repeated_phrases=repeated_phrases,
        duplicate_answers=duplicate_answers,
        unmatched_candidate_messages=unmatched_candidate_messages,
    )


def _duration_minutes(interview: Interview) -> float | None:
    if not interview.started_at or not interview.completed_at:
        return None
    try:
        delta = interview.completed_at - interview.started_at
        minutes = delta.total_seconds() / 60
        return round(minutes, 1) if minutes >= 0 else None
    except TypeError:
        return None


def _candidate_name(interview: Interview, user_name: str | None) -> str:
    if user_name and user_name.strip():
        return user_name.strip()
    resume_context = interview.resume_context
    if isinstance(resume_context, dict):
        profile = resume_context.get("profile")
        if isinstance(profile, str) and profile.strip():
            return profile.strip().split()[0]
    return "Candidate"


def build_evidence_ledger(
    interview: Interview,
    *,
    candidate_name: str | None = None,
) -> InterviewEvidenceLedger:
    """Build the evidence ledger for a completed interview."""
    raw_history = interview.conversation_history or []
    history = [m for m in raw_history if isinstance(m, dict)] if isinstance(raw_history, list) else []
    snapshot = _latest_checkpoint_snapshot(history)
    raw_checkpoint_records = snapshot.get("questions_asked")
    checkpoint_records = (
        [r for r in raw_checkpoint_records if isinstance(r, dict)]
        if isinstance(raw_checkpoint_records, list)
        else []
    )

    style = getattr(interview, "question_style", "mixed") or "mixed"
    turns, unmatched, had_metadata_question = _build_turns(
        history,
        checkpoint_records,
        style,
    )
    metrics = _compute_metrics(turns, unmatched)
    code_submissions = extract_code_submissions(interview)

    transcript = [
        {
            "role": str(message.get("role") or ""),
            "content": str(message.get("content") or ""),
            "timestamp": str(message.get("timestamp") or ""),
        }
        for message in history
        if message.get("role") in ("user", "assistant") and message.get("content")
    ]

    topics = snapshot.get("topics_covered")
    if not isinstance(topics, list):
        topics = []
    topics = [str(topic) for topic in topics if topic]

    notes: list[str] = []
    if not had_metadata_question and turns:
        notes.append(
            "Questions were reconstructed from the stored transcript and "
            "checkpoint snapshots because live per-question metadata was not "
            "recorded for this interview."
        )
    notes.append(
        "No audio recording or word-level timing was stored, so speaking pace, "
        "long pauses, tone, and other voice-only signals were not evaluated."
    )
    if unmatched:
        notes.append(
            f"{unmatched} candidate message(s) could not be tied to a recorded "
            "question and were excluded from question-level analysis."
        )
    unanswered = sum(1 for t in turns if not t.answered)
    if unanswered:
        notes.append(
            f"{unanswered} question(s) had no recorded candidate answer."
        )
    if not code_submissions:
        notes.append("No code submission was recorded during this interview.")

    return InterviewEvidenceLedger(
        interview_id=interview.id,
        title=interview.title,
        candidate_name=_candidate_name(interview, candidate_name),
        job_description=interview.job_description,
        question_style=style,
        started_at=interview.started_at.isoformat() if interview.started_at else None,
        completed_at=(
            interview.completed_at.isoformat() if interview.completed_at else None
        ),
        duration_minutes=_duration_minutes(interview),
        topics_covered=topics,
        turns=turns,
        code_submissions=code_submissions,
        metrics=metrics,
        availability=DataAvailabilityFlags(
            transcript_available=bool(transcript),
            audio_available=False,
            code_available=bool(code_submissions),
            resume_available=bool(
                isinstance(interview.resume_context, dict) and interview.resume_context
            ),
            job_description_available=bool(interview.job_description),
            reference_answers_available=any(t.reference_answer for t in turns),
            question_metadata_available=had_metadata_question,
        ),
        notes=notes,
        transcript=transcript,
        resume_digest=_resume_digest(interview.resume_context),
    )
