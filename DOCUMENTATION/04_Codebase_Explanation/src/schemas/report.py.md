# File: `src/schemas/report.py`

## 1. File Path

- Repository path: `src/schemas/report.py`
- Source file line count: 437

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 8 | `from __future__ import annotations` |
| 10 | `from datetime import datetime` |
| 11 | `from typing import Any, Literal, Optional` |
| 13 | `from pydantic import BaseModel, Field, model_validator` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 62 | Class | `EvidenceCitation` |
| 83 | Class | `Score` |
| 106 | Class | `MetricResult` |
| 120 | Class | `AudioMetrics` |
| 148 | Class | `CandidateMetadata` |
| 154 | Class | `InterviewMetadata` |
| 169 | Class | `DataAvailability` |
| 180 | Class | `ExecutiveSummary` |
| 193 | Class | `CompetencyEvaluation` |
| 205 | Class | `AnswerAnalysis` |
| 224 | Class | `MistakeItem` |
| 249 | Function | `guard_recurrence_claim` |
| 262 | Class | `MistakeIntelligence` |
| 268 | Class | `CommunicationAnalysis` |
| 279 | Class | `CodeSubmissionAnalysis` |
| 300 | Class | `ProblemSolvingAnalysis` |
| 307 | Class | `IdealAnswerComparison` |
| 316 | Class | `PriorityItem` |
| 325 | Class | `ConceptToStudy` |
| 331 | Class | `PracticalExercise` |
| 338 | Class | `LearningDay` |
| 345 | Class | `NextMockInterview` |
| 353 | Class | `LearningRoadmap` |
| 363 | Class | `InterviewerVerdict` |
| 377 | Class | `GenerationMetadata` |
| 386 | Class | `InterviewIntelligenceReport` |
| 404 | Function | `validate_required_sections` |
| 423 | Class | `InterviewReportEnvelope` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Structured schemas for the Interview Intelligence Report.` |
| 2 | `` |
| 3 | `The report is intentionally evidence-first: any score or claim that cannot be` |
| 4 | `supported by the stored interview transcript/code is represented as` |
| 5 | ```None``/``insufficient_evidence`` rather than guessed.` |
| 6 | `"""` |
| 7 | `` |
| 8 | `from __future__ import annotations` |
| 9 | `` |
| 10 | `from datetime import datetime` |
| 11 | `from typing import Any, Literal, Optional` |
| 12 | `` |
| 13 | `from pydantic import BaseModel, Field, model_validator` |
| 14 | `` |
| 15 | `ScoreBand = Literal[` |
| 16 | `    "Exceptional",` |
| 17 | `    "Strong",` |
| 18 | `    "Competent",` |
| 19 | `    "Developing",` |
| 20 | `    "Needs focused practice",` |
| 21 | `    "Insufficient evidence",` |
| 22 | `]` |
| 23 | `` |
| 24 | `EvidenceSource = Literal[` |
| 25 | `    "candidate_answer",` |
| 26 | `    "interviewer_question",` |
| 27 | `    "code",` |
| 28 | `    "resume",` |
| 29 | `    "job_description",` |
| 30 | `]` |
| 31 | `` |
| 32 | `CorrectnessStatus = Literal[` |
| 33 | `    "correct",` |
| 34 | `    "partially_correct",` |
| 35 | `    "incorrect",` |
| 36 | `    "open_ended",` |
| 37 | `    "no_answer",` |
| 38 | `    "not_evaluated",` |
| 39 | `]` |
| 40 | `` |
| 41 | `CompetencyKey = Literal[` |
| 42 | `    "technical_knowledge",` |
| 43 | `    "communication",` |
| 44 | `    "problem_solving",` |
| 45 | `    "code_quality",` |
| 46 | `    "answer_structure",` |
| 47 | `    "practical_understanding",` |
| 48 | `]` |
| 49 | `` |
| 50 | `QuestionType = Literal[` |
| 51 | `    "technical",` |
| 52 | `    "behavioral",` |
| 53 | `    "situational",` |
| 54 | `    "coding",` |
| 55 | `    "experience",` |
| 56 | `    "other",` |
| 57 | `]` |
| 58 | `` |
| 59 | `MetricStatus = Literal["evaluated", "insufficient_evidence", "not_available"]` |
| 60 | `` |
| 61 | `` |
| 62 | `class EvidenceCitation(BaseModel):` |
| 63 | `    """A quote or fact that supports a finding in the report."""` |
| 64 | `` |
| 65 | `    quote: str = Field(` |
| 66 | `        default="",` |
| 67 | `        description="Short verbatim excerpt from the interview or submitted code.",` |
| 68 | `    )` |
| 69 | `    source: EvidenceSource = Field(` |
| 70 | `        default="candidate_answer",` |
| 71 | `        description="Where the evidence came from.",` |
| 72 | `    )` |
| 73 | `    question_number: Optional[int] = Field(` |
| 74 | `        default=None,` |
| 75 | `        description="1-based question number this evidence relates to, if any.",` |
| 76 | `    )` |
| 77 | `    note: Optional[str] = Field(` |
| 78 | `        default=None,` |
| 79 | `        description="Optional context clarifying what the quote demonstrates.",` |
| 80 | `    )` |
| 81 | `` |
| 82 | `` |
| 83 | `class Score(BaseModel):` |
| 84 | `    """A 0-100 score with a band, justification, and supporting evidence."""` |
| 85 | `` |
| 86 | `    value: Optional[int] = Field(` |
| 87 | `        default=None,` |
| 88 | `        ge=0,` |
| 89 | `        le=100,` |
| 90 | `        description="Evidence-backed score. Null when there is not enough evidence.",` |
| 91 | `    )` |
| 92 | `    classification: ScoreBand = Field(` |
| 93 | `        default="Insufficient evidence",` |
| 94 | `        description="Performance band derived from the score.",` |
| 95 | `    )` |
| 96 | `    justification: str = Field(` |
| 97 | `        default="Insufficient evidence was available to score this area.",` |
| 98 | `        description="Why this score was awarded, referencing concrete evidence.",` |
| 99 | `    )` |
| 100 | `    evidence: list[EvidenceCitation] = Field(` |
| 101 | `        default_factory=list,` |
| 102 | `        description="Evidence supporting this score.",` |
| 103 | `    )` |
| 104 | `` |
| 105 | `` |
| 106 | `class MetricResult(BaseModel):` |
| 107 | `    """One communication or transcript metric."""` |
| 108 | `` |
| 109 | `    status: MetricStatus = Field(default="insufficient_evidence")` |
| 110 | `    assessment: str = Field(` |
| 111 | `        default="Insufficient evidence was available for this metric."` |
| 112 | `    )` |
| 113 | `    details: Optional[str] = Field(` |
| 114 | `        default=None,` |
| 115 | `        description="Optional quantitative context, such as answer length counts.",` |
| 116 | `    )` |
| 117 | `    evidence: list[EvidenceCitation] = Field(default_factory=list)` |
| 118 | `` |
| 119 | `` |
| 120 | `class AudioMetrics(BaseModel):` |
| 121 | `    """Audio-only metrics.` |
| 122 | `` |
| 123 | `    The current application does not persist audio recordings, word timings, or` |
| 124 | `    pause measurements, so these stay explicitly unavailable until real audio` |
| 125 | `    evidence exists.` |
| 126 | `    """` |
| 127 | `` |
| 128 | `    available: bool = False` |
| 129 | `    status: Literal["not_available", "evaluated"] = "not_available"` |
| 130 | `    reason: str = (` |
| 131 | `        "Audio delivery was not recorded for this interview. Speaking pace, "` |
| 132 | `        "long pauses, tone, and other voice-only signals were not evaluated."` |
| 133 | `    )` |
| 134 | `    speaking_speed: MetricResult = Field(` |
| 135 | `        default_factory=lambda: MetricResult(` |
| 136 | `            status="not_available",` |
| 137 | `            assessment="Not evaluated because no audio timing data was stored.",` |
| 138 | `        )` |
| 139 | `    )` |
| 140 | `    long_pauses: MetricResult = Field(` |
| 141 | `        default_factory=lambda: MetricResult(` |
| 142 | `            status="not_available",` |
| 143 | `            assessment="Not evaluated because no audio or pause data was stored.",` |
| 144 | `        )` |
| 145 | `    )` |
| 146 | `` |
| 147 | `` |
| 148 | `class CandidateMetadata(BaseModel):` |
| 149 | `    name: str = "Candidate"` |
| 150 | `    target_role: Optional[str] = None` |
| 151 | `    resume_available: bool = False` |
| 152 | `` |
| 153 | `` |
| 154 | `class InterviewMetadata(BaseModel):` |
| 155 | `    interview_id: int` |
| 156 | `    title: str` |
| 157 | `    question_style: str = "mixed"` |
| 158 | `    started_at: Optional[datetime] = None` |
| 159 | `    completed_at: Optional[datetime] = None` |
| 160 | `    duration_minutes: Optional[float] = None` |
| 161 | `    question_count: int = 0` |
| 162 | `    answered_question_count: int = 0` |
| 163 | `    code_submission_count: int = 0` |
| 164 | `    job_description_available: bool = False` |
| 165 | `    resume_available: bool = False` |
| 166 | `    topics_covered: list[str] = Field(default_factory=list)` |
| 167 | `` |
| 168 | `` |
| 169 | `class DataAvailability(BaseModel):` |
| 170 | `    transcript_available: bool = False` |
| 171 | `    audio_available: bool = False` |
| 172 | `    code_available: bool = False` |
| 173 | `    resume_available: bool = False` |
| 174 | `    job_description_available: bool = False` |
| 175 | `    reference_answers_available: bool = False` |
| 176 | `    question_metadata_available: bool = False` |
| 177 | `    notes: list[str] = Field(default_factory=list)` |
| 178 | `` |
| 179 | `` |
| 180 | `class ExecutiveSummary(BaseModel):` |
| 181 | `    overall_score: Optional[int] = Field(default=None, ge=0, le=100)` |
| 182 | `    score_classification: ScoreBand = "Insufficient evidence"` |
| 183 | `    score_interpretation: str = (` |
| 184 | `        "There was not enough evidence to calculate a reliable overall score."` |
| 185 | `    )` |
| 186 | `    performance_narrative: str` |
| 187 | `    strengths: list[str] = Field(default_factory=list)` |
| 188 | `    critical_weaknesses: list[str] = Field(default_factory=list)` |
| 189 | `    interviewer_impression: str` |
| 190 | `    most_important_improvement: str` |
| 191 | `` |
| 192 | `` |
| 193 | `class CompetencyEvaluation(BaseModel):` |
| 194 | `    key: CompetencyKey` |
| 195 | `    label: str` |
| 196 | `    score: Score` |
| 197 | `    summary: str` |
| 198 | `    what_went_well: list[str] = Field(default_factory=list)` |
| 199 | `    what_was_missing: list[str] = Field(default_factory=list)` |
| 200 | `    why_it_matters: str` |
| 201 | `    improvement_advice: list[str] = Field(default_factory=list)` |
| 202 | `    evidence: list[EvidenceCitation] = Field(default_factory=list)` |
| 203 | `` |
| 204 | `` |
| 205 | `class AnswerAnalysis(BaseModel):` |
| 206 | `    question_number: int = Field(ge=1)` |
| 207 | `    question: str` |
| 208 | `    question_type: QuestionType = "other"` |
| 209 | `    candidate_answer: str = ""` |
| 210 | `    answer_status: CorrectnessStatus = "not_evaluated"` |
| 211 | `    correctness_explanation: str = ""` |
| 212 | `    what_was_correct: list[str] = Field(default_factory=list)` |
| 213 | `    what_was_incorrect: list[str] = Field(default_factory=list)` |
| 214 | `    what_was_missing: list[str] = Field(default_factory=list)` |
| 215 | `    interviewer_expectation: str = ""` |
| 216 | `    ideal_answer: str = ""` |
| 217 | `    improved_answer: str = ""` |
| 218 | `    follow_up_questions: list[str] = Field(default_factory=list)` |
| 219 | `    learning_recommendations: list[str] = Field(default_factory=list)` |
| 220 | `    score: Score = Field(default_factory=Score)` |
| 221 | `    analysis_status: Literal["complete", "limited", "unavailable"] = "complete"` |
| 222 | `` |
| 223 | `` |
| 224 | `class MistakeItem(BaseModel):` |
| 225 | `    category: Literal[` |
| 226 | `        "conceptual_error",` |
| 227 | `        "technical_inaccuracy",` |
| 228 | `        "incomplete_explanation",` |
| 229 | `        "logical_error",` |
| 230 | `        "missing_practical_example",` |
| 231 | `        "poor_answer_structure",` |
| 232 | `        "irrelevant_explanation",` |
| 233 | `        "repeated_mistake",` |
| 234 | `        "other",` |
| 235 | `    ] = "other"` |
| 236 | `    title: str` |
| 237 | `    severity: Literal["critical", "major", "moderate", "minor"] = "moderate"` |
| 238 | `    question_numbers: list[int] = Field(default_factory=list)` |
| 239 | `    evidence: list[EvidenceCitation] = Field(default_factory=list)` |
| 240 | `    explanation: str` |
| 241 | `    root_cause: str` |
| 242 | `    correction: str` |
| 243 | `    prevention: str` |
| 244 | `    recurrence: Literal[` |
| 245 | `        "single_occurrence", "repeated", "insufficient_evidence"` |
| 246 | `    ] = "single_occurrence"` |
| 247 | `` |
| 248 | `    @model_validator(mode="after")` |
| 249 | `    def guard_recurrence_claim(self) -&gt; "MistakeItem":` |
| 250 | `        """Never claim a pattern without evidence from multiple questions."""` |
| 251 | `        distinct_questions = {q for q in self.question_numbers if q &gt; 0}` |
| 252 | `        if len(distinct_questions) &lt; 2:` |
| 253 | `            self.recurrence = "single_occurrence"` |
| 254 | `        if self.recurrence == "repeated" and (` |
| 255 | `            self.category != "repeated_mistake"` |
| 256 | `            and len(distinct_questions) &lt; 2` |
| 257 | `        ):` |
| 258 | `            self.recurrence = "single_occurrence"` |
| 259 | `        return self` |
| 260 | `` |
| 261 | `` |
| 262 | `class MistakeIntelligence(BaseModel):` |
| 263 | `    summary: str = "No material mistakes were identified from the available evidence."` |
| 264 | `    mistakes: list[MistakeItem] = Field(default_factory=list)` |
| 265 | `    positive_note: Optional[str] = None` |
| 266 | `` |
| 267 | `` |
| 268 | `class CommunicationAnalysis(BaseModel):` |
| 269 | `    summary: str` |
| 270 | `    clarity: MetricResult = Field(default_factory=MetricResult)` |
| 271 | `    explanation_structure: MetricResult = Field(default_factory=MetricResult)` |
| 272 | `    repetition: MetricResult = Field(default_factory=MetricResult)` |
| 273 | `    filler_words: MetricResult = Field(default_factory=MetricResult)` |
| 274 | `    relevance: MetricResult = Field(default_factory=MetricResult)` |
| 275 | `    conciseness: MetricResult = Field(default_factory=MetricResult)` |
| 276 | `    audio: AudioMetrics = Field(default_factory=AudioMetrics)` |
| 277 | `` |
| 278 | `` |
| 279 | `class CodeSubmissionAnalysis(BaseModel):` |
| 280 | `    submission_index: int = Field(ge=1)` |
| 281 | `    question_number: Optional[int] = None` |
| 282 | `    language: str = "python"` |
| 283 | `    code: str = ""` |
| 284 | `    execution_status: str = "not_executed"` |
| 285 | `    execution_summary: Optional[str] = None` |
| 286 | `    problem_understanding: str = "Insufficient evidence to assess problem understanding."` |
| 287 | `    approach_selection: str = "Insufficient evidence to assess approach selection."` |
| 288 | `    logical_reasoning: str = "Insufficient evidence to assess logical reasoning."` |
| 289 | `    algorithm_selection: str = "Insufficient evidence to assess algorithm selection."` |
| 290 | `    edge_cases: str = "Insufficient evidence to assess edge-case coverage."` |
| 291 | `    optimization: str = "Insufficient evidence to assess optimization."` |
| 292 | `    time_complexity: str = "Not evaluated"` |
| 293 | `    space_complexity: str = "Not evaluated"` |
| 294 | `    complexity_confidence: Literal["high", "medium", "low", "unknown"] = "unknown"` |
| 295 | `    code_quality: str = "Insufficient evidence to assess code quality."` |
| 296 | `    score: Score = Field(default_factory=Score)` |
| 297 | `    analysis_status: Literal["complete", "limited", "unavailable"] = "complete"` |
| 298 | `` |
| 299 | `` |
| 300 | `class ProblemSolvingAnalysis(BaseModel):` |
| 301 | `    status: Literal["evaluated", "not_evaluated"] = "not_evaluated"` |
| 302 | `    summary: str = "No code was submitted during this interview, so problem-solving code analysis was not evaluated."` |
| 303 | `    submissions: list[CodeSubmissionAnalysis] = Field(default_factory=list)` |
| 304 | `    missing_data_note: Optional[str] = None` |
| 305 | `` |
| 306 | `` |
| 307 | `class IdealAnswerComparison(BaseModel):` |
| 308 | `    question_number: int = Field(ge=1)` |
| 309 | `    selection_reason: str = ""` |
| 310 | `    original_answer: str` |
| 311 | `    improved_answer: str` |
| 312 | `    excellent_answer: str` |
| 313 | `    why_excellent_is_better: list[str] = Field(default_factory=list)` |
| 314 | `` |
| 315 | `` |
| 316 | `class PriorityItem(BaseModel):` |
| 317 | `    rank: int = Field(ge=1)` |
| 318 | `    weakness: str` |
| 319 | `    evidence_question_numbers: list[int] = Field(default_factory=list)` |
| 320 | `    competency_keys: list[CompetencyKey] = Field(default_factory=list)` |
| 321 | `    why_priority: str` |
| 322 | `    action: str` |
| 323 | `` |
| 324 | `` |
| 325 | `class ConceptToStudy(BaseModel):` |
| 326 | `    concept: str` |
| 327 | `    why_it_matters: str` |
| 328 | `    evidence_question_numbers: list[int] = Field(default_factory=list)` |
| 329 | `` |
| 330 | `` |
| 331 | `class PracticalExercise(BaseModel):` |
| 332 | `    title: str` |
| 333 | `    instructions: str` |
| 334 | `    success_criteria: str` |
| 335 | `    evidence_question_numbers: list[int] = Field(default_factory=list)` |
| 336 | `` |
| 337 | `` |
| 338 | `class LearningDay(BaseModel):` |
| 339 | `    day: int = Field(ge=1, le=14)` |
| 340 | `    focus: str` |
| 341 | `    activities: list[str] = Field(default_factory=list)` |
| 342 | `    outcome: str` |
| 343 | `` |
| 344 | `` |
| 345 | `class NextMockInterview(BaseModel):` |
| 346 | `    focus: str` |
| 347 | `    format: str` |
| 348 | `    duration_minutes: int = 45` |
| 349 | `    topics: list[str] = Field(default_factory=list)` |
| 350 | `    success_criteria: list[str] = Field(default_factory=list)` |
| 351 | `` |
| 352 | `` |
| 353 | `class LearningRoadmap(BaseModel):` |
| 354 | `    summary: str` |
| 355 | `    top_priorities: list[PriorityItem] = Field(default_factory=list)` |
| 356 | `    concepts_to_study: list[ConceptToStudy] = Field(default_factory=list)` |
| 357 | `    practical_exercises: list[PracticalExercise] = Field(default_factory=list)` |
| 358 | `    daily_plan: list[LearningDay] = Field(default_factory=list)` |
| 359 | `    revision_questions: list[str] = Field(default_factory=list)` |
| 360 | `    next_mock_interview: NextMockInterview` |
| 361 | `` |
| 362 | `` |
| 363 | `class InterviewerVerdict(BaseModel):` |
| 364 | `    candidate_profile: str` |
| 365 | `    technical_readiness: str` |
| 366 | `    communication_readiness: str` |
| 367 | `    strongest_qualities: list[str] = Field(default_factory=list)` |
| 368 | `    biggest_limitations: list[str] = Field(default_factory=list)` |
| 369 | `    recommended_next_steps: list[str] = Field(default_factory=list)` |
| 370 | `    limitations_note: str = (` |
| 371 | `        "This is a practice assessment based only on the evidence available in "` |
| 372 | `        "this interview. It is not a hiring decision and does not predict "` |
| 373 | `        "employment outcomes."` |
| 374 | `    )` |
| 375 | `` |
| 376 | `` |
| 377 | `class GenerationMetadata(BaseModel):` |
| 378 | `    model: str` |
| 379 | `    generated_at: datetime` |
| 380 | `    duration_seconds: float = 0.0` |
| 381 | `    llm_calls: int = 0` |
| 382 | `    warnings: list[str] = Field(default_factory=list)` |
| 383 | `    evidence_coverage: str = ""` |
| 384 | `` |
| 385 | `` |
| 386 | `class InterviewIntelligenceReport(BaseModel):` |
| 387 | `    schema_version: str = "1.0"` |
| 388 | `    generated_at: datetime` |
| 389 | `    candidate: CandidateMetadata` |
| 390 | `    interview: InterviewMetadata` |
| 391 | `    data_availability: DataAvailability` |
| 392 | `    executive_summary: ExecutiveSummary` |
| 393 | `    competency_evaluations: list[CompetencyEvaluation]` |
| 394 | `    question_analyses: list[AnswerAnalysis]` |
| 395 | `    mistake_intelligence: MistakeIntelligence` |
| 396 | `    communication_analysis: CommunicationAnalysis` |
| 397 | `    problem_solving_analysis: ProblemSolvingAnalysis` |
| 398 | `    ideal_answer_comparisons: list[IdealAnswerComparison]` |
| 399 | `    learning_roadmap: LearningRoadmap` |
| 400 | `    interviewer_verdict: InterviewerVerdict` |
| 401 | `    generation: GenerationMetadata` |
| 402 | `` |
| 403 | `    @model_validator(mode="after")` |
| 404 | `    def validate_required_sections(self) -&gt; "InterviewIntelligenceReport":` |
| 405 | `        expected = {` |
| 406 | `            "technical_knowledge",` |
| 407 | `            "communication",` |
| 408 | `            "problem_solving",` |
| 409 | `            "code_quality",` |
| 410 | `            "answer_structure",` |
| 411 | `            "practical_understanding",` |
| 412 | `        }` |
| 413 | `        present = {c.key for c in self.competency_evaluations}` |
| 414 | `        missing = expected - present` |
| 415 | `        if missing:` |
| 416 | `            raise ValueError(` |
| 417 | `                "Report must evaluate all six competencies; missing: "` |
| 418 | `                + ", ".join(sorted(missing))` |
| 419 | `            )` |
| 420 | `        return self` |
| 421 | `` |
| 422 | `` |
| 423 | `class InterviewReportEnvelope(BaseModel):` |
| 424 | `    """Lightweight response wrapper used by the polling endpoint."""` |
| 425 | `` |
| 426 | `    status: Literal[` |
| 427 | `        "not_generated",` |
| 428 | `        "generating",` |
| 429 | `        "ready",` |
| 430 | `        "failed",` |
| 431 | `        "insufficient_data",` |
| 432 | `    ]` |
| 433 | `    report: Optional[InterviewIntelligenceReport] = None` |
| 434 | `    generated_at: Optional[datetime] = None` |
| 435 | `    error: Optional[str] = None` |
| 436 | `    message: Optional[str] = None` |
| 437 | `    details: Optional[dict[str, Any]] = None` |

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
