"""Generate the premium Interview Intelligence Report from stored evidence.

The service is deliberately conservative:

* Every question and answer is taken from the stored interview.
* The LLM analyses are treated as proposals. Quotes are verified against the
  transcript/code and unsupported scores are dropped.
* Audio metrics are never inferred because the application stores no audio
  recordings or word timings.
* The overall score is calculated deterministically from evidence-backed
  competency scores, never taken directly from the LLM.
"""

from __future__ import annotations

import asyncio
import logging
import re
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Literal, Optional

import instructor
from pydantic import BaseModel, Field

from src.core.ai_client import create_ai_client
from src.core.config import settings
from src.models.interview import Interview
from src.schemas.report import (
    AnswerAnalysis,
    AudioMetrics,
    CandidateMetadata,
    CodeSubmissionAnalysis,
    CommunicationAnalysis,
    CompetencyEvaluation,
    DataAvailability,
    EvidenceCitation,
    ExecutiveSummary,
    GenerationMetadata,
    IdealAnswerComparison,
    InterviewerVerdict,
    InterviewIntelligenceReport,
    InterviewMetadata,
    LearningDay,
    LearningRoadmap,
    MetricResult,
    MistakeIntelligence,
    MistakeItem,
    NextMockInterview,
    PracticalExercise,
    ProblemSolvingAnalysis,
    ConceptToStudy,
    PriorityItem,
    Score,
    ScoreBand,
)
from src.services.analysis.evidence_builder import (
    EvidenceTurn,
    InterviewEvidenceLedger,
    build_evidence_ledger,
)

logger = logging.getLogger(__name__)

COMPETENCY_ORDER: tuple[str, ...] = (
    "technical_knowledge",
    "communication",
    "problem_solving",
    "code_quality",
    "answer_structure",
    "practical_understanding",
)

COMPETENCY_LABELS: dict[str, str] = {
    "technical_knowledge": "Technical Knowledge",
    "communication": "Communication",
    "problem_solving": "Problem-Solving",
    "code_quality": "Code Quality",
    "answer_structure": "Answer Structure",
    "practical_understanding": "Practical Understanding",
}

COMPETENCY_WHY: dict[str, str] = {
    "technical_knowledge": (
        "Interviewers use technical accuracy to judge whether you can make sound "
        "decisions without close supervision."
    ),
    "communication": (
        "Clear communication determines whether your knowledge is understood and "
        "whether an interviewer would trust you in front of stakeholders."
    ),
    "problem_solving": (
        "Problem-solving evidence shows how you reason when the answer is not "
        "memorised, which is what most technical interviews are designed to test."
    ),
    "code_quality": (
        "Code quality shows whether your solutions are correct, maintainable, and "
        "safe to ship, not merely whether they run once."
    ),
    "answer_structure": (
        "A structured answer helps an interviewer follow your reasoning and verify "
        "the depth behind your claims."
    ),
    "practical_understanding": (
        "Practical understanding separates textbook definitions from the ability to "
        "apply ideas to real systems and trade-offs."
    ),
}

_SCORE_WEIGHTS: dict[str, float] = {
    "technical_knowledge": 0.25,
    "communication": 0.20,
    "problem_solving": 0.20,
    "code_quality": 0.15,
    "answer_structure": 0.10,
    "practical_understanding": 0.10,
}


class ReportGenerationError(RuntimeError):
    """Raised when the report cannot be generated safely."""


@dataclass
class ReportGenerationOutcome:
    """Result of a report generation attempt."""

    report: Optional[InterviewIntelligenceReport] = None
    insufficient_reason: Optional[str] = None
    details: dict[str, Any] = field(default_factory=dict)


# ---------------------------------------------------------------------------
# Internal LLM response models
# ---------------------------------------------------------------------------

class QuestionAnalysisOut(BaseModel):
    question_number: int = Field(ge=1)
    question_type: Literal[
        "technical", "behavioral", "situational", "coding", "experience", "other"
    ] = "other"
    answer_status: Literal[
        "correct", "partially_correct", "incorrect", "open_ended", "no_answer"
    ] = "open_ended"
    correctness_explanation: str = ""
    what_was_correct: list[str] = Field(default_factory=list)
    what_was_incorrect: list[str] = Field(default_factory=list)
    what_was_missing: list[str] = Field(default_factory=list)
    interviewer_expectation: str = ""
    ideal_answer: str = ""
    improved_answer: str = ""
    follow_up_questions: list[str] = Field(default_factory=list)
    learning_recommendations: list[str] = Field(default_factory=list)
    score_value: Optional[int] = Field(default=None, ge=0, le=100)
    score_justification: str = ""
    evidence_quotes: list[str] = Field(default_factory=list)


class QuestionBatchOut(BaseModel):
    analyses: list[QuestionAnalysisOut] = Field(default_factory=list)


class CodeAnalysisOut(BaseModel):
    submission_index: int = Field(ge=1)
    problem_understanding: str = ""
    approach_selection: str = ""
    logical_reasoning: str = ""
    algorithm_selection: str = ""
    edge_cases: str = ""
    optimization: str = ""
    time_complexity: str = ""
    space_complexity: str = ""
    complexity_confidence: Literal["high", "medium", "low", "unknown"] = "unknown"
    code_quality: str = ""
    score_value: Optional[int] = Field(default=None, ge=0, le=100)
    score_justification: str = ""
    evidence_quotes: list[str] = Field(default_factory=list)


class CodeBatchOut(BaseModel):
    analyses: list[CodeAnalysisOut] = Field(default_factory=list)


class CompetencyOut(BaseModel):
    key: Literal[
        "technical_knowledge",
        "communication",
        "problem_solving",
        "code_quality",
        "answer_structure",
        "practical_understanding",
    ]
    score_value: Optional[int] = Field(default=None, ge=0, le=100)
    score_justification: str = ""
    summary: str = ""
    what_went_well: list[str] = Field(default_factory=list)
    what_was_missing: list[str] = Field(default_factory=list)
    why_it_matters: str = ""
    improvement_advice: list[str] = Field(default_factory=list)
    evidence_question_numbers: list[int] = Field(default_factory=list)
    evidence_quotes: list[str] = Field(default_factory=list)


class ExecutiveOut(BaseModel):
    performance_narrative: str = ""
    strengths: list[str] = Field(default_factory=list)
    critical_weaknesses: list[str] = Field(default_factory=list)
    interviewer_impression: str = ""
    most_important_improvement: str = ""


class VerdictOut(BaseModel):
    candidate_profile: str = ""
    technical_readiness: str = ""
    communication_readiness: str = ""
    strongest_qualities: list[str] = Field(default_factory=list)
    biggest_limitations: list[str] = Field(default_factory=list)
    recommended_next_steps: list[str] = Field(default_factory=list)


class CoreSynthesisOut(BaseModel):
    executive_summary: ExecutiveOut
    competencies: list[CompetencyOut] = Field(default_factory=list)
    verdict: VerdictOut


class MetricOut(BaseModel):
    status: Literal[
        "evaluated", "insufficient_evidence", "not_available"
    ] = "insufficient_evidence"
    assessment: str = ""
    details: Optional[str] = None
    evidence_question_numbers: list[int] = Field(default_factory=list)
    evidence_quotes: list[str] = Field(default_factory=list)


class MistakeOut(BaseModel):
    category: Literal[
        "conceptual_error",
        "technical_inaccuracy",
        "incomplete_explanation",
        "logical_error",
        "missing_practical_example",
        "poor_answer_structure",
        "irrelevant_explanation",
        "repeated_mistake",
        "other",
    ] = "other"
    title: str
    severity: Literal["critical", "major", "moderate", "minor"] = "moderate"
    question_numbers: list[int] = Field(default_factory=list)
    explanation: str = ""
    root_cause: str = ""
    correction: str = ""
    prevention: str = ""
    evidence_quotes: list[str] = Field(default_factory=list)


class CommunicationOut(BaseModel):
    summary: str = ""
    clarity: MetricOut = Field(default_factory=MetricOut)
    explanation_structure: MetricOut = Field(default_factory=MetricOut)
    repetition: MetricOut = Field(default_factory=MetricOut)
    filler_words: MetricOut = Field(default_factory=MetricOut)
    relevance: MetricOut = Field(default_factory=MetricOut)
    conciseness: MetricOut = Field(default_factory=MetricOut)


class CoachingOut(BaseModel):
    mistakes_summary: str = ""
    positive_note: Optional[str] = None
    mistakes: list[MistakeOut] = Field(default_factory=list)
    communication: CommunicationOut = Field(default_factory=CommunicationOut)


class PriorityOut(BaseModel):
    weakness: str
    evidence_question_numbers: list[int] = Field(default_factory=list)
    competency_keys: list[Literal[
        "technical_knowledge",
        "communication",
        "problem_solving",
        "code_quality",
        "answer_structure",
        "practical_understanding",
    ]] = Field(default_factory=list)
    why_priority: str = ""
    action: str = ""


class ConceptOut(BaseModel):
    concept: str
    why_it_matters: str = ""
    evidence_question_numbers: list[int] = Field(default_factory=list)


class ExerciseOut(BaseModel):
    title: str
    instructions: str = ""
    success_criteria: str = ""
    evidence_question_numbers: list[int] = Field(default_factory=list)


class DayOut(BaseModel):
    focus: str
    activities: list[str] = Field(default_factory=list)
    outcome: str = ""


class MockOut(BaseModel):
    focus: str = ""
    format: str = "45-minute mixed mock interview"
    duration_minutes: int = 45
    topics: list[str] = Field(default_factory=list)
    success_criteria: list[str] = Field(default_factory=list)


class ComparisonOut(BaseModel):
    question_number: int = Field(ge=1)
    selection_reason: str = ""
    why_excellent_is_better: list[str] = Field(default_factory=list)


class RoadmapOut(BaseModel):
    summary: str = ""
    priorities: list[PriorityOut] = Field(default_factory=list)
    concepts: list[ConceptOut] = Field(default_factory=list)
    exercises: list[ExerciseOut] = Field(default_factory=list)
    daily_plan: list[DayOut] = Field(default_factory=list)
    revision_questions: list[str] = Field(default_factory=list)
    next_mock_interview: MockOut = Field(default_factory=MockOut)
    comparisons: list[ComparisonOut] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def score_band(value: Optional[int]) -> ScoreBand:
    if value is None:
        return "Insufficient evidence"
    if value >= 90:
        return "Exceptional"
    if value >= 75:
        return "Strong"
    if value >= 60:
        return "Competent"
    if value >= 45:
        return "Developing"
    return "Needs focused practice"


def _score_interpretation(value: Optional[int]) -> str:
    band = score_band(value)
    if value is None:
        return (
            "There was not enough evaluated evidence to calculate a reliable "
            "overall score for this interview."
        )
    explanations = {
        "Exceptional": "An exceptionally strong performance across the evaluated areas.",
        "Strong": "A strong performance with a few clearly identifiable gaps.",
        "Competent": "A competent performance that shows working knowledge with meaningful gaps.",
        "Developing": "A developing performance: some foundations are present, but key gaps remain.",
        "Needs focused practice": "The evidence shows major gaps that need focused practice before a real interview.",
    }
    return f"{value}/100 — {band}. {explanations[band]}"


def _normalise_space(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").strip()).lower()


def _quote_supported(quote: str, sources: list[str]) -> bool:
    needle = _normalise_space(quote.strip().strip('"').strip("'").strip("…"))
    if len(needle) < 5:
        return False
    for source in sources:
        if needle in _normalise_space(source):
            return True
    return False


def _clean_list(items: list[str], limit: int = 6) -> list[str]:
    cleaned: list[str] = []
    seen: set[str] = set()
    for item in items or []:
        text = re.sub(r"\s+", " ", str(item or "")).strip()
        if not text:
            continue
        key = text.lower()
        if key in seen:
            continue
        seen.add(key)
        cleaned.append(text)
        if len(cleaned) >= limit:
            break
    return cleaned


def _clean_text(text: str, fallback: str = "", limit: int = 2500) -> str:
    cleaned = re.sub(r"[ \t]+", " ", str(text or "")).strip()
    return cleaned[:limit] if cleaned else fallback


def _answer_sources(ledger: InterviewEvidenceLedger) -> list[str]:
    return [t.candidate_answer for t in ledger.turns if t.candidate_answer]


def _all_text_sources(ledger: InterviewEvidenceLedger) -> list[str]:
    return _answer_sources(ledger) + [
        message["content"] for message in ledger.transcript
    ]


def _code_sources(ledger: InterviewEvidenceLedger) -> list[str]:
    return [submission.code for submission in ledger.code_submissions]


def _excerpt(text: str, limit: int = 300) -> str:
    cleaned = re.sub(r"\s+", " ", (text or "").strip())
    if not cleaned:
        return ""
    return cleaned[:limit]


def _valid_question_numbers(
    numbers: list[int], ledger: InterviewEvidenceLedger
) -> list[int]:
    available = {turn.question_number for turn in ledger.turns}
    result: list[int] = []
    for number in numbers or []:
        try:
            value = int(number)
        except (TypeError, ValueError):
            continue
        if value in available and value not in result:
            result.append(value)
    return result


def _turns_for(
    numbers: list[int], ledger: InterviewEvidenceLedger
) -> list[EvidenceTurn]:
    by_number = {turn.question_number: turn for turn in ledger.turns}
    return [by_number[n] for n in numbers if n in by_number]


def _citations_from_numbers(
    numbers: list[int],
    ledger: InterviewEvidenceLedger,
    *,
    max_items: int = 3,
) -> list[EvidenceCitation]:
    citations: list[EvidenceCitation] = []
    for turn in _turns_for(numbers, ledger):
        if turn.candidate_answer:
            citations.append(EvidenceCitation(
                quote=_excerpt(turn.candidate_answer, 320),
                source="candidate_answer",
                question_number=turn.question_number,
            ))
        if len(citations) >= max_items:
            break
    return citations


def _verified_citations(
    quotes: list[str],
    ledger: InterviewEvidenceLedger,
    *,
    question_number: Optional[int] = None,
    source: Literal["candidate_answer", "code"] = "candidate_answer",
    max_items: int = 3,
) -> list[EvidenceCitation]:
    sources = (
        _code_sources(ledger)
        if source == "code"
        else _answer_sources(ledger)
    )
    citations: list[EvidenceCitation] = []
    for quote in quotes or []:
        cleaned = _excerpt(str(quote), 320)
        if cleaned and _quote_supported(cleaned, sources):
            citations.append(EvidenceCitation(
                quote=cleaned,
                source=source,
                question_number=question_number,
            ))
        if len(citations) >= max_items:
            break
    return citations


def _find_question_number_for_text(
    text: str, ledger: InterviewEvidenceLedger
) -> Optional[int]:
    needle = _normalise_space(text)[:160]
    if len(needle) < 20:
        return None
    for turn in ledger.turns:
        if needle in _normalise_space(turn.candidate_answer):
            return turn.question_number
    return None


def _make_score(
    value: Optional[int],
    justification: str,
    evidence: list[EvidenceCitation],
    *,
    default_justification: str,
) -> Score:
    if value is None or not evidence:
        return Score(
            value=None,
            classification="Insufficient evidence",
            justification=justification or default_justification,
            evidence=[],
        )
    clamped = max(0, min(100, int(value)))
    return Score(
        value=clamped,
        classification=score_band(clamped),
        justification=justification or default_justification,
        evidence=evidence,
    )


# ---------------------------------------------------------------------------
# Prompt digests
# ---------------------------------------------------------------------------

def _resume_prompt(ledger: InterviewEvidenceLedger) -> str:
    return ledger.resume_digest[:1400] or "No resume context was stored."


def _job_prompt(ledger: InterviewEvidenceLedger) -> str:
    return (ledger.job_description or "No job description was stored.")[:1200]


def _question_prompt_batch(turns: list[EvidenceTurn]) -> str:
    blocks: list[str] = []
    for turn in turns:
        assessment = turn.live_assessment or {}
        lines = [
            f"QUESTION {turn.question_number}",
            f"Question: {turn.question[:700]}",
            f"Question style hint: {turn.question_type_hint or 'unknown'}",
        ]
        if turn.reference_answer:
            lines.append(f"Stored reference answer / expected points: {turn.reference_answer[:600]}")
        if turn.candidate_answer:
            lines.append(f"Candidate answer (verbatim): {turn.candidate_answer[:1600]}")
        else:
            lines.append("Candidate answer: [NO ANSWER RECORDED]")
        if assessment:
            lines.append(
                "Stored live assessment: "
                f"status={assessment.get('status') or 'unknown'}, "
                f"quality={assessment.get('quality_score')}, "
                f"expected={str(assessment.get('model_answer') or '')[:400]}"
            )
        blocks.append("\n".join(lines))
    return "\n\n".join(blocks)


def _analysis_prompt_digest(analyses: list[AnswerAnalysis]) -> str:
    lines: list[str] = []
    for analysis in analyses:
        score = analysis.score.value if analysis.score.value is not None else "not scored"
        lines.append(
            f"Q{analysis.question_number} | {analysis.question_type} | "
            f"{analysis.answer_status} | score={score} | "
            f"missing={'; '.join(analysis.what_was_missing[:3]) or 'none listed'} | "
            f"incorrect={'; '.join(analysis.what_was_incorrect[:2]) or 'none listed'}"
        )
    return "\n".join(lines) or "No question-level analyses were available."


def _code_prompt_digest(ledger: InterviewEvidenceLedger) -> str:
    if not ledger.code_submissions:
        return "No code was submitted."
    lines = []
    for submission in ledger.code_submissions:
        status = "not executed"
        if isinstance(submission.execution_result, dict):
            status = (
                "executed successfully"
                if submission.execution_result.get("success")
                else "execution failed"
            )
        lines.append(
            f"SUBMISSION {submission.submission_index}: language={submission.language}, "
            f"{status}, attempts={submission.attempt_count}"
        )
        if submission.problem_statement:
            lines.append(f"Problem: {submission.problem_statement[:500]}")
        if submission.code_quality:
            quality = submission.code_quality
            lines.append(
                "Stored code review: "
                f"quality={quality.get('quality_score')}, "
                f"correctness={quality.get('correctness_score')}, "
                f"efficiency={quality.get('efficiency_score')}, "
                f"readability={quality.get('readability_score')}, "
                f"feedback={str(quality.get('feedback') or '')[:400]}"
            )
        lines.append("Code:\n```" + submission.language + "\n" + submission.code[:4000] + "\n```")
    return "\n\n".join(lines)


def _metrics_prompt(ledger: InterviewEvidenceLedger) -> str:
    metrics = ledger.metrics
    return (
        f"Questions recorded: {metrics.question_count}; "
        f"answered: {metrics.answered_question_count}; "
        f"substantive answers: {metrics.substantive_answer_count}; "
        f"average answer length: {metrics.average_words} words; "
        f"range: {metrics.shortest_answer_words}-{metrics.longest_answer_words}; "
        f"filler words (text only): {metrics.filler_total} "
        f"({metrics.filler_per_100_words} per 100 words); "
        f"repeated phrases: {metrics.repeated_phrases or 'none'}; "
        f"duplicate answers: {metrics.duplicate_answers or 'none'}; "
        f"audio: NOT AVAILABLE (no recording or word timings stored)."
    )


# ---------------------------------------------------------------------------
# Service
# ---------------------------------------------------------------------------

class IntelligenceReportService:
    """Generate an evidence-backed interview intelligence report."""

    def __init__(self) -> None:
        self._client = None
        self._llm_calls = 0
        self._warnings: list[str] = []
        self._started_at: datetime | None = None

    def _get_client(self):
        if self._client is None:
            client = create_ai_client().with_options(
                timeout=180.0,
                max_retries=2,
            )
            self._client = instructor.patch(client)
        return self._client

    async def _structured(
        self,
        *,
        response_model: type[BaseModel],
        system_prompt: str,
        user_prompt: str,
        temperature: float = 0.2,
    ) -> BaseModel:
        last_error: Exception | None = None
        for attempt in range(2):
            try:
                self._llm_calls += 1
                return await self._get_client().chat.completions.create(
                    model=settings.GROQ_LLM_MODEL,
                    response_model=response_model,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    temperature=temperature,
                )
            except Exception as error:  # pragma: no cover - network path
                last_error = error
                logger.warning(
                    "Structured report call failed (attempt %s): %s",
                    attempt + 1,
                    error,
                )
                if attempt == 0:
                    await asyncio.sleep(1.5)
        raise ReportGenerationError(
            f"Structured analysis failed for {response_model.__name__}: {last_error}"
        )

    # -- public entry point -------------------------------------------------

    async def generate(
        self,
        interview: Interview,
        *,
        candidate_name: str | None = None,
    ) -> ReportGenerationOutcome:
        self._llm_calls = 0
        self._warnings = []
        self._started_at = datetime.now(timezone.utc)

        ledger = build_evidence_ledger(
            interview,
            candidate_name=candidate_name,
        )
        substantive = ledger.substantive_turns

        if not substantive:
            reason = self._insufficient_reason(ledger)
            return ReportGenerationOutcome(
                report=None,
                insufficient_reason=reason,
                details={
                    "insufficient_data": True,
                    "reason": reason,
                    "availability": ledger.availability.model_dump(),
                    "question_count": ledger.metrics.question_count,
                    "answered_question_count": ledger.metrics.answered_question_count,
                    "substantive_answer_count": ledger.metrics.substantive_answer_count,
                    "notes": ledger.notes,
                },
            )

        question_analyses = await self._analyze_questions(ledger)
        code_analyses = await self._analyze_code(ledger)

        try:
            core = await self._synthesise_core(
                ledger, question_analyses, code_analyses
            )
        except Exception:
            logger.exception(
                "Core report synthesis failed for interview %s; "
                "building a limited evidence-only report",
                ledger.interview_id,
            )
            self._warnings.append(
                "AI competency synthesis could not be completed. Scores were "
                "withheld; the report contains only available transcript and "
                "question-level evidence."
            )
            core = self._fallback_core()

        coaching = await self._synthesise_coaching(
            ledger, question_analyses, code_analyses
        )
        roadmap = await self._synthesise_roadmap(
            ledger, question_analyses, code_analyses, core, coaching
        )

        report = self._compose_report(
            ledger,
            question_analyses,
            code_analyses,
            core,
            coaching,
            roadmap,
        )
        return ReportGenerationOutcome(report=report)

    def _fallback_core(self) -> CoreSynthesisOut:
        return CoreSynthesisOut(
            executive_summary=ExecutiveOut(
                performance_narrative=(
                    "A complete AI evaluation could not be generated. This "
                    "limited report preserves the stored interview evidence "
                    "without assigning unsupported competency scores."
                ),
                interviewer_impression=(
                    "No overall interviewer impression is available because "
                    "the AI synthesis step did not complete."
                ),
                most_important_improvement=(
                    "Retry report generation when the AI analysis service is "
                    "available."
                ),
            ),
            competencies=[
                CompetencyOut(
                    key=key,
                    summary="Insufficient evidence was available to evaluate this competency.",
                )
                for key in COMPETENCY_ORDER
            ],
            verdict=VerdictOut(
                candidate_profile=(
                    "A candidate profile could not be generated because the "
                    "AI synthesis step did not complete."
                ),
                technical_readiness=(
                    "Not evaluated; the AI synthesis step did not complete."
                ),
                communication_readiness=(
                    "Not evaluated; the AI synthesis step did not complete."
                ),
            ),
        )

    # -- insufficient data --------------------------------------------------

    def _insufficient_reason(self, ledger: InterviewEvidenceLedger) -> str:
        metrics = ledger.metrics
        if not ledger.turns:
            return (
                "No interview questions were stored for this session, so there "
                "is no evidence to evaluate."
            )
        if metrics.answered_question_count == 0:
            return (
                f"The interview contains {metrics.question_count} recorded "
                "question(s), but no candidate answer was stored for any of them."
            )
        return (
            f"The interview contains {metrics.answered_question_count} recorded "
            "answer(s), but none contains enough substance for a reliable "
            "evaluation. The report was not generated rather than inventing "
            "strengths, weaknesses, or scores."
        )

    # -- question analysis --------------------------------------------------

    async def _analyze_questions(
        self, ledger: InterviewEvidenceLedger
    ) -> list[AnswerAnalysis]:
        batches = [
            ledger.turns[index:index + 3]
            for index in range(0, len(ledger.turns), 3)
        ]
        semaphore = asyncio.Semaphore(2)

        async def run_batch(batch: list[EvidenceTurn]) -> list[AnswerAnalysis]:
            async with semaphore:
                return await self._analyze_question_batch(ledger, batch)

        results = await asyncio.gather(
            *(run_batch(batch) for batch in batches),
            return_exceptions=True,
        )
        by_number: dict[int, AnswerAnalysis] = {}
        for index, result in enumerate(results):
            if isinstance(result, Exception):
                self._warnings.append(
                    "One batch of question analyses could not be completed; "
                    "those questions are marked as unavailable."
                )
                logger.error("Question batch failed: %s", result)
                for turn in batches[index]:
                    by_number[turn.question_number] = self._fallback_question(
                        turn,
                        "A structured analysis could not be completed for this question.",
                    )
            else:
                for analysis in result:
                    by_number[analysis.question_number] = analysis

        for turn in ledger.turns:
            if turn.question_number not in by_number:
                by_number[turn.question_number] = self._fallback_question(
                    turn,
                    "The structured analysis did not return this question.",
                )

        return [by_number[turn.question_number] for turn in ledger.turns]

    async def _analyze_question_batch(
        self,
        ledger: InterviewEvidenceLedger,
        batch: list[EvidenceTurn],
    ) -> list[AnswerAnalysis]:
        system_prompt = (
            "You are a demanding but fair senior interviewer writing an "
            "evidence-based assessment. You may only use the supplied transcript "
            "and stored assessments. Never invent candidate statements, metrics, "
            "or achievements. Questions are provided with fixed numbers; return "
            "exactly one analysis per provided question and preserve those numbers."
        )
        user_prompt = f"""Analyse each interview answer below.

{_job_prompt(ledger)}

Resume context:
{_resume_prompt(ledger)}

{_question_prompt_batch(batch)}

For EVERY question:
- Classify the question type: technical, behavioral, situational, coding,
  experience, or other.
- Judge correctness as correct, partially_correct, incorrect, open_ended, or
  no_answer. Behavioral/experience questions are open_ended, not correct or
  incorrect. If there is no recorded answer, use no_answer.
- Explain what was correct, incorrect, and missing using only the actual answer.
- State the interviewer's expectation at a realistic interview level.
- Write an ideal interview-level answer and an improved version of the
  candidate's answer. Do not claim the candidate said anything they did not say.
- Suggest follow-up questions a real interviewer would ask.
- Suggest specific learning recommendations that follow from this answer.
- Award a score from 0-100 only when the answer provides enough evidence.
  Otherwise leave score_value null. Justify every score with concrete evidence.
- evidence_quotes must be short verbatim excerpts copied from the candidate's
  answer. Use an empty list when there is no answer. Do not paraphrase quotes.
- Keep bullet lists to 2-4 items. Be direct and specific; avoid generic praise.

Reference answers are stored interview data and may be used as expected points.
Return exactly {len(batch)} analyses with these question numbers: {
            ', '.join(str(t.question_number) for t in batch)
        }."""

        result = await self._structured(
            response_model=QuestionBatchOut,
            system_prompt=system_prompt,
            user_prompt=user_prompt,
        )
        assert isinstance(result, QuestionBatchOut)
        by_number = {item.question_number: item for item in result.analyses}
        analyses: list[AnswerAnalysis] = []
        for turn in batch:
            output = by_number.get(turn.question_number)
            if not output:
                analyses.append(self._fallback_question(
                    turn,
                    "The structured analysis did not return this question.",
                ))
            else:
                analyses.append(self._compose_question(turn, output, ledger))
        return analyses

    def _compose_question(
        self,
        turn: EvidenceTurn,
        output: QuestionAnalysisOut,
        ledger: InterviewEvidenceLedger,
    ) -> AnswerAnalysis:
        answer = turn.candidate_answer or ""
        status = output.answer_status
        if not answer.strip():
            status = "no_answer"
        elif output.question_type in ("behavioral", "experience", "situational"):
            status = "open_ended"

        evidence = _verified_citations(
            output.evidence_quotes,
            ledger,
            question_number=turn.question_number,
        )
        if not evidence and answer.strip():
            evidence = [EvidenceCitation(
                quote=_excerpt(answer, 320),
                source="candidate_answer",
                question_number=turn.question_number,
            )]
        score_value = output.score_value
        if status == "no_answer" or not answer.strip():
            score_value = None

        return AnswerAnalysis(
            question_number=turn.question_number,
            question=turn.question,
            question_type=output.question_type if output.question_type else (
                turn.question_type_hint
                if turn.question_type_hint in (
                    "technical", "behavioral", "situational", "coding",
                    "experience", "other",
                )
                else "other"
            ),
            candidate_answer=answer,
            answer_status=status,
            correctness_explanation=_clean_text(
                output.correctness_explanation,
                "Insufficient evidence was available to explain correctness.",
                1200,
            ),
            what_was_correct=_clean_list(output.what_was_correct),
            what_was_incorrect=_clean_list(output.what_was_incorrect),
            what_was_missing=_clean_list(output.what_was_missing),
            interviewer_expectation=_clean_text(
                output.interviewer_expectation,
                (
                    f"A strong answer would cover: {turn.reference_answer}"
                    if turn.reference_answer else
                    "The expected answer could not be reconstructed from the stored evidence."
                ),
                1800,
            ),
            ideal_answer=_clean_text(
                output.ideal_answer,
                turn.reference_answer or "",
                2500,
            ),
            improved_answer=_clean_text(output.improved_answer, "", 2200),
            follow_up_questions=_clean_list(output.follow_up_questions, 4),
            learning_recommendations=_clean_list(
                output.learning_recommendations, 5
            ),
            score=_make_score(
                score_value,
                output.score_justification,
                evidence,
                default_justification=(
                    "Insufficient evidence was available to score this answer."
                ),
            ),
            analysis_status="complete",
        )

    def _fallback_question(
        self, turn: EvidenceTurn, reason: str
    ) -> AnswerAnalysis:
        answer = turn.candidate_answer or ""
        evidence: list[EvidenceCitation] = []
        if answer.strip():
            evidence = [EvidenceCitation(
                quote=_excerpt(answer, 320),
                source="candidate_answer",
                question_number=turn.question_number,
            )]
        reference = (turn.reference_answer or "").strip()
        return AnswerAnalysis(
            question_number=turn.question_number,
            question=turn.question,
            question_type=(
                turn.question_type_hint
                if turn.question_type_hint in (
                    "technical", "behavioral", "situational", "coding",
                    "experience", "other",
                )
                else "other"
            ),
            candidate_answer=answer,
            answer_status="no_answer" if not answer.strip() else "not_evaluated",
            correctness_explanation=(
                "No answer was recorded for this question."
                if not answer.strip() else reason
            ),
            what_was_correct=[],
            what_was_incorrect=[],
            what_was_missing=[],
            interviewer_expectation=(
                f"A strong answer would cover: {reference}"
                if reference else
                "The expected answer could not be reconstructed from the stored evidence."
            ),
            ideal_answer=reference,
            improved_answer="",
            follow_up_questions=[],
            learning_recommendations=[],
            score=Score(
                value=None,
                classification="Insufficient evidence",
                justification=reason,
                evidence=evidence,
            ),
            analysis_status="unavailable",
        )

    # -- code analysis ------------------------------------------------------

    async def _analyze_code(
        self, ledger: InterviewEvidenceLedger
    ) -> list[CodeSubmissionAnalysis]:
        if not ledger.code_submissions:
            return []
        try:
            output = await self._structured(
                response_model=CodeBatchOut,
                system_prompt=(
                    "You are a senior engineer reviewing submitted interview "
                    "code. Use only the supplied code, execution output, and "
                    "stored review. Do not claim tests passed unless the "
                    "execution result proves it. Be specific about edge cases "
                    "and complexity."
                ),
                user_prompt=f"""Review the actual submitted code below.

{_job_prompt(ledger)}

{_code_prompt_digest(ledger)}

For every submission, evaluate:
- problem understanding
- approach selection
- logical reasoning
- algorithm selection
- edge cases
- optimization opportunities
- time complexity
- space complexity
- code quality and readability
- a score from 0-100 only if the code gives enough evidence

Execution results are from the sandbox runner. If no test suite was attached,
say it executed successfully, not that tests passed. If no execution result is
stored, say it was not executed. evidence_quotes must be short verbatim
excerpts copied from the submitted code.
Return one analysis per submission index: {
                ', '.join(str(s.submission_index) for s in ledger.code_submissions)
            }.""",
            )
            assert isinstance(output, CodeBatchOut)
            by_index = {item.submission_index: item for item in output.analyses}
            analyses = []
            for submission in ledger.code_submissions:
                item = by_index.get(submission.submission_index)
                if item:
                    analyses.append(self._compose_code(submission, item, ledger))
                else:
                    analyses.append(self._fallback_code(submission, ledger))
            return analyses
        except Exception as error:
            logger.error("Code analysis failed: %s", error)
            self._warnings.append(
                "The narrative code review could not be completed; stored "
                "execution and code-quality evidence is shown instead."
            )
            return [
                self._fallback_code(submission, ledger)
                for submission in ledger.code_submissions
            ]

    def _compose_code(self, submission, output: CodeAnalysisOut, ledger) -> CodeSubmissionAnalysis:
        execution = submission.execution_result or {}
        if not submission.execution_result:
            execution_status = "not_executed"
            execution_summary = "No execution result was stored for this submission."
        elif execution.get("success"):
            execution_status = "executed_successfully"
            stdout = _excerpt(str(execution.get("stdout") or ""), 400)
            execution_summary = (
                f"Executed successfully in "
                f"{execution.get('execution_time_ms', 0)} ms."
                + (f" Output: {stdout}" if stdout else "")
            )
        else:
            execution_status = "execution_failed"
            stderr = _excerpt(
                str(execution.get("stderr") or execution.get("error") or ""), 400
            )
            execution_summary = (
                f"Execution exited with code {execution.get('exit_code')}."
                + (f" Error output: {stderr}" if stderr else "")
            )

        evidence = _verified_citations(
            output.evidence_quotes, ledger, source="code"
        )
        if not evidence:
            evidence = [EvidenceCitation(
                quote=_excerpt(submission.code, 320),
                source="code",
            )]
        return CodeSubmissionAnalysis(
            submission_index=submission.submission_index,
            language=submission.language,
            code=submission.code,
            execution_status=execution_status,
            execution_summary=execution_summary,
            problem_understanding=_clean_text(
                output.problem_understanding,
                "Insufficient evidence to assess problem understanding.",
            ),
            approach_selection=_clean_text(
                output.approach_selection,
                "Insufficient evidence to assess approach selection.",
            ),
            logical_reasoning=_clean_text(
                output.logical_reasoning,
                "Insufficient evidence to assess logical reasoning.",
            ),
            algorithm_selection=_clean_text(
                output.algorithm_selection,
                "Insufficient evidence to assess algorithm selection.",
            ),
            edge_cases=_clean_text(
                output.edge_cases,
                "Insufficient evidence to assess edge-case coverage.",
            ),
            optimization=_clean_text(
                output.optimization,
                "Insufficient evidence to assess optimization.",
            ),
            time_complexity=_clean_text(output.time_complexity, "Not evaluated", 300),
            space_complexity=_clean_text(output.space_complexity, "Not evaluated", 300),
            complexity_confidence=output.complexity_confidence,
            code_quality=_clean_text(
                output.code_quality,
                "Insufficient evidence to assess code quality.",
            ),
            score=_make_score(
                output.score_value,
                output.score_justification,
                evidence,
                default_justification=(
                    "Insufficient evidence was available to score this submission."
                ),
            ),
            analysis_status="complete",
        )

    def _fallback_code(self, submission, ledger) -> CodeSubmissionAnalysis:
        execution = submission.execution_result or {}
        quality = submission.code_quality or {}
        if not submission.execution_result:
            execution_status = "not_executed"
            execution_summary = "No execution result was stored for this submission."
        elif execution.get("success"):
            execution_status = "executed_successfully"
            execution_summary = (
                f"Executed successfully in "
                f"{execution.get('execution_time_ms', 0)} ms."
            )
        else:
            execution_status = "execution_failed"
            execution_summary = (
                f"Execution exited with code {execution.get('exit_code')}."
            )

        stored_quality = quality.get("quality_score")
        score_value = (
            round(float(stored_quality) * 100)
            if isinstance(stored_quality, (int, float))
            else None
        )
        evidence = [EvidenceCitation(
            quote=_excerpt(submission.code, 320),
            source="code",
        )]
        quality_text_parts = []
        if quality.get("feedback"):
            quality_text_parts.append(str(quality["feedback"]))
        if quality.get("strengths"):
            quality_text_parts.append(
                "Strengths: " + "; ".join(map(str, quality["strengths"]))
            )
        if quality.get("weaknesses"):
            quality_text_parts.append(
                "Weaknesses: " + "; ".join(map(str, quality["weaknesses"]))
            )
        code_quality_text = " ".join(quality_text_parts) or (
            "A stored code-quality review is not available for this submission."
        )
        return CodeSubmissionAnalysis(
            submission_index=submission.submission_index,
            language=submission.language,
            code=submission.code,
            execution_status=execution_status,
            execution_summary=execution_summary,
            problem_understanding="A narrative review could not be generated.",
            approach_selection="A narrative review could not be generated.",
            logical_reasoning="A narrative review could not be generated.",
            algorithm_selection="A narrative review could not be generated.",
            edge_cases="A narrative review could not be generated.",
            optimization="A narrative review could not be generated.",
            time_complexity="Not evaluated",
            space_complexity="Not evaluated",
            complexity_confidence="unknown",
            code_quality=code_quality_text,
            score=_make_score(
                score_value,
                (
                    "Score taken from the stored code-quality review."
                    if score_value is not None else
                    "No evidence-backed code score was available."
                ),
                evidence,
                default_justification=(
                    "No evidence-backed code score was available."
                ),
            ),
            analysis_status="limited",
        )

    # -- core synthesis -----------------------------------------------------

    async def _synthesise_core(
        self,
        ledger: InterviewEvidenceLedger,
        analyses: list[AnswerAnalysis],
        code_analyses: list[CodeSubmissionAnalysis],
    ) -> CoreSynthesisOut:
        code_summary = "\n".join(
            f"Code {item.submission_index}: score="
            f"{item.score.value if item.score.value is not None else 'not scored'}; "
            f"{item.code_quality[:240]}"
            for item in code_analyses
        ) or "No code submissions."

        user_prompt = f"""Write the senior interviewer's core evaluation of this
specific interview. Use ONLY the evidence supplied.

Interview: {ledger.title}
Question style: {ledger.question_style}
Duration: {ledger.duration_minutes or 'unknown'} minutes
{_job_prompt(ledger)}

Resume context:
{_resume_prompt(ledger)}

Deterministic transcript metrics:
{_metrics_prompt(ledger)}

Question-level analyses:
{_analysis_prompt_digest(analyses)}

Code:
{code_summary}

Requirements:
- Evaluate exactly these six competencies, each exactly once: technical_knowledge,
  communication, problem_solving, code_quality, answer_structure,
  practical_understanding.
- score_value must be 0-100 or null. Use null when the evidence is insufficient.
- If no code was submitted, code_quality must be null and its summary must say it
  was not evaluated.
- Every competency score needs evidence_question_numbers pointing to real
  question numbers and/or verbatim evidence_quotes from candidate answers.
- Never invent audio, tone, emotion, confidence, or speaking-speed evidence.
- what_went_well and what_was_missing must be concrete and short (2-4 items).
- The executive summary must be specific to this interview, not generic advice.
- The verdict is a practice assessment. Do not predict hiring outcomes or
  guarantee employment.
- Keep prose tight and useful. No emojis. No markdown formatting."""

        result = await self._structured(
            response_model=CoreSynthesisOut,
            system_prompt=(
                "You are a senior technical interviewer and career coach. Your "
                "writing is precise, evidence-based, and honest about missing "
                "data. You never fabricate scores or candidate achievements."
            ),
            user_prompt=user_prompt,
        )
        assert isinstance(result, CoreSynthesisOut)
        return result

    # -- coaching synthesis -------------------------------------------------

    async def _synthesise_coaching(
        self,
        ledger: InterviewEvidenceLedger,
        analyses: list[AnswerAnalysis],
        code_analyses: list[CodeSubmissionAnalysis],
    ) -> CoachingOut:
        user_prompt = f"""Analyse mistakes and communication for this interview.

{_job_prompt(ledger)}

Deterministic transcript metrics (these are the only quantitative
communication data available):
{_metrics_prompt(ledger)}

Question-level analyses:
{_analysis_prompt_digest(analyses)}

Requirements:
- Mistakes must be grounded in specific answers. Use question_numbers from the
  list above. Explain the root cause, the correction, and how to prevent it.
- Do not claim a repeated mistake unless the same pattern appears in at least
  two distinct questions.
- If there are no material mistakes, return an empty list and say so honestly.
- Communication metrics must rely on the transcript only. Audio delivery was NOT
  recorded; never discuss speaking speed, pauses, tone, emotion, confidence, or
  nervousness.
- For each communication metric, status is evaluated only when transcript
  evidence exists; otherwise insufficient_evidence.
- Quote verbatim candidate text in evidence_quotes. Do not invent quotes.
- Relevance and structure should reference concrete answers.
- Keep the summary concise and avoid repeating the question analysis verbatim."""

        try:
            result = await self._structured(
                response_model=CoachingOut,
                system_prompt=(
                    "You are an expert interview coach. You are candid about "
                    "mistakes, specific about fixes, and careful never to invent "
                    "audio or behavioural measurements."
                ),
                user_prompt=user_prompt,
            )
            assert isinstance(result, CoachingOut)
            return result
        except Exception as error:
            logger.error("Coaching synthesis failed: %s", error)
            self._warnings.append(
                "The communication and mistake synthesis could not be completed; "
                "only deterministic transcript metrics are shown."
            )
            return CoachingOut(
                mistakes_summary=(
                    "A structured mistake analysis could not be completed for "
                    "this interview."
                ),
                mistakes=[],
                communication=CommunicationOut(
                    summary=(
                        "The narrative communication analysis could not be "
                        "completed. Deterministic transcript metrics are shown."
                    )
                ),
            )

    # -- roadmap synthesis --------------------------------------------------

    async def _synthesise_roadmap(
        self,
        ledger: InterviewEvidenceLedger,
        analyses: list[AnswerAnalysis],
        code_analyses: list[CodeSubmissionAnalysis],
        core: CoreSynthesisOut,
        coaching: CoachingOut,
    ) -> RoadmapOut:
        try:
            result = await self._structured(
                response_model=RoadmapOut,
                system_prompt=(
                    "You are a pragmatic interview coach building a short, "
                    "personalised study plan from actual interview evidence. "
                    "Never recommend topics unrelated to the evidence."
                ),
                user_prompt=f"""Build a personalised learning roadmap for this candidate.

Interview: {ledger.title}
{_job_prompt(ledger)}

Question-level analyses:
{_analysis_prompt_digest(analyses)}

Code:
{_code_prompt_digest(ledger) if ledger.code_submissions else 'No code submitted.'}

Competency evidence:
{chr(10).join(
    f"{item.key}: score={item.score_value}, missing={'; '.join(item.what_was_missing[:3])}"
    for item in core.competencies
)}

Mistakes identified:
{chr(10).join(
    f"- {item.title} (Q{', Q'.join(map(str, item.question_numbers)) or 'no question'})"
    for item in coaching.mistakes
) or "None identified."}

Requirements:
- Provide at most five priorities, ordered by importance. Only include a
  priority that is supported by the evidence above.
- Every priority must reference real question numbers.
- Concepts, exercises, and revision questions must follow directly from those
  priorities. No generic study lists.
- The daily plan should be 5 days, practical, and achievable in 45-90 minutes
  per day.
- The next mock interview should target the identified gaps.
- Select 1-3 questions for ideal-answer comparison. Only select questions that
  have a recorded candidate answer. Explain why the excellent answer is better.
- Do not add audio or emotional claims.
- No emojis. No markdown formatting.""",
            )
            assert isinstance(result, RoadmapOut)
            return result
        except Exception as error:
            logger.error("Roadmap synthesis failed: %s", error)
            self._warnings.append(
                "The personalised roadmap synthesis failed; a minimal plan was "
                "built from the evaluated gaps."
            )
            return RoadmapOut(
                summary=(
                    "The detailed roadmap could not be generated. Use the "
                    "evaluated gaps and question-level feedback as your starting "
                    "point."
                ),
            )

    # -- composition --------------------------------------------------------

    def _compose_report(
        self,
        ledger: InterviewEvidenceLedger,
        analyses: list[AnswerAnalysis],
        code_analyses: list[CodeSubmissionAnalysis],
        core: CoreSynthesisOut,
        coaching: CoachingOut,
        roadmap: RoadmapOut,
    ) -> InterviewIntelligenceReport:
        competency_map = {item.key: item for item in core.competencies}
        competencies: list[CompetencyEvaluation] = []
        for key in COMPETENCY_ORDER:
            output = competency_map.get(key)
            competencies.append(self._compose_competency(key, output, ledger, analyses))

        overall = self._overall_score(competencies)
        executive = self._compose_executive(
            core.executive_summary, overall, competencies, analyses, roadmap
        )
        communication = self._compose_communication(
            coaching.communication, ledger, analyses
        )
        mistakes = self._compose_mistakes(coaching, ledger)
        problem_solving = self._compose_problem_solving(code_analyses)
        comparisons = self._compose_comparisons(roadmap, analyses)
        learning = self._compose_roadmap(roadmap, competencies, mistakes, analyses)
        verdict = self._compose_verdict(
            core.verdict, overall, competencies, executive, learning
        )

        generated_at = datetime.now(timezone.utc)
        duration = (
            (generated_at - self._started_at).total_seconds()
            if self._started_at else 0.0
        )
        availability = DataAvailability(
            transcript_available=ledger.availability.transcript_available,
            audio_available=False,
            code_available=ledger.availability.code_available,
            resume_available=ledger.availability.resume_available,
            job_description_available=ledger.availability.job_description_available,
            reference_answers_available=ledger.availability.reference_answers_available,
            question_metadata_available=ledger.availability.question_metadata_available,
            notes=ledger.notes,
        )

        warnings = list(dict.fromkeys(self._warnings))
        if not availability.audio_available:
            warnings.append(
                "Audio delivery was not evaluated because no recording or "
                "word-level timing data is stored."
            )

        return InterviewIntelligenceReport(
            generated_at=generated_at,
            candidate=CandidateMetadata(
                name=ledger.candidate_name,
                target_role=ledger.title,
                resume_available=availability.resume_available,
            ),
            interview=InterviewMetadata(
                interview_id=ledger.interview_id,
                title=ledger.title,
                question_style=ledger.question_style,
                started_at=(
                    datetime.fromisoformat(ledger.started_at)
                    if ledger.started_at else None
                ),
                completed_at=(
                    datetime.fromisoformat(ledger.completed_at)
                    if ledger.completed_at else None
                ),
                duration_minutes=ledger.duration_minutes,
                question_count=ledger.metrics.question_count,
                answered_question_count=ledger.metrics.answered_question_count,
                code_submission_count=len(ledger.code_submissions),
                job_description_available=availability.job_description_available,
                resume_available=availability.resume_available,
                topics_covered=ledger.topics_covered,
            ),
            data_availability=availability,
            executive_summary=executive,
            competency_evaluations=competencies,
            question_analyses=analyses,
            mistake_intelligence=mistakes,
            communication_analysis=communication,
            problem_solving_analysis=problem_solving,
            ideal_answer_comparisons=comparisons,
            learning_roadmap=learning,
            interviewer_verdict=verdict,
            generation=GenerationMetadata(
                model=settings.GROQ_LLM_MODEL,
                generated_at=generated_at,
                duration_seconds=round(duration, 1),
                llm_calls=self._llm_calls,
                warnings=warnings,
                evidence_coverage=(
                    f"{ledger.metrics.answered_question_count} of "
                    f"{ledger.metrics.question_count} questions answered; "
                    f"{len(ledger.code_submissions)} code submission(s); "
                    "audio unavailable."
                ),
            ),
        )

    def _compose_competency(
        self,
        key: str,
        output: Optional[CompetencyOut],
        ledger: InterviewEvidenceLedger,
        analyses: list[AnswerAnalysis],
    ) -> CompetencyEvaluation:
        label = COMPETENCY_LABELS[key]
        numbers = _valid_question_numbers(
            output.evidence_question_numbers if output else [], ledger
        )
        citations = _citations_from_numbers(numbers, ledger)
        verified = _verified_citations(
            output.evidence_quotes if output else [], ledger
        )
        for citation in verified:
            if len(citations) >= 4:
                break
            if not any(
                _normalise_space(c.quote) == _normalise_space(citation.quote)
                for c in citations
            ):
                citations.append(citation)

        if key == "code_quality" and not ledger.code_submissions:
            return CompetencyEvaluation(
                key=key,
                label=label,
                score=Score(
                    value=None,
                    classification="Insufficient evidence",
                    justification=(
                        "No code was submitted during this interview, so code "
                        "quality was not evaluated."
                    ),
                    evidence=[],
                ),
                summary=(
                    "Code quality was not evaluated because no code submission "
                    "was recorded."
                ),
                what_went_well=[],
                what_was_missing=[],
                why_it_matters=COMPETENCY_WHY[key],
                improvement_advice=[
                    "Attempt at least one coding question so code quality can be "
                    "evaluated in your next mock interview."
                ],
                evidence=[],
            )

        if key == "code_quality" and ledger.code_submissions:
            code_citations = [
                EvidenceCitation(
                    quote=_excerpt(submission.code, 320),
                    source="code",
                )
                for submission in ledger.code_submissions[:2]
            ]
            citations = citations + code_citations

        summary = _clean_text(
            output.summary if output else "",
            (
                "Insufficient evidence was available to evaluate this competency."
            ),
            1200,
        )
        score_value = output.score_value if output else None
        if score_value is not None and not citations:
            score_value = None
        score = _make_score(
            score_value,
            output.score_justification if output else "",
            citations,
            default_justification=(
                "Insufficient evidence was available to evaluate this competency."
            ),
        )
        if score.value is None and not citations:
            summary = (
                "Insufficient evidence was available to evaluate this competency."
            )

        advice = _clean_list(output.improvement_advice if output else [], 4)
        if not advice:
            lowest = sorted(
                (a for a in analyses if a.score.value is not None),
                key=lambda a: a.score.value or 0,
            )[:1]
            if lowest:
                advice = lowest[0].learning_recommendations[:3]
            if not advice:
                advice = [
                    "Revisit the question-level evidence in this report and "
                    "practise the weakest answers out loud."
                ]

        return CompetencyEvaluation(
            key=key,
            label=label,
            score=score,
            summary=summary,
            what_went_well=_clean_list(output.what_went_well if output else [], 4),
            what_was_missing=_clean_list(output.what_was_missing if output else [], 4),
            why_it_matters=_clean_text(
                output.why_it_matters if output else "",
                COMPETENCY_WHY[key],
                800,
            ),
            improvement_advice=advice,
            evidence=citations[:5],
        )

    def _overall_score(
        self, competencies: list[CompetencyEvaluation]
    ) -> Optional[int]:
        available = {
            competency.key: competency.score.value
            for competency in competencies
            if competency.score.value is not None
        }
        if len(available) < 3:
            return None
        if not any(
            key in available
            for key in ("technical_knowledge", "problem_solving", "communication")
        ):
            return None
        weighted = 0.0
        total_weight = 0.0
        for key, value in available.items():
            weight = _SCORE_WEIGHTS.get(key, 0.0)
            if weight <= 0:
                continue
            weighted += value * weight
            total_weight += weight
        if total_weight == 0:
            return None
        return int(round(weighted / total_weight))

    def _compose_executive(
        self,
        output: ExecutiveOut,
        overall: Optional[int],
        competencies: list[CompetencyEvaluation],
        analyses: list[AnswerAnalysis],
        roadmap: RoadmapOut,
    ) -> ExecutiveSummary:
        strengths = _clean_list(output.strengths, 5)
        weaknesses = _clean_list(output.critical_weaknesses, 5)
        if not strengths:
            for competency in competencies:
                strengths.extend(competency.what_went_well)
                if len(strengths) >= 5:
                    break
            strengths = _clean_list(strengths, 5)
        if not weaknesses:
            ordered = sorted(
                (
                    c for c in competencies
                    if c.score.value is not None
                ),
                key=lambda c: c.score.value or 0,
            )
            for competency in ordered:
                weaknesses.extend(competency.what_was_missing)
                if len(weaknesses) >= 5:
                    break
            weaknesses = _clean_list(weaknesses, 5)

        narrative = _clean_text(
            output.performance_narrative,
            (
                "The available interview evidence was analysed question by "
                "question. Read the competency and question sections for the "
                "specific evidence behind this assessment."
            ),
            2500,
        )
        impression = _clean_text(
            output.interviewer_impression,
            (
                "The interviewer impression is limited to the evidence stored "
                "for this session. It is a practice assessment, not a hiring "
                "decision."
            ),
            1500,
        )
        improvement = _clean_text(
            output.most_important_improvement,
            (
                roadmap.priorities[0].action
                if roadmap.priorities and roadmap.priorities[0].action
                else (
                    "Complete a full mock interview with clear, structured "
                    "answers so your performance can be evaluated reliably."
                )
            ),
            900,
        )

        return ExecutiveSummary(
            overall_score=overall,
            score_classification=score_band(overall),
            score_interpretation=_score_interpretation(overall),
            performance_narrative=narrative,
            strengths=strengths,
            critical_weaknesses=weaknesses,
            interviewer_impression=impression,
            most_important_improvement=improvement,
        )

    def _compose_communication(
        self,
        output: CommunicationOut,
        ledger: InterviewEvidenceLedger,
        analyses: list[AnswerAnalysis],
    ) -> CommunicationAnalysis:
        answer_count = ledger.metrics.answered_question_count
        evidence_numbers = [
            analysis.question_number
            for analysis in analyses
            if analysis.candidate_answer.strip()
        ]

        def metric(
            metric_out: MetricOut,
            *,
            details: Optional[str] = None,
        ) -> MetricResult:
            if answer_count == 0:
                return MetricResult(
                    status="insufficient_evidence",
                    assessment=(
                        "No candidate answers were recorded, so this metric "
                        "could not be evaluated."
                    ),
                    details=None,
                    evidence=[],
                )
            citations = _verified_citations(
                metric_out.evidence_quotes, ledger
            )
            numbers = _valid_question_numbers(
                metric_out.evidence_question_numbers, ledger
            )
            if not citations:
                citations = _citations_from_numbers(numbers[:2], ledger, max_items=2)
            if not citations and evidence_numbers:
                citations = _citations_from_numbers(
                    evidence_numbers[:1], ledger, max_items=1
                )
            status = metric_out.status
            if status == "not_available":
                status = "insufficient_evidence"
            return MetricResult(
                status=status,
                assessment=_clean_text(
                    metric_out.assessment,
                    "Insufficient transcript evidence was available for this metric.",
                    900,
                ),
                details=details,
                evidence=citations,
            )

        metrics = ledger.metrics
        repeated_details = (
            "; ".join(metrics.repeated_phrases)
            if metrics.repeated_phrases else
            "No repeated four-word content phrases were detected across answers."
        )
        if metrics.duplicate_answers:
            repeated_details += " Duplicate answers: " + "; ".join(
                metrics.duplicate_answers
            )
        filler_details = (
            f"{metrics.filler_total} common filler occurrence(s) in "
            f"{metrics.total_words} words "
            f"({metrics.filler_per_100_words} per 100 words)."
            if metrics.total_words else
            "No candidate answer text was available."
        )
        conciseness_details = (
            f"Average answer length {metrics.average_words} words; "
            f"range {metrics.shortest_answer_words}-{metrics.longest_answer_words}; "
            f"{metrics.short_answer_count} short answer(s) and "
            f"{metrics.long_answer_count} long answer(s)."
            if metrics.answer_count else
            "No candidate answer text was available."
        )

        return CommunicationAnalysis(
            summary=_clean_text(
                output.summary,
                (
                    "Only transcript-based communication evidence is available "
                    "for this interview."
                ),
                1200,
            ),
            clarity=metric(output.clarity),
            explanation_structure=metric(output.explanation_structure),
            repetition=metric(output.repetition, details=repeated_details),
            filler_words=metric(output.filler_words, details=filler_details),
            relevance=metric(output.relevance),
            conciseness=metric(output.conciseness, details=conciseness_details),
            audio=AudioMetrics(),
        )

    def _compose_mistakes(
        self,
        output: CoachingOut,
        ledger: InterviewEvidenceLedger,
    ) -> MistakeIntelligence:
        mistakes: list[MistakeItem] = []
        by_title: dict[str, MistakeItem] = {}

        for item in output.mistakes[:8]:
            numbers = _valid_question_numbers(item.question_numbers, ledger)
            citations = _verified_citations(item.evidence_quotes, ledger)
            if not citations:
                citations = _citations_from_numbers(numbers[:2], ledger)
            if not numbers and citations:
                for citation in citations:
                    number = _find_question_number_for_text(citation.quote, ledger)
                    if number and number not in numbers:
                        numbers.append(number)
            if not numbers and not citations:
                continue
            title_key = _normalise_space(item.title)
            existing = by_title.get(title_key)
            if existing:
                for number in numbers:
                    if number not in existing.question_numbers:
                        existing.question_numbers.append(number)
                for citation in citations[:3]:
                    if not any(
                        _normalise_space(existing_citation.quote)
                        == _normalise_space(citation.quote)
                        for existing_citation in existing.evidence
                    ):
                        existing.evidence.append(citation)
                existing.evidence = existing.evidence[:3]
                continue

            category = item.category
            if not citations and numbers:
                citations = _citations_from_numbers(numbers[:2], ledger)
            mistake = MistakeItem(
                category=category,
                title=_clean_text(item.title, "Unlabelled mistake", 200),
                severity=item.severity,
                question_numbers=numbers,
                evidence=citations[:3],
                explanation=_clean_text(
                    item.explanation,
                    "No explanation was available for this mistake.",
                    1200,
                ),
                root_cause=_clean_text(
                    item.root_cause,
                    "The root cause was not reconstructed from the evidence.",
                    800,
                ),
                correction=_clean_text(
                    item.correction,
                    "Rework this answer with the missing points included.",
                    800,
                ),
                prevention=_clean_text(
                    item.prevention,
                    "Practise the same question again and check the answer "
                    "against the expected points.",
                    800,
                ),
                recurrence="single_occurrence",
            )
            by_title[title_key] = mistake
            mistakes.append(mistake)

        for mistake in mistakes:
            distinct_questions = set(mistake.question_numbers)
            if len(distinct_questions) >= 2:
                mistake.recurrence = "repeated"
            if (
                mistake.category == "repeated_mistake"
                and len(distinct_questions) < 2
            ):
                mistake.category = "other"
                mistake.recurrence = "single_occurrence"
            if (
                mistake.recurrence != "repeated"
                and mistake.category == "repeated_mistake"
            ):
                mistake.category = "other"

        if not mistakes:
            if ledger.metrics.substantive_answer_count == 0:
                summary = (
                    "Insufficient evidence was available to identify mistakes "
                    "in this interview."
                )
            else:
                summary = (
                    "No material mistakes were detected in the recorded answers. "
                    "That does not mean the interview was flawless; it means no "
                    "clear error was supported by the available evidence."
                )
        else:
            summary = _clean_text(
                output.mistakes_summary,
                "The following mistakes are supported by specific answers.",
                900,
            )
            if (
                not any(m.recurrence == "repeated" for m in mistakes)
                and re.search(r"\b(repeat|recurring|recurred)\b", summary, re.I)
            ):
                summary = (
                    "The following mistakes are supported by specific answers. "
                    "None was confirmed as a repeated pattern across multiple "
                    "different questions."
                )

        positive = _clean_text(
            output.positive_note or "",
            "", 600,
        ) or None
        return MistakeIntelligence(
            summary=summary,
            mistakes=mistakes,
            positive_note=positive,
        )

    def _compose_problem_solving(
        self, code_analyses: list[CodeSubmissionAnalysis]
    ) -> ProblemSolvingAnalysis:
        if not code_analyses:
            return ProblemSolvingAnalysis(
                status="not_evaluated",
                summary=(
                    "No code was submitted during this interview, so "
                    "problem-solving with code was not evaluated."
                ),
                submissions=[],
                missing_data_note=(
                    "A coding question with a submitted solution is required "
                    "before code-based problem-solving can be assessed."
                ),
            )
        scored = [c.score.value for c in code_analyses if c.score.value is not None]
        summary = (
            f"{len(code_analyses)} code submission(s) were reviewed. "
            + (
                f"The average evidence-backed code score was "
                f"{round(sum(scored) / len(scored))}/100."
                if scored else
                "No reliable code score could be calculated from the available "
                "execution and review evidence."
            )
        )
        return ProblemSolvingAnalysis(
            status="evaluated",
            summary=summary,
            submissions=code_analyses,
            missing_data_note=None,
        )

    def _compose_comparisons(
        self,
        roadmap: RoadmapOut,
        analyses: list[AnswerAnalysis],
    ) -> list[IdealAnswerComparison]:
        by_number = {analysis.question_number: analysis for analysis in analyses}
        comparisons: list[IdealAnswerComparison] = []
        for item in roadmap.comparisons:
            analysis = by_number.get(item.question_number)
            if not analysis or not analysis.candidate_answer.strip():
                continue
            if not analysis.ideal_answer.strip():
                continue
            comparisons.append(IdealAnswerComparison(
                question_number=item.question_number,
                selection_reason=_clean_text(
                    item.selection_reason,
                    "Selected to show the gap between the recorded answer and "
                    "the interview-level expectation.",
                    600,
                ),
                original_answer=analysis.candidate_answer,
                improved_answer=analysis.improved_answer or analysis.candidate_answer,
                excellent_answer=analysis.ideal_answer,
                why_excellent_is_better=_clean_list(
                    item.why_excellent_is_better or analysis.what_was_missing,
                    4,
                ),
            ))
            if len(comparisons) >= 3:
                break

        if not comparisons:
            answered = [
                analysis for analysis in analyses
                if analysis.candidate_answer.strip() and analysis.ideal_answer.strip()
            ]
            answered.sort(key=lambda analysis: (
                analysis.score.value is None,
                analysis.score.value if analysis.score.value is not None else 100,
            ))
            for analysis in answered[:3]:
                comparisons.append(IdealAnswerComparison(
                    question_number=analysis.question_number,
                    selection_reason=(
                        "Selected because it shows the clearest gap between the "
                        "submitted answer and the interview-level expectation."
                    ),
                    original_answer=analysis.candidate_answer,
                    improved_answer=(
                        analysis.improved_answer or analysis.candidate_answer
                    ),
                    excellent_answer=analysis.ideal_answer,
                    why_excellent_is_better=_clean_list(
                        analysis.what_was_missing, 4
                    ) or [
                        "The excellent answer is more complete and specific than "
                        "the recorded answer."
                    ],
                ))
        return comparisons

    def _compose_roadmap(
        self,
        output: RoadmapOut,
        competencies: list[CompetencyEvaluation],
        mistakes: MistakeIntelligence,
        analyses: list[AnswerAnalysis],
    ) -> LearningRoadmap:
        priorities: list[PriorityItem] = []
        seen: set[str] = set()
        for item in output.priorities:
            weakness = _clean_text(item.weakness, "", 400)
            if not weakness:
                continue
            key = _normalise_space(weakness)
            if key in seen:
                continue
            seen.add(key)
            analysis_numbers = {a.question_number for a in analyses}
            numbers = [
                n for n in item.evidence_question_numbers
                if n in analysis_numbers
            ]
            competencies_valid = [
                key for key in item.competency_keys
                if key in COMPETENCY_ORDER
            ]
            if not numbers and not competencies_valid:
                continue
            priorities.append(PriorityItem(
                rank=len(priorities) + 1,
                weakness=weakness,
                evidence_question_numbers=numbers,
                competency_keys=competencies_valid,
                why_priority=_clean_text(
                    item.why_priority,
                    "This gap is visible in the recorded interview evidence.",
                    800,
                ),
                action=_clean_text(
                    item.action,
                    "Rework the related answers and practise them out loud.",
                    800,
                ),
            ))
            if len(priorities) >= 5:
                break

        if not priorities:
            ordered = sorted(
                (c for c in competencies if c.score.value is not None),
                key=lambda c: c.score.value or 0,
            )
            for competency in ordered:
                evidence_numbers = [
                    citation.question_number
                    for citation in competency.evidence
                    if citation.question_number
                ]
                priorities.append(PriorityItem(
                    rank=len(priorities) + 1,
                    weakness=(
                        f"Strengthen {competency.label.lower()}: "
                        f"{competency.summary[:180]}"
                    ),
                    evidence_question_numbers=evidence_numbers[:3],
                    competency_keys=[competency.key],
                    why_priority=(
                        competency.score.justification
                        or "This is the lowest evidence-backed competency score."
                    ),
                    action=(
                        competency.improvement_advice[0]
                        if competency.improvement_advice else
                        "Practise the related questions and review the gap notes."
                    ),
                ))
                if len(priorities) >= 5:
                    break

        concepts = [
            ConceptToStudy(
                concept=_clean_text(item.concept, "", 200),
                why_it_matters=_clean_text(item.why_it_matters, "", 600),
                evidence_question_numbers=[
                    n for n in item.evidence_question_numbers
                    if n in {a.question_number for a in analyses}
                ],
            )
            for item in output.concepts
            if item.concept.strip()
        ][:8]

        exercises = [
            PracticalExercise(
                title=_clean_text(item.title, "", 200),
                instructions=_clean_text(item.instructions, "", 900),
                success_criteria=_clean_text(item.success_criteria, "", 600),
                evidence_question_numbers=[
                    n for n in item.evidence_question_numbers
                    if n in {a.question_number for a in analyses}
                ],
            )
            for item in output.exercises
            if item.title.strip()
        ][:5]

        daily_plan: list[LearningDay] = []
        for index, day in enumerate(output.daily_plan[:7], start=1):
            focus = _clean_text(day.focus, "", 200)
            if not focus:
                continue
            daily_plan.append(LearningDay(
                day=index,
                focus=focus,
                activities=_clean_list(day.activities, 4),
                outcome=_clean_text(day.outcome, "", 400),
            ))

        if not daily_plan and priorities:
            for index, priority in enumerate(priorities[:5], start=1):
                daily_plan.append(LearningDay(
                    day=index,
                    focus=priority.weakness[:160],
                    activities=[
                        f"Review the evidence for question(s) "
                        f"{', '.join(map(str, priority.evidence_question_numbers)) or 'related to this gap'}.",
                        f"Rewrite and practise the answer using this action: "
                        f"{priority.action}",
                    ],
                    outcome="A clearer, more complete answer to the same question.",
                ))

        revision_questions = _clean_list(output.revision_questions, 8)
        if not revision_questions:
            revision_questions = [
                analysis.question
                for analysis in analyses
                if analysis.score.value is not None and analysis.score.value < 75
            ][:5]

        mock_output = output.next_mock_interview
        mock = NextMockInterview(
            focus=_clean_text(
                mock_output.focus,
                (
                    priorities[0].weakness
                    if priorities else
                    "Revisit the interview questions with complete, structured answers."
                ),
                500,
            ),
            format=_clean_text(
                mock_output.format,
                "45-minute mixed mock interview",
                300,
            ),
            duration_minutes=(
                max(15, min(90, int(mock_output.duration_minutes or 45)))
            ),
            topics=_clean_list(mock_output.topics, 6) or [
                priority.weakness[:120] for priority in priorities[:4]
            ],
            success_criteria=_clean_list(mock_output.success_criteria, 5) or [
                "Answer each question with a direct response, supporting "
                "reasoning, and a concrete example.",
                "State assumptions and trade-offs when the question is open-ended.",
            ],
        )

        summary = _clean_text(
            output.summary,
            (
                "Focus first on the highest-severity gaps below. The plan is "
                "short by design: practise the actual questions, then repeat a "
                "similar mock interview to measure progress."
            ),
            1000,
        )

        return LearningRoadmap(
            summary=summary,
            top_priorities=priorities,
            concepts_to_study=concepts,
            practical_exercises=exercises,
            daily_plan=daily_plan,
            revision_questions=revision_questions,
            next_mock_interview=mock,
        )

    def _compose_verdict(
        self,
        output: VerdictOut,
        overall: Optional[int],
        competencies: list[CompetencyEvaluation],
        executive: ExecutiveSummary,
        roadmap: LearningRoadmap,
    ) -> InterviewerVerdict:
        by_key = {c.key: c for c in competencies}
        technical = by_key["technical_knowledge"]
        communication = by_key["communication"]

        technical_readiness = _clean_text(
            output.technical_readiness,
            (
                f"Technical readiness: {technical.score.classification.lower()}. "
                f"{technical.summary}"
            ),
            1200,
        )
        communication_readiness = _clean_text(
            output.communication_readiness,
            (
                f"Communication readiness: "
                f"{communication.score.classification.lower()}. "
                f"{communication.summary}"
            ),
            1200,
        )
        profile = _clean_text(
            output.candidate_profile,
            executive.performance_narrative,
            1600,
        )
        qualities = _clean_list(output.strongest_qualities, 5) or executive.strengths[:5]
        limitations = _clean_list(output.biggest_limitations, 5) or (
            executive.critical_weaknesses[:5]
        )
        next_steps = _clean_list(output.recommended_next_steps, 5)
        if not next_steps:
            next_steps = [
                priority.action
                for priority in roadmap.top_priorities[:3]
            ] or [
                "Take another full mock interview and focus on complete, "
                "structured answers."
            ]

        return InterviewerVerdict(
            candidate_profile=profile,
            technical_readiness=technical_readiness,
            communication_readiness=communication_readiness,
            strongest_qualities=qualities,
            biggest_limitations=limitations,
            recommended_next_steps=next_steps,
        )


def build_legacy_feedback_mirror(
    report: InterviewIntelligenceReport,
) -> dict[str, Any]:
    """Build the legacy ``Interview.feedback`` summary used by analytics.

    The full report remains the source of truth. This mirror keeps existing
    dashboard/analytics endpoints working without duplicating the report.
    """
    by_key = {item.key: item for item in report.competency_evaluations}

    def score_01(key: str) -> Optional[float]:
        value = by_key[key].score.value
        return round(value / 100, 3) if value is not None else None

    def skill(key: str) -> dict[str, Any]:
        competency = by_key[key]
        return {
            "score": score_01(key),
            "strengths": competency.what_went_well,
            "weaknesses": competency.what_was_missing,
            "recommendations": competency.improvement_advice,
            "evaluated": competency.score.value is not None,
        }

    return {
        "overall_score": (
            round(report.executive_summary.overall_score / 100, 3)
            if report.executive_summary.overall_score is not None else None
        ),
        "communication_score": score_01("communication"),
        "technical_score": score_01("technical_knowledge"),
        "problem_solving_score": score_01("problem_solving"),
        "code_quality_score": score_01("code_quality"),
        "skill_breakdown": {
            "communication": skill("communication"),
            "technical": skill("technical_knowledge"),
            "problem_solving": skill("problem_solving"),
            "code_quality": skill("code_quality"),
        },
        "strengths": report.executive_summary.strengths,
        "weaknesses": report.executive_summary.critical_weaknesses,
        "summary": report.executive_summary.performance_narrative,
        "detailed_feedback": report.interviewer_verdict.candidate_profile,
        "recommendations": [
            priority.action for priority in report.learning_roadmap.top_priorities
        ],
        "topics_covered": report.interview.topics_covered,
        "code_submissions_count": report.interview.code_submission_count,
        "average_code_quality": (
            round(by_key["code_quality"].score.value / 100, 3)
            if by_key["code_quality"].score.value is not None else None
        ),
        "report_generated_at": report.generated_at.isoformat(),
        "generated_from_report": True,
    }
