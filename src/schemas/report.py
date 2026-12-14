"""Structured schemas for the Interview Intelligence Report.

The report is intentionally evidence-first: any score or claim that cannot be
supported by the stored interview transcript/code is represented as
``None``/``insufficient_evidence`` rather than guessed.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any, Literal, Optional

from pydantic import BaseModel, Field, model_validator

ScoreBand = Literal[
    "Exceptional",
    "Strong",
    "Competent",
    "Developing",
    "Needs focused practice",
    "Insufficient evidence",
]

EvidenceSource = Literal[
    "candidate_answer",
    "interviewer_question",
    "code",
    "resume",
    "job_description",
]

CorrectnessStatus = Literal[
    "correct",
    "partially_correct",
    "incorrect",
    "open_ended",
    "no_answer",
    "not_evaluated",
]

CompetencyKey = Literal[
    "technical_knowledge",
    "communication",
    "problem_solving",
    "code_quality",
    "answer_structure",
    "practical_understanding",
]

QuestionType = Literal[
    "technical",
    "behavioral",
    "situational",
    "coding",
    "experience",
    "other",
]

MetricStatus = Literal["evaluated", "insufficient_evidence", "not_available"]


class EvidenceCitation(BaseModel):
    """A quote or fact that supports a finding in the report."""

    quote: str = Field(
        default="",
        description="Short verbatim excerpt from the interview or submitted code.",
    )
    source: EvidenceSource = Field(
        default="candidate_answer",
        description="Where the evidence came from.",
    )
    question_number: Optional[int] = Field(
        default=None,
        description="1-based question number this evidence relates to, if any.",
    )
    note: Optional[str] = Field(
        default=None,
        description="Optional context clarifying what the quote demonstrates.",
    )


class Score(BaseModel):
    """A 0-100 score with a band, justification, and supporting evidence."""

    value: Optional[int] = Field(
        default=None,
        ge=0,
        le=100,
        description="Evidence-backed score. Null when there is not enough evidence.",
    )
    classification: ScoreBand = Field(
        default="Insufficient evidence",
        description="Performance band derived from the score.",
    )
    justification: str = Field(
        default="Insufficient evidence was available to score this area.",
        description="Why this score was awarded, referencing concrete evidence.",
    )
    evidence: list[EvidenceCitation] = Field(
        default_factory=list,
        description="Evidence supporting this score.",
    )


class MetricResult(BaseModel):
    """One communication or transcript metric."""

    status: MetricStatus = Field(default="insufficient_evidence")
    assessment: str = Field(
        default="Insufficient evidence was available for this metric."
    )
    details: Optional[str] = Field(
        default=None,
        description="Optional quantitative context, such as answer length counts.",
    )
    evidence: list[EvidenceCitation] = Field(default_factory=list)


class AudioMetrics(BaseModel):
    """Audio-only metrics.

    The current application does not persist audio recordings, word timings, or
    pause measurements, so these stay explicitly unavailable until real audio
    evidence exists.
    """

    available: bool = False
    status: Literal["not_available", "evaluated"] = "not_available"
    reason: str = (
        "Audio delivery was not recorded for this interview. Speaking pace, "
        "long pauses, tone, and other voice-only signals were not evaluated."
    )
    speaking_speed: MetricResult = Field(
        default_factory=lambda: MetricResult(
            status="not_available",
            assessment="Not evaluated because no audio timing data was stored.",
        )
    )
    long_pauses: MetricResult = Field(
        default_factory=lambda: MetricResult(
            status="not_available",
            assessment="Not evaluated because no audio or pause data was stored.",
        )
    )


class CandidateMetadata(BaseModel):
    name: str = "Candidate"
    target_role: Optional[str] = None
    resume_available: bool = False


class InterviewMetadata(BaseModel):
    interview_id: int
    title: str
    question_style: str = "mixed"
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    duration_minutes: Optional[float] = None
    question_count: int = 0
    answered_question_count: int = 0
    code_submission_count: int = 0
    job_description_available: bool = False
    resume_available: bool = False
    topics_covered: list[str] = Field(default_factory=list)


class DataAvailability(BaseModel):
    transcript_available: bool = False
    audio_available: bool = False
    code_available: bool = False
    resume_available: bool = False
    job_description_available: bool = False
    reference_answers_available: bool = False
    question_metadata_available: bool = False
    notes: list[str] = Field(default_factory=list)


class ExecutiveSummary(BaseModel):
    overall_score: Optional[int] = Field(default=None, ge=0, le=100)
    score_classification: ScoreBand = "Insufficient evidence"
    score_interpretation: str = (
        "There was not enough evidence to calculate a reliable overall score."
    )
    performance_narrative: str
    strengths: list[str] = Field(default_factory=list)
    critical_weaknesses: list[str] = Field(default_factory=list)
    interviewer_impression: str
    most_important_improvement: str


class CompetencyEvaluation(BaseModel):
    key: CompetencyKey
    label: str
    score: Score
    summary: str
    what_went_well: list[str] = Field(default_factory=list)
    what_was_missing: list[str] = Field(default_factory=list)
    why_it_matters: str
    improvement_advice: list[str] = Field(default_factory=list)
    evidence: list[EvidenceCitation] = Field(default_factory=list)


class AnswerAnalysis(BaseModel):
    question_number: int = Field(ge=1)
    question: str
    question_type: QuestionType = "other"
    candidate_answer: str = ""
    answer_status: CorrectnessStatus = "not_evaluated"
    correctness_explanation: str = ""
    what_was_correct: list[str] = Field(default_factory=list)
    what_was_incorrect: list[str] = Field(default_factory=list)
    what_was_missing: list[str] = Field(default_factory=list)
    interviewer_expectation: str = ""
    ideal_answer: str = ""
    improved_answer: str = ""
    follow_up_questions: list[str] = Field(default_factory=list)
    learning_recommendations: list[str] = Field(default_factory=list)
    score: Score = Field(default_factory=Score)
    analysis_status: Literal["complete", "limited", "unavailable"] = "complete"


class MistakeItem(BaseModel):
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
    evidence: list[EvidenceCitation] = Field(default_factory=list)
    explanation: str
    root_cause: str
    correction: str
    prevention: str
    recurrence: Literal[
        "single_occurrence", "repeated", "insufficient_evidence"
    ] = "single_occurrence"

    @model_validator(mode="after")
    def guard_recurrence_claim(self) -> "MistakeItem":
        """Never claim a pattern without evidence from multiple questions."""
        distinct_questions = {q for q in self.question_numbers if q > 0}
        if len(distinct_questions) < 2:
            self.recurrence = "single_occurrence"
        if self.recurrence == "repeated" and (
            self.category != "repeated_mistake"
            and len(distinct_questions) < 2
        ):
            self.recurrence = "single_occurrence"
        return self


class MistakeIntelligence(BaseModel):
    summary: str = "No material mistakes were identified from the available evidence."
    mistakes: list[MistakeItem] = Field(default_factory=list)
    positive_note: Optional[str] = None


class CommunicationAnalysis(BaseModel):
    summary: str
    clarity: MetricResult = Field(default_factory=MetricResult)
    explanation_structure: MetricResult = Field(default_factory=MetricResult)
    repetition: MetricResult = Field(default_factory=MetricResult)
    filler_words: MetricResult = Field(default_factory=MetricResult)
    relevance: MetricResult = Field(default_factory=MetricResult)
    conciseness: MetricResult = Field(default_factory=MetricResult)
    audio: AudioMetrics = Field(default_factory=AudioMetrics)


class CodeSubmissionAnalysis(BaseModel):
    submission_index: int = Field(ge=1)
    question_number: Optional[int] = None
    language: str = "python"
    code: str = ""
    execution_status: str = "not_executed"
    execution_summary: Optional[str] = None
    problem_understanding: str = "Insufficient evidence to assess problem understanding."
    approach_selection: str = "Insufficient evidence to assess approach selection."
    logical_reasoning: str = "Insufficient evidence to assess logical reasoning."
    algorithm_selection: str = "Insufficient evidence to assess algorithm selection."
    edge_cases: str = "Insufficient evidence to assess edge-case coverage."
    optimization: str = "Insufficient evidence to assess optimization."
    time_complexity: str = "Not evaluated"
    space_complexity: str = "Not evaluated"
    complexity_confidence: Literal["high", "medium", "low", "unknown"] = "unknown"
    code_quality: str = "Insufficient evidence to assess code quality."
    score: Score = Field(default_factory=Score)
    analysis_status: Literal["complete", "limited", "unavailable"] = "complete"


class ProblemSolvingAnalysis(BaseModel):
    status: Literal["evaluated", "not_evaluated"] = "not_evaluated"
    summary: str = "No code was submitted during this interview, so problem-solving code analysis was not evaluated."
    submissions: list[CodeSubmissionAnalysis] = Field(default_factory=list)
    missing_data_note: Optional[str] = None


class IdealAnswerComparison(BaseModel):
    question_number: int = Field(ge=1)
    selection_reason: str = ""
    original_answer: str
    improved_answer: str
    excellent_answer: str
    why_excellent_is_better: list[str] = Field(default_factory=list)


class PriorityItem(BaseModel):
    rank: int = Field(ge=1)
    weakness: str
    evidence_question_numbers: list[int] = Field(default_factory=list)
    competency_keys: list[CompetencyKey] = Field(default_factory=list)
    why_priority: str
    action: str


class ConceptToStudy(BaseModel):
    concept: str
    why_it_matters: str
    evidence_question_numbers: list[int] = Field(default_factory=list)


class PracticalExercise(BaseModel):
    title: str
    instructions: str
    success_criteria: str
    evidence_question_numbers: list[int] = Field(default_factory=list)


class LearningDay(BaseModel):
    day: int = Field(ge=1, le=14)
    focus: str
    activities: list[str] = Field(default_factory=list)
    outcome: str


class NextMockInterview(BaseModel):
    focus: str
    format: str
    duration_minutes: int = 45
    topics: list[str] = Field(default_factory=list)
    success_criteria: list[str] = Field(default_factory=list)


class LearningRoadmap(BaseModel):
    summary: str
    top_priorities: list[PriorityItem] = Field(default_factory=list)
    concepts_to_study: list[ConceptToStudy] = Field(default_factory=list)
    practical_exercises: list[PracticalExercise] = Field(default_factory=list)
    daily_plan: list[LearningDay] = Field(default_factory=list)
    revision_questions: list[str] = Field(default_factory=list)
    next_mock_interview: NextMockInterview


class InterviewerVerdict(BaseModel):
    candidate_profile: str
    technical_readiness: str
    communication_readiness: str
    strongest_qualities: list[str] = Field(default_factory=list)
    biggest_limitations: list[str] = Field(default_factory=list)
    recommended_next_steps: list[str] = Field(default_factory=list)
    limitations_note: str = (
        "This is a practice assessment based only on the evidence available in "
        "this interview. It is not a hiring decision and does not predict "
        "employment outcomes."
    )


class GenerationMetadata(BaseModel):
    model: str
    generated_at: datetime
    duration_seconds: float = 0.0
    llm_calls: int = 0
    warnings: list[str] = Field(default_factory=list)
    evidence_coverage: str = ""


class InterviewIntelligenceReport(BaseModel):
    schema_version: str = "1.0"
    generated_at: datetime
    candidate: CandidateMetadata
    interview: InterviewMetadata
    data_availability: DataAvailability
    executive_summary: ExecutiveSummary
    competency_evaluations: list[CompetencyEvaluation]
    question_analyses: list[AnswerAnalysis]
    mistake_intelligence: MistakeIntelligence
    communication_analysis: CommunicationAnalysis
    problem_solving_analysis: ProblemSolvingAnalysis
    ideal_answer_comparisons: list[IdealAnswerComparison]
    learning_roadmap: LearningRoadmap
    interviewer_verdict: InterviewerVerdict
    generation: GenerationMetadata

    @model_validator(mode="after")
    def validate_required_sections(self) -> "InterviewIntelligenceReport":
        expected = {
            "technical_knowledge",
            "communication",
            "problem_solving",
            "code_quality",
            "answer_structure",
            "practical_understanding",
        }
        present = {c.key for c in self.competency_evaluations}
        missing = expected - present
        if missing:
            raise ValueError(
                "Report must evaluate all six competencies; missing: "
                + ", ".join(sorted(missing))
            )
        return self


class InterviewReportEnvelope(BaseModel):
    """Lightweight response wrapper used by the polling endpoint."""

    status: Literal[
        "not_generated",
        "generating",
        "ready",
        "failed",
        "insufficient_data",
    ]
    report: Optional[InterviewIntelligenceReport] = None
    generated_at: Optional[datetime] = None
    error: Optional[str] = None
    message: Optional[str] = None
    details: Optional[dict[str, Any]] = None
