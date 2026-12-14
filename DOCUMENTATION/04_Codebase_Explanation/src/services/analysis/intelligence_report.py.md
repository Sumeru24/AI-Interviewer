# File: `src/services/analysis/intelligence_report.py`

## 1. File Path

- Repository path: `src/services/analysis/intelligence_report.py`
- Source file line count: 2408

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 14 | `from __future__ import annotations` |
| 16 | `import asyncio` |
| 17 | `import logging` |
| 18 | `import re` |
| 19 | `from dataclasses import dataclass, field` |
| 20 | `from datetime import datetime, timezone` |
| 21 | `from typing import Any, Literal, Optional` |
| 23 | `import instructor` |
| 24 | `from pydantic import BaseModel, Field` |
| 26 | `from src.core.ai_client import create_ai_client` |
| 27 | `from src.core.config import settings` |
| 28 | `from src.models.interview import Interview` |
| 29 | `from src.schemas.report import (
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
    Inte` |
| 57 | `from src.services.analysis.evidence_builder import (
    EvidenceTurn,
    InterviewEvidenceLedger,
    build_evidence_ledger,
)` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 120 | Class | `ReportGenerationError` |
| 125 | Class | `ReportGenerationOutcome` |
| 137 | Class | `QuestionAnalysisOut` |
| 159 | Class | `QuestionBatchOut` |
| 163 | Class | `CodeAnalysisOut` |
| 180 | Class | `CodeBatchOut` |
| 184 | Class | `CompetencyOut` |
| 204 | Class | `ExecutiveOut` |
| 212 | Class | `VerdictOut` |
| 221 | Class | `CoreSynthesisOut` |
| 227 | Class | `MetricOut` |
| 237 | Class | `MistakeOut` |
| 259 | Class | `CommunicationOut` |
| 269 | Class | `CoachingOut` |
| 276 | Class | `PriorityOut` |
| 291 | Class | `ConceptOut` |
| 297 | Class | `ExerciseOut` |
| 304 | Class | `DayOut` |
| 310 | Class | `MockOut` |
| 318 | Class | `ComparisonOut` |
| 324 | Class | `RoadmapOut` |
| 339 | Function | `score_band` |
| 353 | Function | `_score_interpretation` |
| 370 | Function | `_normalise_space` |
| 374 | Function | `_quote_supported` |
| 384 | Function | `_clean_list` |
| 401 | Function | `_clean_text` |
| 406 | Function | `_answer_sources` |
| 410 | Function | `_all_text_sources` |
| 416 | Function | `_code_sources` |
| 420 | Function | `_excerpt` |
| 427 | Function | `_valid_question_numbers` |
| 442 | Function | `_turns_for` |
| 449 | Function | `_citations_from_numbers` |
| 468 | Function | `_verified_citations` |
| 495 | Function | `_find_question_number_for_text` |
| 507 | Function | `_make_score` |
| 534 | Function | `_resume_prompt` |
| 538 | Function | `_job_prompt` |
| 542 | Function | `_question_prompt_batch` |
| 568 | Function | `_analysis_prompt_digest` |
| 581 | Function | `_code_prompt_digest` |
| 613 | Function | `_metrics_prompt` |
| 633 | Class | `IntelligenceReportService` |
| 636 | Function | `__init__` |
| 642 | Function | `_get_client` |
| 651 | Async function | `_structured` |
| 687 | Async function | `generate` |
| 756 | Function | `_fallback_core` |
| 796 | Function | `_insufficient_reason` |
| 817 | Async function | `_analyze_questions` |
| 826 | Async function | `run_batch` |
| 860 | Async function | `_analyze_question_batch` |
| 923 | Function | `_compose_question` |
| 1002 | Function | `_fallback_question` |
| 1054 | Async function | `_analyze_code` |
| 1116 | Function | `_compose_code` |
| 1195 | Function | `_fallback_code` |
| 1270 | Async function | `_synthesise_core` |
| 1333 | Async function | `_synthesise_coaching` |
| 1399 | Async function | `_synthesise_roadmap` |
| 1470 | Function | `_compose_report` |
| 1575 | Function | `_compose_competency` |
| 1689 | Function | `_overall_score` |
| 1716 | Function | `_compose_executive` |
| 1788 | Function | `_compose_communication` |
| 1801 | Function | `metric` |
| 1886 | Function | `_compose_mistakes` |
| 2011 | Function | `_compose_problem_solving` |
| 2045 | Function | `_compose_comparisons` |
| 2107 | Function | `_compose_roadmap` |
| 2296 | Function | `_compose_verdict` |
| 2354 | Function | `build_legacy_feedback_mirror` |
| 2364 | Function | `score_01` |
| 2368 | Function | `skill` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Generate the premium Interview Intelligence Report from stored evidence.` |
| 2 | `` |
| 3 | `The service is deliberately conservative:` |
| 4 | `` |
| 5 | `* Every question and answer is taken from the stored interview.` |
| 6 | `* The LLM analyses are treated as proposals. Quotes are verified against the` |
| 7 | `  transcript/code and unsupported scores are dropped.` |
| 8 | `* Audio metrics are never inferred because the application stores no audio` |
| 9 | `  recordings or word timings.` |
| 10 | `* The overall score is calculated deterministically from evidence-backed` |
| 11 | `  competency scores, never taken directly from the LLM.` |
| 12 | `"""` |
| 13 | `` |
| 14 | `from __future__ import annotations` |
| 15 | `` |
| 16 | `import asyncio` |
| 17 | `import logging` |
| 18 | `import re` |
| 19 | `from dataclasses import dataclass, field` |
| 20 | `from datetime import datetime, timezone` |
| 21 | `from typing import Any, Literal, Optional` |
| 22 | `` |
| 23 | `import instructor` |
| 24 | `from pydantic import BaseModel, Field` |
| 25 | `` |
| 26 | `from src.core.ai_client import create_ai_client` |
| 27 | `from src.core.config import settings` |
| 28 | `from src.models.interview import Interview` |
| 29 | `from src.schemas.report import (` |
| 30 | `    AnswerAnalysis,` |
| 31 | `    AudioMetrics,` |
| 32 | `    CandidateMetadata,` |
| 33 | `    CodeSubmissionAnalysis,` |
| 34 | `    CommunicationAnalysis,` |
| 35 | `    CompetencyEvaluation,` |
| 36 | `    DataAvailability,` |
| 37 | `    EvidenceCitation,` |
| 38 | `    ExecutiveSummary,` |
| 39 | `    GenerationMetadata,` |
| 40 | `    IdealAnswerComparison,` |
| 41 | `    InterviewerVerdict,` |
| 42 | `    InterviewIntelligenceReport,` |
| 43 | `    InterviewMetadata,` |
| 44 | `    LearningDay,` |
| 45 | `    LearningRoadmap,` |
| 46 | `    MetricResult,` |
| 47 | `    MistakeIntelligence,` |
| 48 | `    MistakeItem,` |
| 49 | `    NextMockInterview,` |
| 50 | `    PracticalExercise,` |
| 51 | `    ProblemSolvingAnalysis,` |
| 52 | `    ConceptToStudy,` |
| 53 | `    PriorityItem,` |
| 54 | `    Score,` |
| 55 | `    ScoreBand,` |
| 56 | `)` |
| 57 | `from src.services.analysis.evidence_builder import (` |
| 58 | `    EvidenceTurn,` |
| 59 | `    InterviewEvidenceLedger,` |
| 60 | `    build_evidence_ledger,` |
| 61 | `)` |
| 62 | `` |
| 63 | `logger = logging.getLogger(__name__)` |
| 64 | `` |
| 65 | `COMPETENCY_ORDER: tuple[str, ...] = (` |
| 66 | `    "technical_knowledge",` |
| 67 | `    "communication",` |
| 68 | `    "problem_solving",` |
| 69 | `    "code_quality",` |
| 70 | `    "answer_structure",` |
| 71 | `    "practical_understanding",` |
| 72 | `)` |
| 73 | `` |
| 74 | `COMPETENCY_LABELS: dict[str, str] = {` |
| 75 | `    "technical_knowledge": "Technical Knowledge",` |
| 76 | `    "communication": "Communication",` |
| 77 | `    "problem_solving": "Problem-Solving",` |
| 78 | `    "code_quality": "Code Quality",` |
| 79 | `    "answer_structure": "Answer Structure",` |
| 80 | `    "practical_understanding": "Practical Understanding",` |
| 81 | `}` |
| 82 | `` |
| 83 | `COMPETENCY_WHY: dict[str, str] = {` |
| 84 | `    "technical_knowledge": (` |
| 85 | `        "Interviewers use technical accuracy to judge whether you can make sound "` |
| 86 | `        "decisions without close supervision."` |
| 87 | `    ),` |
| 88 | `    "communication": (` |
| 89 | `        "Clear communication determines whether your knowledge is understood and "` |
| 90 | `        "whether an interviewer would trust you in front of stakeholders."` |
| 91 | `    ),` |
| 92 | `    "problem_solving": (` |
| 93 | `        "Problem-solving evidence shows how you reason when the answer is not "` |
| 94 | `        "memorised, which is what most technical interviews are designed to test."` |
| 95 | `    ),` |
| 96 | `    "code_quality": (` |
| 97 | `        "Code quality shows whether your solutions are correct, maintainable, and "` |
| 98 | `        "safe to ship, not merely whether they run once."` |
| 99 | `    ),` |
| 100 | `    "answer_structure": (` |
| 101 | `        "A structured answer helps an interviewer follow your reasoning and verify "` |
| 102 | `        "the depth behind your claims."` |
| 103 | `    ),` |
| 104 | `    "practical_understanding": (` |
| 105 | `        "Practical understanding separates textbook definitions from the ability to "` |
| 106 | `        "apply ideas to real systems and trade-offs."` |
| 107 | `    ),` |
| 108 | `}` |
| 109 | `` |
| 110 | `_SCORE_WEIGHTS: dict[str, float] = {` |
| 111 | `    "technical_knowledge": 0.25,` |
| 112 | `    "communication": 0.20,` |
| 113 | `    "problem_solving": 0.20,` |
| 114 | `    "code_quality": 0.15,` |
| 115 | `    "answer_structure": 0.10,` |
| 116 | `    "practical_understanding": 0.10,` |
| 117 | `}` |
| 118 | `` |
| 119 | `` |
| 120 | `class ReportGenerationError(RuntimeError):` |
| 121 | `    """Raised when the report cannot be generated safely."""` |
| 122 | `` |
| 123 | `` |
| 124 | `@dataclass` |
| 125 | `class ReportGenerationOutcome:` |
| 126 | `    """Result of a report generation attempt."""` |
| 127 | `` |
| 128 | `    report: Optional[InterviewIntelligenceReport] = None` |
| 129 | `    insufficient_reason: Optional[str] = None` |
| 130 | `    details: dict[str, Any] = field(default_factory=dict)` |
| 131 | `` |
| 132 | `` |
| 133 | `# ---------------------------------------------------------------------------` |
| 134 | `# Internal LLM response models` |
| 135 | `# ---------------------------------------------------------------------------` |
| 136 | `` |
| 137 | `class QuestionAnalysisOut(BaseModel):` |
| 138 | `    question_number: int = Field(ge=1)` |
| 139 | `    question_type: Literal[` |
| 140 | `        "technical", "behavioral", "situational", "coding", "experience", "other"` |
| 141 | `    ] = "other"` |
| 142 | `    answer_status: Literal[` |
| 143 | `        "correct", "partially_correct", "incorrect", "open_ended", "no_answer"` |
| 144 | `    ] = "open_ended"` |
| 145 | `    correctness_explanation: str = ""` |
| 146 | `    what_was_correct: list[str] = Field(default_factory=list)` |
| 147 | `    what_was_incorrect: list[str] = Field(default_factory=list)` |
| 148 | `    what_was_missing: list[str] = Field(default_factory=list)` |
| 149 | `    interviewer_expectation: str = ""` |
| 150 | `    ideal_answer: str = ""` |
| 151 | `    improved_answer: str = ""` |
| 152 | `    follow_up_questions: list[str] = Field(default_factory=list)` |
| 153 | `    learning_recommendations: list[str] = Field(default_factory=list)` |
| 154 | `    score_value: Optional[int] = Field(default=None, ge=0, le=100)` |
| 155 | `    score_justification: str = ""` |
| 156 | `    evidence_quotes: list[str] = Field(default_factory=list)` |
| 157 | `` |
| 158 | `` |
| 159 | `class QuestionBatchOut(BaseModel):` |
| 160 | `    analyses: list[QuestionAnalysisOut] = Field(default_factory=list)` |
| 161 | `` |
| 162 | `` |
| 163 | `class CodeAnalysisOut(BaseModel):` |
| 164 | `    submission_index: int = Field(ge=1)` |
| 165 | `    problem_understanding: str = ""` |
| 166 | `    approach_selection: str = ""` |
| 167 | `    logical_reasoning: str = ""` |
| 168 | `    algorithm_selection: str = ""` |
| 169 | `    edge_cases: str = ""` |
| 170 | `    optimization: str = ""` |
| 171 | `    time_complexity: str = ""` |
| 172 | `    space_complexity: str = ""` |
| 173 | `    complexity_confidence: Literal["high", "medium", "low", "unknown"] = "unknown"` |
| 174 | `    code_quality: str = ""` |
| 175 | `    score_value: Optional[int] = Field(default=None, ge=0, le=100)` |
| 176 | `    score_justification: str = ""` |
| 177 | `    evidence_quotes: list[str] = Field(default_factory=list)` |
| 178 | `` |
| 179 | `` |
| 180 | `class CodeBatchOut(BaseModel):` |
| 181 | `    analyses: list[CodeAnalysisOut] = Field(default_factory=list)` |
| 182 | `` |
| 183 | `` |
| 184 | `class CompetencyOut(BaseModel):` |
| 185 | `    key: Literal[` |
| 186 | `        "technical_knowledge",` |
| 187 | `        "communication",` |
| 188 | `        "problem_solving",` |
| 189 | `        "code_quality",` |
| 190 | `        "answer_structure",` |
| 191 | `        "practical_understanding",` |
| 192 | `    ]` |
| 193 | `    score_value: Optional[int] = Field(default=None, ge=0, le=100)` |
| 194 | `    score_justification: str = ""` |
| 195 | `    summary: str = ""` |
| 196 | `    what_went_well: list[str] = Field(default_factory=list)` |
| 197 | `    what_was_missing: list[str] = Field(default_factory=list)` |
| 198 | `    why_it_matters: str = ""` |
| 199 | `    improvement_advice: list[str] = Field(default_factory=list)` |
| 200 | `    evidence_question_numbers: list[int] = Field(default_factory=list)` |
| 201 | `    evidence_quotes: list[str] = Field(default_factory=list)` |
| 202 | `` |
| 203 | `` |
| 204 | `class ExecutiveOut(BaseModel):` |
| 205 | `    performance_narrative: str = ""` |
| 206 | `    strengths: list[str] = Field(default_factory=list)` |
| 207 | `    critical_weaknesses: list[str] = Field(default_factory=list)` |
| 208 | `    interviewer_impression: str = ""` |
| 209 | `    most_important_improvement: str = ""` |
| 210 | `` |
| 211 | `` |
| 212 | `class VerdictOut(BaseModel):` |
| 213 | `    candidate_profile: str = ""` |
| 214 | `    technical_readiness: str = ""` |
| 215 | `    communication_readiness: str = ""` |
| 216 | `    strongest_qualities: list[str] = Field(default_factory=list)` |
| 217 | `    biggest_limitations: list[str] = Field(default_factory=list)` |
| 218 | `    recommended_next_steps: list[str] = Field(default_factory=list)` |
| 219 | `` |
| 220 | `` |
| 221 | `class CoreSynthesisOut(BaseModel):` |
| 222 | `    executive_summary: ExecutiveOut` |
| 223 | `    competencies: list[CompetencyOut] = Field(default_factory=list)` |
| 224 | `    verdict: VerdictOut` |
| 225 | `` |
| 226 | `` |
| 227 | `class MetricOut(BaseModel):` |
| 228 | `    status: Literal[` |
| 229 | `        "evaluated", "insufficient_evidence", "not_available"` |
| 230 | `    ] = "insufficient_evidence"` |
| 231 | `    assessment: str = ""` |
| 232 | `    details: Optional[str] = None` |
| 233 | `    evidence_question_numbers: list[int] = Field(default_factory=list)` |
| 234 | `    evidence_quotes: list[str] = Field(default_factory=list)` |
| 235 | `` |
| 236 | `` |
| 237 | `class MistakeOut(BaseModel):` |
| 238 | `    category: Literal[` |
| 239 | `        "conceptual_error",` |
| 240 | `        "technical_inaccuracy",` |
| 241 | `        "incomplete_explanation",` |
| 242 | `        "logical_error",` |
| 243 | `        "missing_practical_example",` |
| 244 | `        "poor_answer_structure",` |
| 245 | `        "irrelevant_explanation",` |
| 246 | `        "repeated_mistake",` |
| 247 | `        "other",` |
| 248 | `    ] = "other"` |
| 249 | `    title: str` |
| 250 | `    severity: Literal["critical", "major", "moderate", "minor"] = "moderate"` |
| 251 | `    question_numbers: list[int] = Field(default_factory=list)` |
| 252 | `    explanation: str = ""` |
| 253 | `    root_cause: str = ""` |
| 254 | `    correction: str = ""` |
| 255 | `    prevention: str = ""` |
| 256 | `    evidence_quotes: list[str] = Field(default_factory=list)` |
| 257 | `` |
| 258 | `` |
| 259 | `class CommunicationOut(BaseModel):` |
| 260 | `    summary: str = ""` |
| 261 | `    clarity: MetricOut = Field(default_factory=MetricOut)` |
| 262 | `    explanation_structure: MetricOut = Field(default_factory=MetricOut)` |
| 263 | `    repetition: MetricOut = Field(default_factory=MetricOut)` |
| 264 | `    filler_words: MetricOut = Field(default_factory=MetricOut)` |
| 265 | `    relevance: MetricOut = Field(default_factory=MetricOut)` |
| 266 | `    conciseness: MetricOut = Field(default_factory=MetricOut)` |
| 267 | `` |
| 268 | `` |
| 269 | `class CoachingOut(BaseModel):` |
| 270 | `    mistakes_summary: str = ""` |
| 271 | `    positive_note: Optional[str] = None` |
| 272 | `    mistakes: list[MistakeOut] = Field(default_factory=list)` |
| 273 | `    communication: CommunicationOut = Field(default_factory=CommunicationOut)` |
| 274 | `` |
| 275 | `` |
| 276 | `class PriorityOut(BaseModel):` |
| 277 | `    weakness: str` |
| 278 | `    evidence_question_numbers: list[int] = Field(default_factory=list)` |
| 279 | `    competency_keys: list[Literal[` |
| 280 | `        "technical_knowledge",` |
| 281 | `        "communication",` |
| 282 | `        "problem_solving",` |
| 283 | `        "code_quality",` |
| 284 | `        "answer_structure",` |
| 285 | `        "practical_understanding",` |
| 286 | `    ]] = Field(default_factory=list)` |
| 287 | `    why_priority: str = ""` |
| 288 | `    action: str = ""` |
| 289 | `` |
| 290 | `` |
| 291 | `class ConceptOut(BaseModel):` |
| 292 | `    concept: str` |
| 293 | `    why_it_matters: str = ""` |
| 294 | `    evidence_question_numbers: list[int] = Field(default_factory=list)` |
| 295 | `` |
| 296 | `` |
| 297 | `class ExerciseOut(BaseModel):` |
| 298 | `    title: str` |
| 299 | `    instructions: str = ""` |
| 300 | `    success_criteria: str = ""` |
| 301 | `    evidence_question_numbers: list[int] = Field(default_factory=list)` |
| 302 | `` |
| 303 | `` |
| 304 | `class DayOut(BaseModel):` |
| 305 | `    focus: str` |
| 306 | `    activities: list[str] = Field(default_factory=list)` |
| 307 | `    outcome: str = ""` |
| 308 | `` |
| 309 | `` |
| 310 | `class MockOut(BaseModel):` |
| 311 | `    focus: str = ""` |
| 312 | `    format: str = "45-minute mixed mock interview"` |
| 313 | `    duration_minutes: int = 45` |
| 314 | `    topics: list[str] = Field(default_factory=list)` |
| 315 | `    success_criteria: list[str] = Field(default_factory=list)` |
| 316 | `` |
| 317 | `` |
| 318 | `class ComparisonOut(BaseModel):` |
| 319 | `    question_number: int = Field(ge=1)` |
| 320 | `    selection_reason: str = ""` |
| 321 | `    why_excellent_is_better: list[str] = Field(default_factory=list)` |
| 322 | `` |
| 323 | `` |
| 324 | `class RoadmapOut(BaseModel):` |
| 325 | `    summary: str = ""` |
| 326 | `    priorities: list[PriorityOut] = Field(default_factory=list)` |
| 327 | `    concepts: list[ConceptOut] = Field(default_factory=list)` |
| 328 | `    exercises: list[ExerciseOut] = Field(default_factory=list)` |
| 329 | `    daily_plan: list[DayOut] = Field(default_factory=list)` |
| 330 | `    revision_questions: list[str] = Field(default_factory=list)` |
| 331 | `    next_mock_interview: MockOut = Field(default_factory=MockOut)` |
| 332 | `    comparisons: list[ComparisonOut] = Field(default_factory=list)` |
| 333 | `` |
| 334 | `` |
| 335 | `# ---------------------------------------------------------------------------` |
| 336 | `# Helpers` |
| 337 | `# ---------------------------------------------------------------------------` |
| 338 | `` |
| 339 | `def score_band(value: Optional[int]) -&gt; ScoreBand:` |
| 340 | `    if value is None:` |
| 341 | `        return "Insufficient evidence"` |
| 342 | `    if value &gt;= 90:` |
| 343 | `        return "Exceptional"` |
| 344 | `    if value &gt;= 75:` |
| 345 | `        return "Strong"` |
| 346 | `    if value &gt;= 60:` |
| 347 | `        return "Competent"` |
| 348 | `    if value &gt;= 45:` |
| 349 | `        return "Developing"` |
| 350 | `    return "Needs focused practice"` |
| 351 | `` |
| 352 | `` |
| 353 | `def _score_interpretation(value: Optional[int]) -&gt; str:` |
| 354 | `    band = score_band(value)` |
| 355 | `    if value is None:` |
| 356 | `        return (` |
| 357 | `            "There was not enough evaluated evidence to calculate a reliable "` |
| 358 | `            "overall score for this interview."` |
| 359 | `        )` |
| 360 | `    explanations = {` |
| 361 | `        "Exceptional": "An exceptionally strong performance across the evaluated areas.",` |
| 362 | `        "Strong": "A strong performance with a few clearly identifiable gaps.",` |
| 363 | `        "Competent": "A competent performance that shows working knowledge with meaningful gaps.",` |
| 364 | `        "Developing": "A developing performance: some foundations are present, but key gaps remain.",` |
| 365 | `        "Needs focused practice": "The evidence shows major gaps that need focused practice before a real interview.",` |
| 366 | `    }` |
| 367 | `    return f"{value}/100 — {band}. {explanations[band]}"` |
| 368 | `` |
| 369 | `` |
| 370 | `def _normalise_space(text: str) -&gt; str:` |
| 371 | `    return re.sub(r"\s+", " ", (text or "").strip()).lower()` |
| 372 | `` |
| 373 | `` |
| 374 | `def _quote_supported(quote: str, sources: list[str]) -&gt; bool:` |
| 375 | `    needle = _normalise_space(quote.strip().strip('"').strip("'").strip("…"))` |
| 376 | `    if len(needle) &lt; 5:` |
| 377 | `        return False` |
| 378 | `    for source in sources:` |
| 379 | `        if needle in _normalise_space(source):` |
| 380 | `            return True` |
| 381 | `    return False` |
| 382 | `` |
| 383 | `` |
| 384 | `def _clean_list(items: list[str], limit: int = 6) -&gt; list[str]:` |
| 385 | `    cleaned: list[str] = []` |
| 386 | `    seen: set[str] = set()` |
| 387 | `    for item in items or []:` |
| 388 | `        text = re.sub(r"\s+", " ", str(item or "")).strip()` |
| 389 | `        if not text:` |
| 390 | `            continue` |
| 391 | `        key = text.lower()` |
| 392 | `        if key in seen:` |
| 393 | `            continue` |
| 394 | `        seen.add(key)` |
| 395 | `        cleaned.append(text)` |
| 396 | `        if len(cleaned) &gt;= limit:` |
| 397 | `            break` |
| 398 | `    return cleaned` |
| 399 | `` |
| 400 | `` |
| 401 | `def _clean_text(text: str, fallback: str = "", limit: int = 2500) -&gt; str:` |
| 402 | `    cleaned = re.sub(r"[ \t]+", " ", str(text or "")).strip()` |
| 403 | `    return cleaned[:limit] if cleaned else fallback` |
| 404 | `` |
| 405 | `` |
| 406 | `def _answer_sources(ledger: InterviewEvidenceLedger) -&gt; list[str]:` |
| 407 | `    return [t.candidate_answer for t in ledger.turns if t.candidate_answer]` |
| 408 | `` |
| 409 | `` |
| 410 | `def _all_text_sources(ledger: InterviewEvidenceLedger) -&gt; list[str]:` |
| 411 | `    return _answer_sources(ledger) + [` |
| 412 | `        message["content"] for message in ledger.transcript` |
| 413 | `    ]` |
| 414 | `` |
| 415 | `` |
| 416 | `def _code_sources(ledger: InterviewEvidenceLedger) -&gt; list[str]:` |
| 417 | `    return [submission.code for submission in ledger.code_submissions]` |
| 418 | `` |
| 419 | `` |
| 420 | `def _excerpt(text: str, limit: int = 300) -&gt; str:` |
| 421 | `    cleaned = re.sub(r"\s+", " ", (text or "").strip())` |
| 422 | `    if not cleaned:` |
| 423 | `        return ""` |
| 424 | `    return cleaned[:limit]` |
| 425 | `` |
| 426 | `` |
| 427 | `def _valid_question_numbers(` |
| 428 | `    numbers: list[int], ledger: InterviewEvidenceLedger` |
| 429 | `) -&gt; list[int]:` |
| 430 | `    available = {turn.question_number for turn in ledger.turns}` |
| 431 | `    result: list[int] = []` |
| 432 | `    for number in numbers or []:` |
| 433 | `        try:` |
| 434 | `            value = int(number)` |
| 435 | `        except (TypeError, ValueError):` |
| 436 | `            continue` |
| 437 | `        if value in available and value not in result:` |
| 438 | `            result.append(value)` |
| 439 | `    return result` |
| 440 | `` |
| 441 | `` |
| 442 | `def _turns_for(` |
| 443 | `    numbers: list[int], ledger: InterviewEvidenceLedger` |
| 444 | `) -&gt; list[EvidenceTurn]:` |
| 445 | `    by_number = {turn.question_number: turn for turn in ledger.turns}` |
| 446 | `    return [by_number[n] for n in numbers if n in by_number]` |
| 447 | `` |
| 448 | `` |
| 449 | `def _citations_from_numbers(` |
| 450 | `    numbers: list[int],` |
| 451 | `    ledger: InterviewEvidenceLedger,` |
| 452 | `    *,` |
| 453 | `    max_items: int = 3,` |
| 454 | `) -&gt; list[EvidenceCitation]:` |
| 455 | `    citations: list[EvidenceCitation] = []` |
| 456 | `    for turn in _turns_for(numbers, ledger):` |
| 457 | `        if turn.candidate_answer:` |
| 458 | `            citations.append(EvidenceCitation(` |
| 459 | `                quote=_excerpt(turn.candidate_answer, 320),` |
| 460 | `                source="candidate_answer",` |
| 461 | `                question_number=turn.question_number,` |
| 462 | `            ))` |
| 463 | `        if len(citations) &gt;= max_items:` |
| 464 | `            break` |
| 465 | `    return citations` |
| 466 | `` |
| 467 | `` |
| 468 | `def _verified_citations(` |
| 469 | `    quotes: list[str],` |
| 470 | `    ledger: InterviewEvidenceLedger,` |
| 471 | `    *,` |
| 472 | `    question_number: Optional[int] = None,` |
| 473 | `    source: Literal["candidate_answer", "code"] = "candidate_answer",` |
| 474 | `    max_items: int = 3,` |
| 475 | `) -&gt; list[EvidenceCitation]:` |
| 476 | `    sources = (` |
| 477 | `        _code_sources(ledger)` |
| 478 | `        if source == "code"` |
| 479 | `        else _answer_sources(ledger)` |
| 480 | `    )` |
| 481 | `    citations: list[EvidenceCitation] = []` |
| 482 | `    for quote in quotes or []:` |
| 483 | `        cleaned = _excerpt(str(quote), 320)` |
| 484 | `        if cleaned and _quote_supported(cleaned, sources):` |
| 485 | `            citations.append(EvidenceCitation(` |
| 486 | `                quote=cleaned,` |
| 487 | `                source=source,` |
| 488 | `                question_number=question_number,` |
| 489 | `            ))` |
| 490 | `        if len(citations) &gt;= max_items:` |
| 491 | `            break` |
| 492 | `    return citations` |
| 493 | `` |
| 494 | `` |
| 495 | `def _find_question_number_for_text(` |
| 496 | `    text: str, ledger: InterviewEvidenceLedger` |
| 497 | `) -&gt; Optional[int]:` |
| 498 | `    needle = _normalise_space(text)[:160]` |
| 499 | `    if len(needle) &lt; 20:` |
| 500 | `        return None` |
| 501 | `    for turn in ledger.turns:` |
| 502 | `        if needle in _normalise_space(turn.candidate_answer):` |
| 503 | `            return turn.question_number` |
| 504 | `    return None` |
| 505 | `` |
| 506 | `` |
| 507 | `def _make_score(` |
| 508 | `    value: Optional[int],` |
| 509 | `    justification: str,` |
| 510 | `    evidence: list[EvidenceCitation],` |
| 511 | `    *,` |
| 512 | `    default_justification: str,` |
| 513 | `) -&gt; Score:` |
| 514 | `    if value is None or not evidence:` |
| 515 | `        return Score(` |
| 516 | `            value=None,` |
| 517 | `            classification="Insufficient evidence",` |
| 518 | `            justification=justification or default_justification,` |
| 519 | `            evidence=[],` |
| 520 | `        )` |
| 521 | `    clamped = max(0, min(100, int(value)))` |
| 522 | `    return Score(` |
| 523 | `        value=clamped,` |
| 524 | `        classification=score_band(clamped),` |
| 525 | `        justification=justification or default_justification,` |
| 526 | `        evidence=evidence,` |
| 527 | `    )` |
| 528 | `` |
| 529 | `` |
| 530 | `# ---------------------------------------------------------------------------` |
| 531 | `# Prompt digests` |
| 532 | `# ---------------------------------------------------------------------------` |
| 533 | `` |
| 534 | `def _resume_prompt(ledger: InterviewEvidenceLedger) -&gt; str:` |
| 535 | `    return ledger.resume_digest[:1400] or "No resume context was stored."` |
| 536 | `` |
| 537 | `` |
| 538 | `def _job_prompt(ledger: InterviewEvidenceLedger) -&gt; str:` |
| 539 | `    return (ledger.job_description or "No job description was stored.")[:1200]` |
| 540 | `` |
| 541 | `` |
| 542 | `def _question_prompt_batch(turns: list[EvidenceTurn]) -&gt; str:` |
| 543 | `    blocks: list[str] = []` |
| 544 | `    for turn in turns:` |
| 545 | `        assessment = turn.live_assessment or {}` |
| 546 | `        lines = [` |
| 547 | `            f"QUESTION {turn.question_number}",` |
| 548 | `            f"Question: {turn.question[:700]}",` |
| 549 | `            f"Question style hint: {turn.question_type_hint or 'unknown'}",` |
| 550 | `        ]` |
| 551 | `        if turn.reference_answer:` |
| 552 | `            lines.append(f"Stored reference answer / expected points: {turn.reference_answer[:600]}")` |
| 553 | `        if turn.candidate_answer:` |
| 554 | `            lines.append(f"Candidate answer (verbatim): {turn.candidate_answer[:1600]}")` |
| 555 | `        else:` |
| 556 | `            lines.append("Candidate answer: [NO ANSWER RECORDED]")` |
| 557 | `        if assessment:` |
| 558 | `            lines.append(` |
| 559 | `                "Stored live assessment: "` |
| 560 | `                f"status={assessment.get('status') or 'unknown'}, "` |
| 561 | `                f"quality={assessment.get('quality_score')}, "` |
| 562 | `                f"expected={str(assessment.get('model_answer') or '')[:400]}"` |
| 563 | `            )` |
| 564 | `        blocks.append("\n".join(lines))` |
| 565 | `    return "\n\n".join(blocks)` |
| 566 | `` |
| 567 | `` |
| 568 | `def _analysis_prompt_digest(analyses: list[AnswerAnalysis]) -&gt; str:` |
| 569 | `    lines: list[str] = []` |
| 570 | `    for analysis in analyses:` |
| 571 | `        score = analysis.score.value if analysis.score.value is not None else "not scored"` |
| 572 | `        lines.append(` |
| 573 | `            f"Q{analysis.question_number} \| {analysis.question_type} \| "` |
| 574 | `            f"{analysis.answer_status} \| score={score} \| "` |
| 575 | `            f"missing={'; '.join(analysis.what_was_missing[:3]) or 'none listed'} \| "` |
| 576 | `            f"incorrect={'; '.join(analysis.what_was_incorrect[:2]) or 'none listed'}"` |
| 577 | `        )` |
| 578 | `    return "\n".join(lines) or "No question-level analyses were available."` |
| 579 | `` |
| 580 | `` |
| 581 | `def _code_prompt_digest(ledger: InterviewEvidenceLedger) -&gt; str:` |
| 582 | `    if not ledger.code_submissions:` |
| 583 | `        return "No code was submitted."` |
| 584 | `    lines = []` |
| 585 | `    for submission in ledger.code_submissions:` |
| 586 | `        status = "not executed"` |
| 587 | `        if isinstance(submission.execution_result, dict):` |
| 588 | `            status = (` |
| 589 | `                "executed successfully"` |
| 590 | `                if submission.execution_result.get("success")` |
| 591 | `                else "execution failed"` |
| 592 | `            )` |
| 593 | `        lines.append(` |
| 594 | `            f"SUBMISSION {submission.submission_index}: language={submission.language}, "` |
| 595 | `            f"{status}, attempts={submission.attempt_count}"` |
| 596 | `        )` |
| 597 | `        if submission.problem_statement:` |
| 598 | `            lines.append(f"Problem: {submission.problem_statement[:500]}")` |
| 599 | `        if submission.code_quality:` |
| 600 | `            quality = submission.code_quality` |
| 601 | `            lines.append(` |
| 602 | `                "Stored code review: "` |
| 603 | `                f"quality={quality.get('quality_score')}, "` |
| 604 | `                f"correctness={quality.get('correctness_score')}, "` |
| 605 | `                f"efficiency={quality.get('efficiency_score')}, "` |
| 606 | `                f"readability={quality.get('readability_score')}, "` |
| 607 | `                f"feedback={str(quality.get('feedback') or '')[:400]}"` |
| 608 | `            )` |
| 609 | `        lines.append("Code:\n```" + submission.language + "\n" + submission.code[:4000] + "\n```")` |
| 610 | `    return "\n\n".join(lines)` |
| 611 | `` |
| 612 | `` |
| 613 | `def _metrics_prompt(ledger: InterviewEvidenceLedger) -&gt; str:` |
| 614 | `    metrics = ledger.metrics` |
| 615 | `    return (` |
| 616 | `        f"Questions recorded: {metrics.question_count}; "` |
| 617 | `        f"answered: {metrics.answered_question_count}; "` |
| 618 | `        f"substantive answers: {metrics.substantive_answer_count}; "` |
| 619 | `        f"average answer length: {metrics.average_words} words; "` |
| 620 | `        f"range: {metrics.shortest_answer_words}-{metrics.longest_answer_words}; "` |
| 621 | `        f"filler words (text only): {metrics.filler_total} "` |
| 622 | `        f"({metrics.filler_per_100_words} per 100 words); "` |
| 623 | `        f"repeated phrases: {metrics.repeated_phrases or 'none'}; "` |
| 624 | `        f"duplicate answers: {metrics.duplicate_answers or 'none'}; "` |
| 625 | `        f"audio: NOT AVAILABLE (no recording or word timings stored)."` |
| 626 | `    )` |
| 627 | `` |
| 628 | `` |
| 629 | `# ---------------------------------------------------------------------------` |
| 630 | `# Service` |
| 631 | `# ---------------------------------------------------------------------------` |
| 632 | `` |
| 633 | `class IntelligenceReportService:` |
| 634 | `    """Generate an evidence-backed interview intelligence report."""` |
| 635 | `` |
| 636 | `    def __init__(self) -&gt; None:` |
| 637 | `        self._client = None` |
| 638 | `        self._llm_calls = 0` |
| 639 | `        self._warnings: list[str] = []` |
| 640 | `        self._started_at: datetime \| None = None` |
| 641 | `` |
| 642 | `    def _get_client(self):` |
| 643 | `        if self._client is None:` |
| 644 | `            client = create_ai_client().with_options(` |
| 645 | `                timeout=180.0,` |
| 646 | `                max_retries=2,` |
| 647 | `            )` |
| 648 | `            self._client = instructor.patch(client)` |
| 649 | `        return self._client` |
| 650 | `` |
| 651 | `    async def _structured(` |
| 652 | `        self,` |
| 653 | `        *,` |
| 654 | `        response_model: type[BaseModel],` |
| 655 | `        system_prompt: str,` |
| 656 | `        user_prompt: str,` |
| 657 | `        temperature: float = 0.2,` |
| 658 | `    ) -&gt; BaseModel:` |
| 659 | `        last_error: Exception \| None = None` |
| 660 | `        for attempt in range(2):` |
| 661 | `            try:` |
| 662 | `                self._llm_calls += 1` |
| 663 | `                return await self._get_client().chat.completions.create(` |
| 664 | `                    model=settings.GROQ_LLM_MODEL,` |
| 665 | `                    response_model=response_model,` |
| 666 | `                    messages=[` |
| 667 | `                        {"role": "system", "content": system_prompt},` |
| 668 | `                        {"role": "user", "content": user_prompt},` |
| 669 | `                    ],` |
| 670 | `                    temperature=temperature,` |
| 671 | `                )` |
| 672 | `            except Exception as error:  # pragma: no cover - network path` |
| 673 | `                last_error = error` |
| 674 | `                logger.warning(` |
| 675 | `                    "Structured report call failed (attempt %s): %s",` |
| 676 | `                    attempt + 1,` |
| 677 | `                    error,` |
| 678 | `                )` |
| 679 | `                if attempt == 0:` |
| 680 | `                    await asyncio.sleep(1.5)` |
| 681 | `        raise ReportGenerationError(` |
| 682 | `            f"Structured analysis failed for {response_model.__name__}: {last_error}"` |
| 683 | `        )` |
| 684 | `` |
| 685 | `    # -- public entry point -------------------------------------------------` |
| 686 | `` |
| 687 | `    async def generate(` |
| 688 | `        self,` |
| 689 | `        interview: Interview,` |
| 690 | `        *,` |
| 691 | `        candidate_name: str \| None = None,` |
| 692 | `    ) -&gt; ReportGenerationOutcome:` |
| 693 | `        self._llm_calls = 0` |
| 694 | `        self._warnings = []` |
| 695 | `        self._started_at = datetime.now(timezone.utc)` |
| 696 | `` |
| 697 | `        ledger = build_evidence_ledger(` |
| 698 | `            interview,` |
| 699 | `            candidate_name=candidate_name,` |
| 700 | `        )` |
| 701 | `        substantive = ledger.substantive_turns` |
| 702 | `` |
| 703 | `        if not substantive:` |
| 704 | `            reason = self._insufficient_reason(ledger)` |
| 705 | `            return ReportGenerationOutcome(` |
| 706 | `                report=None,` |
| 707 | `                insufficient_reason=reason,` |
| 708 | `                details={` |
| 709 | `                    "insufficient_data": True,` |
| 710 | `                    "reason": reason,` |
| 711 | `                    "availability": ledger.availability.model_dump(),` |
| 712 | `                    "question_count": ledger.metrics.question_count,` |
| 713 | `                    "answered_question_count": ledger.metrics.answered_question_count,` |
| 714 | `                    "substantive_answer_count": ledger.metrics.substantive_answer_count,` |
| 715 | `                    "notes": ledger.notes,` |
| 716 | `                },` |
| 717 | `            )` |
| 718 | `` |
| 719 | `        question_analyses = await self._analyze_questions(ledger)` |
| 720 | `        code_analyses = await self._analyze_code(ledger)` |
| 721 | `` |
| 722 | `        try:` |
| 723 | `            core = await self._synthesise_core(` |
| 724 | `                ledger, question_analyses, code_analyses` |
| 725 | `            )` |
| 726 | `        except Exception:` |
| 727 | `            logger.exception(` |
| 728 | `                "Core report synthesis failed for interview %s; "` |
| 729 | `                "building a limited evidence-only report",` |
| 730 | `                ledger.interview_id,` |
| 731 | `            )` |
| 732 | `            self._warnings.append(` |
| 733 | `                "AI competency synthesis could not be completed. Scores were "` |
| 734 | `                "withheld; the report contains only available transcript and "` |
| 735 | `                "question-level evidence."` |
| 736 | `            )` |
| 737 | `            core = self._fallback_core()` |
| 738 | `` |
| 739 | `        coaching = await self._synthesise_coaching(` |
| 740 | `            ledger, question_analyses, code_analyses` |
| 741 | `        )` |
| 742 | `        roadmap = await self._synthesise_roadmap(` |
| 743 | `            ledger, question_analyses, code_analyses, core, coaching` |
| 744 | `        )` |
| 745 | `` |
| 746 | `        report = self._compose_report(` |
| 747 | `            ledger,` |
| 748 | `            question_analyses,` |
| 749 | `            code_analyses,` |
| 750 | `            core,` |
| 751 | `            coaching,` |
| 752 | `            roadmap,` |
| 753 | `        )` |
| 754 | `        return ReportGenerationOutcome(report=report)` |
| 755 | `` |
| 756 | `    def _fallback_core(self) -&gt; CoreSynthesisOut:` |
| 757 | `        return CoreSynthesisOut(` |
| 758 | `            executive_summary=ExecutiveOut(` |
| 759 | `                performance_narrative=(` |
| 760 | `                    "A complete AI evaluation could not be generated. This "` |
| 761 | `                    "limited report preserves the stored interview evidence "` |
| 762 | `                    "without assigning unsupported competency scores."` |
| 763 | `                ),` |
| 764 | `                interviewer_impression=(` |
| 765 | `                    "No overall interviewer impression is available because "` |
| 766 | `                    "the AI synthesis step did not complete."` |
| 767 | `                ),` |
| 768 | `                most_important_improvement=(` |
| 769 | `                    "Retry report generation when the AI analysis service is "` |
| 770 | `                    "available."` |
| 771 | `                ),` |
| 772 | `            ),` |
| 773 | `            competencies=[` |
| 774 | `                CompetencyOut(` |
| 775 | `                    key=key,` |
| 776 | `                    summary="Insufficient evidence was available to evaluate this competency.",` |
| 777 | `                )` |
| 778 | `                for key in COMPETENCY_ORDER` |
| 779 | `            ],` |
| 780 | `            verdict=VerdictOut(` |
| 781 | `                candidate_profile=(` |
| 782 | `                    "A candidate profile could not be generated because the "` |
| 783 | `                    "AI synthesis step did not complete."` |
| 784 | `                ),` |
| 785 | `                technical_readiness=(` |
| 786 | `                    "Not evaluated; the AI synthesis step did not complete."` |
| 787 | `                ),` |
| 788 | `                communication_readiness=(` |
| 789 | `                    "Not evaluated; the AI synthesis step did not complete."` |
| 790 | `                ),` |
| 791 | `            ),` |
| 792 | `        )` |
| 793 | `` |
| 794 | `    # -- insufficient data --------------------------------------------------` |
| 795 | `` |
| 796 | `    def _insufficient_reason(self, ledger: InterviewEvidenceLedger) -&gt; str:` |
| 797 | `        metrics = ledger.metrics` |
| 798 | `        if not ledger.turns:` |
| 799 | `            return (` |
| 800 | `                "No interview questions were stored for this session, so there "` |
| 801 | `                "is no evidence to evaluate."` |
| 802 | `            )` |
| 803 | `        if metrics.answered_question_count == 0:` |
| 804 | `            return (` |
| 805 | `                f"The interview contains {metrics.question_count} recorded "` |
| 806 | `                "question(s), but no candidate answer was stored for any of them."` |
| 807 | `            )` |
| 808 | `        return (` |
| 809 | `            f"The interview contains {metrics.answered_question_count} recorded "` |
| 810 | `            "answer(s), but none contains enough substance for a reliable "` |
| 811 | `            "evaluation. The report was not generated rather than inventing "` |
| 812 | `            "strengths, weaknesses, or scores."` |
| 813 | `        )` |
| 814 | `` |
| 815 | `    # -- question analysis --------------------------------------------------` |
| 816 | `` |
| 817 | `    async def _analyze_questions(` |
| 818 | `        self, ledger: InterviewEvidenceLedger` |
| 819 | `    ) -&gt; list[AnswerAnalysis]:` |
| 820 | `        batches = [` |
| 821 | `            ledger.turns[index:index + 3]` |
| 822 | `            for index in range(0, len(ledger.turns), 3)` |
| 823 | `        ]` |
| 824 | `        semaphore = asyncio.Semaphore(2)` |
| 825 | `` |
| 826 | `        async def run_batch(batch: list[EvidenceTurn]) -&gt; list[AnswerAnalysis]:` |
| 827 | `            async with semaphore:` |
| 828 | `                return await self._analyze_question_batch(ledger, batch)` |
| 829 | `` |
| 830 | `        results = await asyncio.gather(` |
| 831 | `            *(run_batch(batch) for batch in batches),` |
| 832 | `            return_exceptions=True,` |
| 833 | `        )` |
| 834 | `        by_number: dict[int, AnswerAnalysis] = {}` |
| 835 | `        for index, result in enumerate(results):` |
| 836 | `            if isinstance(result, Exception):` |
| 837 | `                self._warnings.append(` |
| 838 | `                    "One batch of question analyses could not be completed; "` |
| 839 | `                    "those questions are marked as unavailable."` |
| 840 | `                )` |
| 841 | `                logger.error("Question batch failed: %s", result)` |
| 842 | `                for turn in batches[index]:` |
| 843 | `                    by_number[turn.question_number] = self._fallback_question(` |
| 844 | `                        turn,` |
| 845 | `                        "A structured analysis could not be completed for this question.",` |
| 846 | `                    )` |
| 847 | `            else:` |
| 848 | `                for analysis in result:` |
| 849 | `                    by_number[analysis.question_number] = analysis` |
| 850 | `` |
| 851 | `        for turn in ledger.turns:` |
| 852 | `            if turn.question_number not in by_number:` |
| 853 | `                by_number[turn.question_number] = self._fallback_question(` |
| 854 | `                    turn,` |
| 855 | `                    "The structured analysis did not return this question.",` |
| 856 | `                )` |
| 857 | `` |
| 858 | `        return [by_number[turn.question_number] for turn in ledger.turns]` |
| 859 | `` |
| 860 | `    async def _analyze_question_batch(` |
| 861 | `        self,` |
| 862 | `        ledger: InterviewEvidenceLedger,` |
| 863 | `        batch: list[EvidenceTurn],` |
| 864 | `    ) -&gt; list[AnswerAnalysis]:` |
| 865 | `        system_prompt = (` |
| 866 | `            "You are a demanding but fair senior interviewer writing an "` |
| 867 | `            "evidence-based assessment. You may only use the supplied transcript "` |
| 868 | `            "and stored assessments. Never invent candidate statements, metrics, "` |
| 869 | `            "or achievements. Questions are provided with fixed numbers; return "` |
| 870 | `            "exactly one analysis per provided question and preserve those numbers."` |
| 871 | `        )` |
| 872 | `        user_prompt = f"""Analyse each interview answer below.` |
| 873 | `` |
| 874 | `{_job_prompt(ledger)}` |
| 875 | `` |
| 876 | `Resume context:` |
| 877 | `{_resume_prompt(ledger)}` |
| 878 | `` |
| 879 | `{_question_prompt_batch(batch)}` |
| 880 | `` |
| 881 | `For EVERY question:` |
| 882 | `- Classify the question type: technical, behavioral, situational, coding,` |
| 883 | `  experience, or other.` |
| 884 | `- Judge correctness as correct, partially_correct, incorrect, open_ended, or` |
| 885 | `  no_answer. Behavioral/experience questions are open_ended, not correct or` |
| 886 | `  incorrect. If there is no recorded answer, use no_answer.` |
| 887 | `- Explain what was correct, incorrect, and missing using only the actual answer.` |
| 888 | `- State the interviewer's expectation at a realistic interview level.` |
| 889 | `- Write an ideal interview-level answer and an improved version of the` |
| 890 | `  candidate's answer. Do not claim the candidate said anything they did not say.` |
| 891 | `- Suggest follow-up questions a real interviewer would ask.` |
| 892 | `- Suggest specific learning recommendations that follow from this answer.` |
| 893 | `- Award a score from 0-100 only when the answer provides enough evidence.` |
| 894 | `  Otherwise leave score_value null. Justify every score with concrete evidence.` |
| 895 | `- evidence_quotes must be short verbatim excerpts copied from the candidate's` |
| 896 | `  answer. Use an empty list when there is no answer. Do not paraphrase quotes.` |
| 897 | `- Keep bullet lists to 2-4 items. Be direct and specific; avoid generic praise.` |
| 898 | `` |
| 899 | `Reference answers are stored interview data and may be used as expected points.` |
| 900 | `Return exactly {len(batch)} analyses with these question numbers: {` |
| 901 | `            ', '.join(str(t.question_number) for t in batch)` |
| 902 | `        }."""` |
| 903 | `` |
| 904 | `        result = await self._structured(` |
| 905 | `            response_model=QuestionBatchOut,` |
| 906 | `            system_prompt=system_prompt,` |
| 907 | `            user_prompt=user_prompt,` |
| 908 | `        )` |
| 909 | `        assert isinstance(result, QuestionBatchOut)` |
| 910 | `        by_number = {item.question_number: item for item in result.analyses}` |
| 911 | `        analyses: list[AnswerAnalysis] = []` |
| 912 | `        for turn in batch:` |
| 913 | `            output = by_number.get(turn.question_number)` |
| 914 | `            if not output:` |
| 915 | `                analyses.append(self._fallback_question(` |
| 916 | `                    turn,` |
| 917 | `                    "The structured analysis did not return this question.",` |
| 918 | `                ))` |
| 919 | `            else:` |
| 920 | `                analyses.append(self._compose_question(turn, output, ledger))` |
| 921 | `        return analyses` |
| 922 | `` |
| 923 | `    def _compose_question(` |
| 924 | `        self,` |
| 925 | `        turn: EvidenceTurn,` |
| 926 | `        output: QuestionAnalysisOut,` |
| 927 | `        ledger: InterviewEvidenceLedger,` |
| 928 | `    ) -&gt; AnswerAnalysis:` |
| 929 | `        answer = turn.candidate_answer or ""` |
| 930 | `        status = output.answer_status` |
| 931 | `        if not answer.strip():` |
| 932 | `            status = "no_answer"` |
| 933 | `        elif output.question_type in ("behavioral", "experience", "situational"):` |
| 934 | `            status = "open_ended"` |
| 935 | `` |
| 936 | `        evidence = _verified_citations(` |
| 937 | `            output.evidence_quotes,` |
| 938 | `            ledger,` |
| 939 | `            question_number=turn.question_number,` |
| 940 | `        )` |
| 941 | `        if not evidence and answer.strip():` |
| 942 | `            evidence = [EvidenceCitation(` |
| 943 | `                quote=_excerpt(answer, 320),` |
| 944 | `                source="candidate_answer",` |
| 945 | `                question_number=turn.question_number,` |
| 946 | `            )]` |
| 947 | `        score_value = output.score_value` |
| 948 | `        if status == "no_answer" or not answer.strip():` |
| 949 | `            score_value = None` |
| 950 | `` |
| 951 | `        return AnswerAnalysis(` |
| 952 | `            question_number=turn.question_number,` |
| 953 | `            question=turn.question,` |
| 954 | `            question_type=output.question_type if output.question_type else (` |
| 955 | `                turn.question_type_hint` |
| 956 | `                if turn.question_type_hint in (` |
| 957 | `                    "technical", "behavioral", "situational", "coding",` |
| 958 | `                    "experience", "other",` |
| 959 | `                )` |
| 960 | `                else "other"` |
| 961 | `            ),` |
| 962 | `            candidate_answer=answer,` |
| 963 | `            answer_status=status,` |
| 964 | `            correctness_explanation=_clean_text(` |
| 965 | `                output.correctness_explanation,` |
| 966 | `                "Insufficient evidence was available to explain correctness.",` |
| 967 | `                1200,` |
| 968 | `            ),` |
| 969 | `            what_was_correct=_clean_list(output.what_was_correct),` |
| 970 | `            what_was_incorrect=_clean_list(output.what_was_incorrect),` |
| 971 | `            what_was_missing=_clean_list(output.what_was_missing),` |
| 972 | `            interviewer_expectation=_clean_text(` |
| 973 | `                output.interviewer_expectation,` |
| 974 | `                (` |
| 975 | `                    f"A strong answer would cover: {turn.reference_answer}"` |
| 976 | `                    if turn.reference_answer else` |
| 977 | `                    "The expected answer could not be reconstructed from the stored evidence."` |
| 978 | `                ),` |
| 979 | `                1800,` |
| 980 | `            ),` |
| 981 | `            ideal_answer=_clean_text(` |
| 982 | `                output.ideal_answer,` |
| 983 | `                turn.reference_answer or "",` |
| 984 | `                2500,` |
| 985 | `            ),` |
| 986 | `            improved_answer=_clean_text(output.improved_answer, "", 2200),` |
| 987 | `            follow_up_questions=_clean_list(output.follow_up_questions, 4),` |
| 988 | `            learning_recommendations=_clean_list(` |
| 989 | `                output.learning_recommendations, 5` |
| 990 | `            ),` |
| 991 | `            score=_make_score(` |
| 992 | `                score_value,` |
| 993 | `                output.score_justification,` |
| 994 | `                evidence,` |
| 995 | `                default_justification=(` |
| 996 | `                    "Insufficient evidence was available to score this answer."` |
| 997 | `                ),` |
| 998 | `            ),` |
| 999 | `            analysis_status="complete",` |
| 1000 | `        )` |
| 1001 | `` |
| 1002 | `    def _fallback_question(` |
| 1003 | `        self, turn: EvidenceTurn, reason: str` |
| 1004 | `    ) -&gt; AnswerAnalysis:` |
| 1005 | `        answer = turn.candidate_answer or ""` |
| 1006 | `        evidence: list[EvidenceCitation] = []` |
| 1007 | `        if answer.strip():` |
| 1008 | `            evidence = [EvidenceCitation(` |
| 1009 | `                quote=_excerpt(answer, 320),` |
| 1010 | `                source="candidate_answer",` |
| 1011 | `                question_number=turn.question_number,` |
| 1012 | `            )]` |
| 1013 | `        reference = (turn.reference_answer or "").strip()` |
| 1014 | `        return AnswerAnalysis(` |
| 1015 | `            question_number=turn.question_number,` |
| 1016 | `            question=turn.question,` |
| 1017 | `            question_type=(` |
| 1018 | `                turn.question_type_hint` |
| 1019 | `                if turn.question_type_hint in (` |
| 1020 | `                    "technical", "behavioral", "situational", "coding",` |
| 1021 | `                    "experience", "other",` |
| 1022 | `                )` |
| 1023 | `                else "other"` |
| 1024 | `            ),` |
| 1025 | `            candidate_answer=answer,` |
| 1026 | `            answer_status="no_answer" if not answer.strip() else "not_evaluated",` |
| 1027 | `            correctness_explanation=(` |
| 1028 | `                "No answer was recorded for this question."` |
| 1029 | `                if not answer.strip() else reason` |
| 1030 | `            ),` |
| 1031 | `            what_was_correct=[],` |
| 1032 | `            what_was_incorrect=[],` |
| 1033 | `            what_was_missing=[],` |
| 1034 | `            interviewer_expectation=(` |
| 1035 | `                f"A strong answer would cover: {reference}"` |
| 1036 | `                if reference else` |
| 1037 | `                "The expected answer could not be reconstructed from the stored evidence."` |
| 1038 | `            ),` |
| 1039 | `            ideal_answer=reference,` |
| 1040 | `            improved_answer="",` |
| 1041 | `            follow_up_questions=[],` |
| 1042 | `            learning_recommendations=[],` |
| 1043 | `            score=Score(` |
| 1044 | `                value=None,` |
| 1045 | `                classification="Insufficient evidence",` |
| 1046 | `                justification=reason,` |
| 1047 | `                evidence=evidence,` |
| 1048 | `            ),` |
| 1049 | `            analysis_status="unavailable",` |
| 1050 | `        )` |
| 1051 | `` |
| 1052 | `    # -- code analysis ------------------------------------------------------` |
| 1053 | `` |
| 1054 | `    async def _analyze_code(` |
| 1055 | `        self, ledger: InterviewEvidenceLedger` |
| 1056 | `    ) -&gt; list[CodeSubmissionAnalysis]:` |
| 1057 | `        if not ledger.code_submissions:` |
| 1058 | `            return []` |
| 1059 | `        try:` |
| 1060 | `            output = await self._structured(` |
| 1061 | `                response_model=CodeBatchOut,` |
| 1062 | `                system_prompt=(` |
| 1063 | `                    "You are a senior engineer reviewing submitted interview "` |
| 1064 | `                    "code. Use only the supplied code, execution output, and "` |
| 1065 | `                    "stored review. Do not claim tests passed unless the "` |
| 1066 | `                    "execution result proves it. Be specific about edge cases "` |
| 1067 | `                    "and complexity."` |
| 1068 | `                ),` |
| 1069 | `                user_prompt=f"""Review the actual submitted code below.` |
| 1070 | `` |
| 1071 | `{_job_prompt(ledger)}` |
| 1072 | `` |
| 1073 | `{_code_prompt_digest(ledger)}` |
| 1074 | `` |
| 1075 | `For every submission, evaluate:` |
| 1076 | `- problem understanding` |
| 1077 | `- approach selection` |
| 1078 | `- logical reasoning` |
| 1079 | `- algorithm selection` |
| 1080 | `- edge cases` |
| 1081 | `- optimization opportunities` |
| 1082 | `- time complexity` |
| 1083 | `- space complexity` |
| 1084 | `- code quality and readability` |
| 1085 | `- a score from 0-100 only if the code gives enough evidence` |
| 1086 | `` |
| 1087 | `Execution results are from the sandbox runner. If no test suite was attached,` |
| 1088 | `say it executed successfully, not that tests passed. If no execution result is` |
| 1089 | `stored, say it was not executed. evidence_quotes must be short verbatim` |
| 1090 | `excerpts copied from the submitted code.` |
| 1091 | `Return one analysis per submission index: {` |
| 1092 | `                ', '.join(str(s.submission_index) for s in ledger.code_submissions)` |
| 1093 | `            }.""",` |
| 1094 | `            )` |
| 1095 | `            assert isinstance(output, CodeBatchOut)` |
| 1096 | `            by_index = {item.submission_index: item for item in output.analyses}` |
| 1097 | `            analyses = []` |
| 1098 | `            for submission in ledger.code_submissions:` |
| 1099 | `                item = by_index.get(submission.submission_index)` |
| 1100 | `                if item:` |
| 1101 | `                    analyses.append(self._compose_code(submission, item, ledger))` |
| 1102 | `                else:` |
| 1103 | `                    analyses.append(self._fallback_code(submission, ledger))` |
| 1104 | `            return analyses` |
| 1105 | `        except Exception as error:` |
| 1106 | `            logger.error("Code analysis failed: %s", error)` |
| 1107 | `            self._warnings.append(` |
| 1108 | `                "The narrative code review could not be completed; stored "` |
| 1109 | `                "execution and code-quality evidence is shown instead."` |
| 1110 | `            )` |
| 1111 | `            return [` |
| 1112 | `                self._fallback_code(submission, ledger)` |
| 1113 | `                for submission in ledger.code_submissions` |
| 1114 | `            ]` |
| 1115 | `` |
| 1116 | `    def _compose_code(self, submission, output: CodeAnalysisOut, ledger) -&gt; CodeSubmissionAnalysis:` |
| 1117 | `        execution = submission.execution_result or {}` |
| 1118 | `        if not submission.execution_result:` |
| 1119 | `            execution_status = "not_executed"` |
| 1120 | `            execution_summary = "No execution result was stored for this submission."` |
| 1121 | `        elif execution.get("success"):` |
| 1122 | `            execution_status = "executed_successfully"` |
| 1123 | `            stdout = _excerpt(str(execution.get("stdout") or ""), 400)` |
| 1124 | `            execution_summary = (` |
| 1125 | `                f"Executed successfully in "` |
| 1126 | `                f"{execution.get('execution_time_ms', 0)} ms."` |
| 1127 | `                + (f" Output: {stdout}" if stdout else "")` |
| 1128 | `            )` |
| 1129 | `        else:` |
| 1130 | `            execution_status = "execution_failed"` |
| 1131 | `            stderr = _excerpt(` |
| 1132 | `                str(execution.get("stderr") or execution.get("error") or ""), 400` |
| 1133 | `            )` |
| 1134 | `            execution_summary = (` |
| 1135 | `                f"Execution exited with code {execution.get('exit_code')}."` |
| 1136 | `                + (f" Error output: {stderr}" if stderr else "")` |
| 1137 | `            )` |
| 1138 | `` |
| 1139 | `        evidence = _verified_citations(` |
| 1140 | `            output.evidence_quotes, ledger, source="code"` |
| 1141 | `        )` |
| 1142 | `        if not evidence:` |
| 1143 | `            evidence = [EvidenceCitation(` |
| 1144 | `                quote=_excerpt(submission.code, 320),` |
| 1145 | `                source="code",` |
| 1146 | `            )]` |
| 1147 | `        return CodeSubmissionAnalysis(` |
| 1148 | `            submission_index=submission.submission_index,` |
| 1149 | `            language=submission.language,` |
| 1150 | `            code=submission.code,` |
| 1151 | `            execution_status=execution_status,` |
| 1152 | `            execution_summary=execution_summary,` |
| 1153 | `            problem_understanding=_clean_text(` |
| 1154 | `                output.problem_understanding,` |
| 1155 | `                "Insufficient evidence to assess problem understanding.",` |
| 1156 | `            ),` |
| 1157 | `            approach_selection=_clean_text(` |
| 1158 | `                output.approach_selection,` |
| 1159 | `                "Insufficient evidence to assess approach selection.",` |
| 1160 | `            ),` |
| 1161 | `            logical_reasoning=_clean_text(` |
| 1162 | `                output.logical_reasoning,` |
| 1163 | `                "Insufficient evidence to assess logical reasoning.",` |
| 1164 | `            ),` |
| 1165 | `            algorithm_selection=_clean_text(` |
| 1166 | `                output.algorithm_selection,` |
| 1167 | `                "Insufficient evidence to assess algorithm selection.",` |
| 1168 | `            ),` |
| 1169 | `            edge_cases=_clean_text(` |
| 1170 | `                output.edge_cases,` |
| 1171 | `                "Insufficient evidence to assess edge-case coverage.",` |
| 1172 | `            ),` |
| 1173 | `            optimization=_clean_text(` |
| 1174 | `                output.optimization,` |
| 1175 | `                "Insufficient evidence to assess optimization.",` |
| 1176 | `            ),` |
| 1177 | `            time_complexity=_clean_text(output.time_complexity, "Not evaluated", 300),` |
| 1178 | `            space_complexity=_clean_text(output.space_complexity, "Not evaluated", 300),` |
| 1179 | `            complexity_confidence=output.complexity_confidence,` |
| 1180 | `            code_quality=_clean_text(` |
| 1181 | `                output.code_quality,` |
| 1182 | `                "Insufficient evidence to assess code quality.",` |
| 1183 | `            ),` |
| 1184 | `            score=_make_score(` |
| 1185 | `                output.score_value,` |
| 1186 | `                output.score_justification,` |
| 1187 | `                evidence,` |
| 1188 | `                default_justification=(` |
| 1189 | `                    "Insufficient evidence was available to score this submission."` |
| 1190 | `                ),` |
| 1191 | `            ),` |
| 1192 | `            analysis_status="complete",` |
| 1193 | `        )` |
| 1194 | `` |
| 1195 | `    def _fallback_code(self, submission, ledger) -&gt; CodeSubmissionAnalysis:` |
| 1196 | `        execution = submission.execution_result or {}` |
| 1197 | `        quality = submission.code_quality or {}` |
| 1198 | `        if not submission.execution_result:` |
| 1199 | `            execution_status = "not_executed"` |
| 1200 | `            execution_summary = "No execution result was stored for this submission."` |
| 1201 | `        elif execution.get("success"):` |
| 1202 | `            execution_status = "executed_successfully"` |
| 1203 | `            execution_summary = (` |
| 1204 | `                f"Executed successfully in "` |
| 1205 | `                f"{execution.get('execution_time_ms', 0)} ms."` |
| 1206 | `            )` |
| 1207 | `        else:` |
| 1208 | `            execution_status = "execution_failed"` |
| 1209 | `            execution_summary = (` |
| 1210 | `                f"Execution exited with code {execution.get('exit_code')}."` |
| 1211 | `            )` |
| 1212 | `` |
| 1213 | `        stored_quality = quality.get("quality_score")` |
| 1214 | `        score_value = (` |
| 1215 | `            round(float(stored_quality) * 100)` |
| 1216 | `            if isinstance(stored_quality, (int, float))` |
| 1217 | `            else None` |
| 1218 | `        )` |
| 1219 | `        evidence = [EvidenceCitation(` |
| 1220 | `            quote=_excerpt(submission.code, 320),` |
| 1221 | `            source="code",` |
| 1222 | `        )]` |
| 1223 | `        quality_text_parts = []` |
| 1224 | `        if quality.get("feedback"):` |
| 1225 | `            quality_text_parts.append(str(quality["feedback"]))` |
| 1226 | `        if quality.get("strengths"):` |
| 1227 | `            quality_text_parts.append(` |
| 1228 | `                "Strengths: " + "; ".join(map(str, quality["strengths"]))` |
| 1229 | `            )` |
| 1230 | `        if quality.get("weaknesses"):` |
| 1231 | `            quality_text_parts.append(` |
| 1232 | `                "Weaknesses: " + "; ".join(map(str, quality["weaknesses"]))` |
| 1233 | `            )` |
| 1234 | `        code_quality_text = " ".join(quality_text_parts) or (` |
| 1235 | `            "A stored code-quality review is not available for this submission."` |
| 1236 | `        )` |
| 1237 | `        return CodeSubmissionAnalysis(` |
| 1238 | `            submission_index=submission.submission_index,` |
| 1239 | `            language=submission.language,` |
| 1240 | `            code=submission.code,` |
| 1241 | `            execution_status=execution_status,` |
| 1242 | `            execution_summary=execution_summary,` |
| 1243 | `            problem_understanding="A narrative review could not be generated.",` |
| 1244 | `            approach_selection="A narrative review could not be generated.",` |
| 1245 | `            logical_reasoning="A narrative review could not be generated.",` |
| 1246 | `            algorithm_selection="A narrative review could not be generated.",` |
| 1247 | `            edge_cases="A narrative review could not be generated.",` |
| 1248 | `            optimization="A narrative review could not be generated.",` |
| 1249 | `            time_complexity="Not evaluated",` |
| 1250 | `            space_complexity="Not evaluated",` |
| 1251 | `            complexity_confidence="unknown",` |
| 1252 | `            code_quality=code_quality_text,` |
| 1253 | `            score=_make_score(` |
| 1254 | `                score_value,` |
| 1255 | `                (` |
| 1256 | `                    "Score taken from the stored code-quality review."` |
| 1257 | `                    if score_value is not None else` |
| 1258 | `                    "No evidence-backed code score was available."` |
| 1259 | `                ),` |
| 1260 | `                evidence,` |
| 1261 | `                default_justification=(` |
| 1262 | `                    "No evidence-backed code score was available."` |
| 1263 | `                ),` |
| 1264 | `            ),` |
| 1265 | `            analysis_status="limited",` |
| 1266 | `        )` |
| 1267 | `` |
| 1268 | `    # -- core synthesis -----------------------------------------------------` |
| 1269 | `` |
| 1270 | `    async def _synthesise_core(` |
| 1271 | `        self,` |
| 1272 | `        ledger: InterviewEvidenceLedger,` |
| 1273 | `        analyses: list[AnswerAnalysis],` |
| 1274 | `        code_analyses: list[CodeSubmissionAnalysis],` |
| 1275 | `    ) -&gt; CoreSynthesisOut:` |
| 1276 | `        code_summary = "\n".join(` |
| 1277 | `            f"Code {item.submission_index}: score="` |
| 1278 | `            f"{item.score.value if item.score.value is not None else 'not scored'}; "` |
| 1279 | `            f"{item.code_quality[:240]}"` |
| 1280 | `            for item in code_analyses` |
| 1281 | `        ) or "No code submissions."` |
| 1282 | `` |
| 1283 | `        user_prompt = f"""Write the senior interviewer's core evaluation of this` |
| 1284 | `specific interview. Use ONLY the evidence supplied.` |
| 1285 | `` |
| 1286 | `Interview: {ledger.title}` |
| 1287 | `Question style: {ledger.question_style}` |
| 1288 | `Duration: {ledger.duration_minutes or 'unknown'} minutes` |
| 1289 | `{_job_prompt(ledger)}` |
| 1290 | `` |
| 1291 | `Resume context:` |
| 1292 | `{_resume_prompt(ledger)}` |
| 1293 | `` |
| 1294 | `Deterministic transcript metrics:` |
| 1295 | `{_metrics_prompt(ledger)}` |
| 1296 | `` |
| 1297 | `Question-level analyses:` |
| 1298 | `{_analysis_prompt_digest(analyses)}` |
| 1299 | `` |
| 1300 | `Code:` |
| 1301 | `{code_summary}` |
| 1302 | `` |
| 1303 | `Requirements:` |
| 1304 | `- Evaluate exactly these six competencies, each exactly once: technical_knowledge,` |
| 1305 | `  communication, problem_solving, code_quality, answer_structure,` |
| 1306 | `  practical_understanding.` |
| 1307 | `- score_value must be 0-100 or null. Use null when the evidence is insufficient.` |
| 1308 | `- If no code was submitted, code_quality must be null and its summary must say it` |
| 1309 | `  was not evaluated.` |
| 1310 | `- Every competency score needs evidence_question_numbers pointing to real` |
| 1311 | `  question numbers and/or verbatim evidence_quotes from candidate answers.` |
| 1312 | `- Never invent audio, tone, emotion, confidence, or speaking-speed evidence.` |
| 1313 | `- what_went_well and what_was_missing must be concrete and short (2-4 items).` |
| 1314 | `- The executive summary must be specific to this interview, not generic advice.` |
| 1315 | `- The verdict is a practice assessment. Do not predict hiring outcomes or` |
| 1316 | `  guarantee employment.` |
| 1317 | `- Keep prose tight and useful. No emojis. No markdown formatting."""` |
| 1318 | `` |
| 1319 | `        result = await self._structured(` |
| 1320 | `            response_model=CoreSynthesisOut,` |
| 1321 | `            system_prompt=(` |
| 1322 | `                "You are a senior technical interviewer and career coach. Your "` |
| 1323 | `                "writing is precise, evidence-based, and honest about missing "` |
| 1324 | `                "data. You never fabricate scores or candidate achievements."` |
| 1325 | `            ),` |
| 1326 | `            user_prompt=user_prompt,` |
| 1327 | `        )` |
| 1328 | `        assert isinstance(result, CoreSynthesisOut)` |
| 1329 | `        return result` |
| 1330 | `` |
| 1331 | `    # -- coaching synthesis -------------------------------------------------` |
| 1332 | `` |
| 1333 | `    async def _synthesise_coaching(` |
| 1334 | `        self,` |
| 1335 | `        ledger: InterviewEvidenceLedger,` |
| 1336 | `        analyses: list[AnswerAnalysis],` |
| 1337 | `        code_analyses: list[CodeSubmissionAnalysis],` |
| 1338 | `    ) -&gt; CoachingOut:` |
| 1339 | `        user_prompt = f"""Analyse mistakes and communication for this interview.` |
| 1340 | `` |
| 1341 | `{_job_prompt(ledger)}` |
| 1342 | `` |
| 1343 | `Deterministic transcript metrics (these are the only quantitative` |
| 1344 | `communication data available):` |
| 1345 | `{_metrics_prompt(ledger)}` |
| 1346 | `` |
| 1347 | `Question-level analyses:` |
| 1348 | `{_analysis_prompt_digest(analyses)}` |
| 1349 | `` |
| 1350 | `Requirements:` |
| 1351 | `- Mistakes must be grounded in specific answers. Use question_numbers from the` |
| 1352 | `  list above. Explain the root cause, the correction, and how to prevent it.` |
| 1353 | `- Do not claim a repeated mistake unless the same pattern appears in at least` |
| 1354 | `  two distinct questions.` |
| 1355 | `- If there are no material mistakes, return an empty list and say so honestly.` |
| 1356 | `- Communication metrics must rely on the transcript only. Audio delivery was NOT` |
| 1357 | `  recorded; never discuss speaking speed, pauses, tone, emotion, confidence, or` |
| 1358 | `  nervousness.` |
| 1359 | `- For each communication metric, status is evaluated only when transcript` |
| 1360 | `  evidence exists; otherwise insufficient_evidence.` |
| 1361 | `- Quote verbatim candidate text in evidence_quotes. Do not invent quotes.` |
| 1362 | `- Relevance and structure should reference concrete answers.` |
| 1363 | `- Keep the summary concise and avoid repeating the question analysis verbatim."""` |
| 1364 | `` |
| 1365 | `        try:` |
| 1366 | `            result = await self._structured(` |
| 1367 | `                response_model=CoachingOut,` |
| 1368 | `                system_prompt=(` |
| 1369 | `                    "You are an expert interview coach. You are candid about "` |
| 1370 | `                    "mistakes, specific about fixes, and careful never to invent "` |
| 1371 | `                    "audio or behavioural measurements."` |
| 1372 | `                ),` |
| 1373 | `                user_prompt=user_prompt,` |
| 1374 | `            )` |
| 1375 | `            assert isinstance(result, CoachingOut)` |
| 1376 | `            return result` |
| 1377 | `        except Exception as error:` |
| 1378 | `            logger.error("Coaching synthesis failed: %s", error)` |
| 1379 | `            self._warnings.append(` |
| 1380 | `                "The communication and mistake synthesis could not be completed; "` |
| 1381 | `                "only deterministic transcript metrics are shown."` |
| 1382 | `            )` |
| 1383 | `            return CoachingOut(` |
| 1384 | `                mistakes_summary=(` |
| 1385 | `                    "A structured mistake analysis could not be completed for "` |
| 1386 | `                    "this interview."` |
| 1387 | `                ),` |
| 1388 | `                mistakes=[],` |
| 1389 | `                communication=CommunicationOut(` |
| 1390 | `                    summary=(` |
| 1391 | `                        "The narrative communication analysis could not be "` |
| 1392 | `                        "completed. Deterministic transcript metrics are shown."` |
| 1393 | `                    )` |
| 1394 | `                ),` |
| 1395 | `            )` |
| 1396 | `` |
| 1397 | `    # -- roadmap synthesis --------------------------------------------------` |
| 1398 | `` |
| 1399 | `    async def _synthesise_roadmap(` |
| 1400 | `        self,` |
| 1401 | `        ledger: InterviewEvidenceLedger,` |
| 1402 | `        analyses: list[AnswerAnalysis],` |
| 1403 | `        code_analyses: list[CodeSubmissionAnalysis],` |
| 1404 | `        core: CoreSynthesisOut,` |
| 1405 | `        coaching: CoachingOut,` |
| 1406 | `    ) -&gt; RoadmapOut:` |
| 1407 | `        try:` |
| 1408 | `            result = await self._structured(` |
| 1409 | `                response_model=RoadmapOut,` |
| 1410 | `                system_prompt=(` |
| 1411 | `                    "You are a pragmatic interview coach building a short, "` |
| 1412 | `                    "personalised study plan from actual interview evidence. "` |
| 1413 | `                    "Never recommend topics unrelated to the evidence."` |
| 1414 | `                ),` |
| 1415 | `                user_prompt=f"""Build a personalised learning roadmap for this candidate.` |
| 1416 | `` |
| 1417 | `Interview: {ledger.title}` |
| 1418 | `{_job_prompt(ledger)}` |
| 1419 | `` |
| 1420 | `Question-level analyses:` |
| 1421 | `{_analysis_prompt_digest(analyses)}` |
| 1422 | `` |
| 1423 | `Code:` |
| 1424 | `{_code_prompt_digest(ledger) if ledger.code_submissions else 'No code submitted.'}` |
| 1425 | `` |
| 1426 | `Competency evidence:` |
| 1427 | `{chr(10).join(` |
| 1428 | `    f"{item.key}: score={item.score_value}, missing={'; '.join(item.what_was_missing[:3])}"` |
| 1429 | `    for item in core.competencies` |
| 1430 | `)}` |
| 1431 | `` |
| 1432 | `Mistakes identified:` |
| 1433 | `{chr(10).join(` |
| 1434 | `    f"- {item.title} (Q{', Q'.join(map(str, item.question_numbers)) or 'no question'})"` |
| 1435 | `    for item in coaching.mistakes` |
| 1436 | `) or "None identified."}` |
| 1437 | `` |
| 1438 | `Requirements:` |
| 1439 | `- Provide at most five priorities, ordered by importance. Only include a` |
| 1440 | `  priority that is supported by the evidence above.` |
| 1441 | `- Every priority must reference real question numbers.` |
| 1442 | `- Concepts, exercises, and revision questions must follow directly from those` |
| 1443 | `  priorities. No generic study lists.` |
| 1444 | `- The daily plan should be 5 days, practical, and achievable in 45-90 minutes` |
| 1445 | `  per day.` |
| 1446 | `- The next mock interview should target the identified gaps.` |
| 1447 | `- Select 1-3 questions for ideal-answer comparison. Only select questions that` |
| 1448 | `  have a recorded candidate answer. Explain why the excellent answer is better.` |
| 1449 | `- Do not add audio or emotional claims.` |
| 1450 | `- No emojis. No markdown formatting.""",` |
| 1451 | `            )` |
| 1452 | `            assert isinstance(result, RoadmapOut)` |
| 1453 | `            return result` |
| 1454 | `        except Exception as error:` |
| 1455 | `            logger.error("Roadmap synthesis failed: %s", error)` |
| 1456 | `            self._warnings.append(` |
| 1457 | `                "The personalised roadmap synthesis failed; a minimal plan was "` |
| 1458 | `                "built from the evaluated gaps."` |
| 1459 | `            )` |
| 1460 | `            return RoadmapOut(` |
| 1461 | `                summary=(` |
| 1462 | `                    "The detailed roadmap could not be generated. Use the "` |
| 1463 | `                    "evaluated gaps and question-level feedback as your starting "` |
| 1464 | `                    "point."` |
| 1465 | `                ),` |
| 1466 | `            )` |
| 1467 | `` |
| 1468 | `    # -- composition --------------------------------------------------------` |
| 1469 | `` |
| 1470 | `    def _compose_report(` |
| 1471 | `        self,` |
| 1472 | `        ledger: InterviewEvidenceLedger,` |
| 1473 | `        analyses: list[AnswerAnalysis],` |
| 1474 | `        code_analyses: list[CodeSubmissionAnalysis],` |
| 1475 | `        core: CoreSynthesisOut,` |
| 1476 | `        coaching: CoachingOut,` |
| 1477 | `        roadmap: RoadmapOut,` |
| 1478 | `    ) -&gt; InterviewIntelligenceReport:` |
| 1479 | `        competency_map = {item.key: item for item in core.competencies}` |
| 1480 | `        competencies: list[CompetencyEvaluation] = []` |
| 1481 | `        for key in COMPETENCY_ORDER:` |
| 1482 | `            output = competency_map.get(key)` |
| 1483 | `            competencies.append(self._compose_competency(key, output, ledger, analyses))` |
| 1484 | `` |
| 1485 | `        overall = self._overall_score(competencies)` |
| 1486 | `        executive = self._compose_executive(` |
| 1487 | `            core.executive_summary, overall, competencies, analyses, roadmap` |
| 1488 | `        )` |
| 1489 | `        communication = self._compose_communication(` |
| 1490 | `            coaching.communication, ledger, analyses` |
| 1491 | `        )` |
| 1492 | `        mistakes = self._compose_mistakes(coaching, ledger)` |
| 1493 | `        problem_solving = self._compose_problem_solving(code_analyses)` |
| 1494 | `        comparisons = self._compose_comparisons(roadmap, analyses)` |
| 1495 | `        learning = self._compose_roadmap(roadmap, competencies, mistakes, analyses)` |
| 1496 | `        verdict = self._compose_verdict(` |
| 1497 | `            core.verdict, overall, competencies, executive, learning` |
| 1498 | `        )` |
| 1499 | `` |
| 1500 | `        generated_at = datetime.now(timezone.utc)` |
| 1501 | `        duration = (` |
| 1502 | `            (generated_at - self._started_at).total_seconds()` |
| 1503 | `            if self._started_at else 0.0` |
| 1504 | `        )` |
| 1505 | `        availability = DataAvailability(` |
| 1506 | `            transcript_available=ledger.availability.transcript_available,` |
| 1507 | `            audio_available=False,` |
| 1508 | `            code_available=ledger.availability.code_available,` |
| 1509 | `            resume_available=ledger.availability.resume_available,` |
| 1510 | `            job_description_available=ledger.availability.job_description_available,` |
| 1511 | `            reference_answers_available=ledger.availability.reference_answers_available,` |
| 1512 | `            question_metadata_available=ledger.availability.question_metadata_available,` |
| 1513 | `            notes=ledger.notes,` |
| 1514 | `        )` |
| 1515 | `` |
| 1516 | `        warnings = list(dict.fromkeys(self._warnings))` |
| 1517 | `        if not availability.audio_available:` |
| 1518 | `            warnings.append(` |
| 1519 | `                "Audio delivery was not evaluated because no recording or "` |
| 1520 | `                "word-level timing data is stored."` |
| 1521 | `            )` |
| 1522 | `` |
| 1523 | `        return InterviewIntelligenceReport(` |
| 1524 | `            generated_at=generated_at,` |
| 1525 | `            candidate=CandidateMetadata(` |
| 1526 | `                name=ledger.candidate_name,` |
| 1527 | `                target_role=ledger.title,` |
| 1528 | `                resume_available=availability.resume_available,` |
| 1529 | `            ),` |
| 1530 | `            interview=InterviewMetadata(` |
| 1531 | `                interview_id=ledger.interview_id,` |
| 1532 | `                title=ledger.title,` |
| 1533 | `                question_style=ledger.question_style,` |
| 1534 | `                started_at=(` |
| 1535 | `                    datetime.fromisoformat(ledger.started_at)` |
| 1536 | `                    if ledger.started_at else None` |
| 1537 | `                ),` |
| 1538 | `                completed_at=(` |
| 1539 | `                    datetime.fromisoformat(ledger.completed_at)` |
| 1540 | `                    if ledger.completed_at else None` |
| 1541 | `                ),` |
| 1542 | `                duration_minutes=ledger.duration_minutes,` |
| 1543 | `                question_count=ledger.metrics.question_count,` |
| 1544 | `                answered_question_count=ledger.metrics.answered_question_count,` |
| 1545 | `                code_submission_count=len(ledger.code_submissions),` |
| 1546 | `                job_description_available=availability.job_description_available,` |
| 1547 | `                resume_available=availability.resume_available,` |
| 1548 | `                topics_covered=ledger.topics_covered,` |
| 1549 | `            ),` |
| 1550 | `            data_availability=availability,` |
| 1551 | `            executive_summary=executive,` |
| 1552 | `            competency_evaluations=competencies,` |
| 1553 | `            question_analyses=analyses,` |
| 1554 | `            mistake_intelligence=mistakes,` |
| 1555 | `            communication_analysis=communication,` |
| 1556 | `            problem_solving_analysis=problem_solving,` |
| 1557 | `            ideal_answer_comparisons=comparisons,` |
| 1558 | `            learning_roadmap=learning,` |
| 1559 | `            interviewer_verdict=verdict,` |
| 1560 | `            generation=GenerationMetadata(` |
| 1561 | `                model=settings.GROQ_LLM_MODEL,` |
| 1562 | `                generated_at=generated_at,` |
| 1563 | `                duration_seconds=round(duration, 1),` |
| 1564 | `                llm_calls=self._llm_calls,` |
| 1565 | `                warnings=warnings,` |
| 1566 | `                evidence_coverage=(` |
| 1567 | `                    f"{ledger.metrics.answered_question_count} of "` |
| 1568 | `                    f"{ledger.metrics.question_count} questions answered; "` |
| 1569 | `                    f"{len(ledger.code_submissions)} code submission(s); "` |
| 1570 | `                    "audio unavailable."` |
| 1571 | `                ),` |
| 1572 | `            ),` |
| 1573 | `        )` |
| 1574 | `` |
| 1575 | `    def _compose_competency(` |
| 1576 | `        self,` |
| 1577 | `        key: str,` |
| 1578 | `        output: Optional[CompetencyOut],` |
| 1579 | `        ledger: InterviewEvidenceLedger,` |
| 1580 | `        analyses: list[AnswerAnalysis],` |
| 1581 | `    ) -&gt; CompetencyEvaluation:` |
| 1582 | `        label = COMPETENCY_LABELS[key]` |
| 1583 | `        numbers = _valid_question_numbers(` |
| 1584 | `            output.evidence_question_numbers if output else [], ledger` |
| 1585 | `        )` |
| 1586 | `        citations = _citations_from_numbers(numbers, ledger)` |
| 1587 | `        verified = _verified_citations(` |
| 1588 | `            output.evidence_quotes if output else [], ledger` |
| 1589 | `        )` |
| 1590 | `        for citation in verified:` |
| 1591 | `            if len(citations) &gt;= 4:` |
| 1592 | `                break` |
| 1593 | `            if not any(` |
| 1594 | `                _normalise_space(c.quote) == _normalise_space(citation.quote)` |
| 1595 | `                for c in citations` |
| 1596 | `            ):` |
| 1597 | `                citations.append(citation)` |
| 1598 | `` |
| 1599 | `        if key == "code_quality" and not ledger.code_submissions:` |
| 1600 | `            return CompetencyEvaluation(` |
| 1601 | `                key=key,` |
| 1602 | `                label=label,` |
| 1603 | `                score=Score(` |
| 1604 | `                    value=None,` |
| 1605 | `                    classification="Insufficient evidence",` |
| 1606 | `                    justification=(` |
| 1607 | `                        "No code was submitted during this interview, so code "` |
| 1608 | `                        "quality was not evaluated."` |
| 1609 | `                    ),` |
| 1610 | `                    evidence=[],` |
| 1611 | `                ),` |
| 1612 | `                summary=(` |
| 1613 | `                    "Code quality was not evaluated because no code submission "` |
| 1614 | `                    "was recorded."` |
| 1615 | `                ),` |
| 1616 | `                what_went_well=[],` |
| 1617 | `                what_was_missing=[],` |
| 1618 | `                why_it_matters=COMPETENCY_WHY[key],` |
| 1619 | `                improvement_advice=[` |
| 1620 | `                    "Attempt at least one coding question so code quality can be "` |
| 1621 | `                    "evaluated in your next mock interview."` |
| 1622 | `                ],` |
| 1623 | `                evidence=[],` |
| 1624 | `            )` |
| 1625 | `` |
| 1626 | `        if key == "code_quality" and ledger.code_submissions:` |
| 1627 | `            code_citations = [` |
| 1628 | `                EvidenceCitation(` |
| 1629 | `                    quote=_excerpt(submission.code, 320),` |
| 1630 | `                    source="code",` |
| 1631 | `                )` |
| 1632 | `                for submission in ledger.code_submissions[:2]` |
| 1633 | `            ]` |
| 1634 | `            citations = citations + code_citations` |
| 1635 | `` |
| 1636 | `        summary = _clean_text(` |
| 1637 | `            output.summary if output else "",` |
| 1638 | `            (` |
| 1639 | `                "Insufficient evidence was available to evaluate this competency."` |
| 1640 | `            ),` |
| 1641 | `            1200,` |
| 1642 | `        )` |
| 1643 | `        score_value = output.score_value if output else None` |
| 1644 | `        if score_value is not None and not citations:` |
| 1645 | `            score_value = None` |
| 1646 | `        score = _make_score(` |
| 1647 | `            score_value,` |
| 1648 | `            output.score_justification if output else "",` |
| 1649 | `            citations,` |
| 1650 | `            default_justification=(` |
| 1651 | `                "Insufficient evidence was available to evaluate this competency."` |
| 1652 | `            ),` |
| 1653 | `        )` |
| 1654 | `        if score.value is None and not citations:` |
| 1655 | `            summary = (` |
| 1656 | `                "Insufficient evidence was available to evaluate this competency."` |
| 1657 | `            )` |
| 1658 | `` |
| 1659 | `        advice = _clean_list(output.improvement_advice if output else [], 4)` |
| 1660 | `        if not advice:` |
| 1661 | `            lowest = sorted(` |
| 1662 | `                (a for a in analyses if a.score.value is not None),` |
| 1663 | `                key=lambda a: a.score.value or 0,` |
| 1664 | `            )[:1]` |
| 1665 | `            if lowest:` |
| 1666 | `                advice = lowest[0].learning_recommendations[:3]` |
| 1667 | `            if not advice:` |
| 1668 | `                advice = [` |
| 1669 | `                    "Revisit the question-level evidence in this report and "` |
| 1670 | `                    "practise the weakest answers out loud."` |
| 1671 | `                ]` |
| 1672 | `` |
| 1673 | `        return CompetencyEvaluation(` |
| 1674 | `            key=key,` |
| 1675 | `            label=label,` |
| 1676 | `            score=score,` |
| 1677 | `            summary=summary,` |
| 1678 | `            what_went_well=_clean_list(output.what_went_well if output else [], 4),` |
| 1679 | `            what_was_missing=_clean_list(output.what_was_missing if output else [], 4),` |
| 1680 | `            why_it_matters=_clean_text(` |
| 1681 | `                output.why_it_matters if output else "",` |
| 1682 | `                COMPETENCY_WHY[key],` |
| 1683 | `                800,` |
| 1684 | `            ),` |
| 1685 | `            improvement_advice=advice,` |
| 1686 | `            evidence=citations[:5],` |
| 1687 | `        )` |
| 1688 | `` |
| 1689 | `    def _overall_score(` |
| 1690 | `        self, competencies: list[CompetencyEvaluation]` |
| 1691 | `    ) -&gt; Optional[int]:` |
| 1692 | `        available = {` |
| 1693 | `            competency.key: competency.score.value` |
| 1694 | `            for competency in competencies` |
| 1695 | `            if competency.score.value is not None` |
| 1696 | `        }` |
| 1697 | `        if len(available) &lt; 3:` |
| 1698 | `            return None` |
| 1699 | `        if not any(` |
| 1700 | `            key in available` |
| 1701 | `            for key in ("technical_knowledge", "problem_solving", "communication")` |
| 1702 | `        ):` |
| 1703 | `            return None` |
| 1704 | `        weighted = 0.0` |
| 1705 | `        total_weight = 0.0` |
| 1706 | `        for key, value in available.items():` |
| 1707 | `            weight = _SCORE_WEIGHTS.get(key, 0.0)` |
| 1708 | `            if weight &lt;= 0:` |
| 1709 | `                continue` |
| 1710 | `            weighted += value * weight` |
| 1711 | `            total_weight += weight` |
| 1712 | `        if total_weight == 0:` |
| 1713 | `            return None` |
| 1714 | `        return int(round(weighted / total_weight))` |
| 1715 | `` |
| 1716 | `    def _compose_executive(` |
| 1717 | `        self,` |
| 1718 | `        output: ExecutiveOut,` |
| 1719 | `        overall: Optional[int],` |
| 1720 | `        competencies: list[CompetencyEvaluation],` |
| 1721 | `        analyses: list[AnswerAnalysis],` |
| 1722 | `        roadmap: RoadmapOut,` |
| 1723 | `    ) -&gt; ExecutiveSummary:` |
| 1724 | `        strengths = _clean_list(output.strengths, 5)` |
| 1725 | `        weaknesses = _clean_list(output.critical_weaknesses, 5)` |
| 1726 | `        if not strengths:` |
| 1727 | `            for competency in competencies:` |
| 1728 | `                strengths.extend(competency.what_went_well)` |
| 1729 | `                if len(strengths) &gt;= 5:` |
| 1730 | `                    break` |
| 1731 | `            strengths = _clean_list(strengths, 5)` |
| 1732 | `        if not weaknesses:` |
| 1733 | `            ordered = sorted(` |
| 1734 | `                (` |
| 1735 | `                    c for c in competencies` |
| 1736 | `                    if c.score.value is not None` |
| 1737 | `                ),` |
| 1738 | `                key=lambda c: c.score.value or 0,` |
| 1739 | `            )` |
| 1740 | `            for competency in ordered:` |
| 1741 | `                weaknesses.extend(competency.what_was_missing)` |
| 1742 | `                if len(weaknesses) &gt;= 5:` |
| 1743 | `                    break` |
| 1744 | `            weaknesses = _clean_list(weaknesses, 5)` |
| 1745 | `` |
| 1746 | `        narrative = _clean_text(` |
| 1747 | `            output.performance_narrative,` |
| 1748 | `            (` |
| 1749 | `                "The available interview evidence was analysed question by "` |
| 1750 | `                "question. Read the competency and question sections for the "` |
| 1751 | `                "specific evidence behind this assessment."` |
| 1752 | `            ),` |
| 1753 | `            2500,` |
| 1754 | `        )` |
| 1755 | `        impression = _clean_text(` |
| 1756 | `            output.interviewer_impression,` |
| 1757 | `            (` |
| 1758 | `                "The interviewer impression is limited to the evidence stored "` |
| 1759 | `                "for this session. It is a practice assessment, not a hiring "` |
| 1760 | `                "decision."` |
| 1761 | `            ),` |
| 1762 | `            1500,` |
| 1763 | `        )` |
| 1764 | `        improvement = _clean_text(` |
| 1765 | `            output.most_important_improvement,` |
| 1766 | `            (` |
| 1767 | `                roadmap.priorities[0].action` |
| 1768 | `                if roadmap.priorities and roadmap.priorities[0].action` |
| 1769 | `                else (` |
| 1770 | `                    "Complete a full mock interview with clear, structured "` |
| 1771 | `                    "answers so your performance can be evaluated reliably."` |
| 1772 | `                )` |
| 1773 | `            ),` |
| 1774 | `            900,` |
| 1775 | `        )` |
| 1776 | `` |
| 1777 | `        return ExecutiveSummary(` |
| 1778 | `            overall_score=overall,` |
| 1779 | `            score_classification=score_band(overall),` |
| 1780 | `            score_interpretation=_score_interpretation(overall),` |
| 1781 | `            performance_narrative=narrative,` |
| 1782 | `            strengths=strengths,` |
| 1783 | `            critical_weaknesses=weaknesses,` |
| 1784 | `            interviewer_impression=impression,` |
| 1785 | `            most_important_improvement=improvement,` |
| 1786 | `        )` |
| 1787 | `` |
| 1788 | `    def _compose_communication(` |
| 1789 | `        self,` |
| 1790 | `        output: CommunicationOut,` |
| 1791 | `        ledger: InterviewEvidenceLedger,` |
| 1792 | `        analyses: list[AnswerAnalysis],` |
| 1793 | `    ) -&gt; CommunicationAnalysis:` |
| 1794 | `        answer_count = ledger.metrics.answered_question_count` |
| 1795 | `        evidence_numbers = [` |
| 1796 | `            analysis.question_number` |
| 1797 | `            for analysis in analyses` |
| 1798 | `            if analysis.candidate_answer.strip()` |
| 1799 | `        ]` |
| 1800 | `` |
| 1801 | `        def metric(` |
| 1802 | `            metric_out: MetricOut,` |
| 1803 | `            *,` |
| 1804 | `            details: Optional[str] = None,` |
| 1805 | `        ) -&gt; MetricResult:` |
| 1806 | `            if answer_count == 0:` |
| 1807 | `                return MetricResult(` |
| 1808 | `                    status="insufficient_evidence",` |
| 1809 | `                    assessment=(` |
| 1810 | `                        "No candidate answers were recorded, so this metric "` |
| 1811 | `                        "could not be evaluated."` |
| 1812 | `                    ),` |
| 1813 | `                    details=None,` |
| 1814 | `                    evidence=[],` |
| 1815 | `                )` |
| 1816 | `            citations = _verified_citations(` |
| 1817 | `                metric_out.evidence_quotes, ledger` |
| 1818 | `            )` |
| 1819 | `            numbers = _valid_question_numbers(` |
| 1820 | `                metric_out.evidence_question_numbers, ledger` |
| 1821 | `            )` |
| 1822 | `            if not citations:` |
| 1823 | `                citations = _citations_from_numbers(numbers[:2], ledger, max_items=2)` |
| 1824 | `            if not citations and evidence_numbers:` |
| 1825 | `                citations = _citations_from_numbers(` |
| 1826 | `                    evidence_numbers[:1], ledger, max_items=1` |
| 1827 | `                )` |
| 1828 | `            status = metric_out.status` |
| 1829 | `            if status == "not_available":` |
| 1830 | `                status = "insufficient_evidence"` |
| 1831 | `            return MetricResult(` |
| 1832 | `                status=status,` |
| 1833 | `                assessment=_clean_text(` |
| 1834 | `                    metric_out.assessment,` |
| 1835 | `                    "Insufficient transcript evidence was available for this metric.",` |
| 1836 | `                    900,` |
| 1837 | `                ),` |
| 1838 | `                details=details,` |
| 1839 | `                evidence=citations,` |
| 1840 | `            )` |
| 1841 | `` |
| 1842 | `        metrics = ledger.metrics` |
| 1843 | `        repeated_details = (` |
| 1844 | `            "; ".join(metrics.repeated_phrases)` |
| 1845 | `            if metrics.repeated_phrases else` |
| 1846 | `            "No repeated four-word content phrases were detected across answers."` |
| 1847 | `        )` |
| 1848 | `        if metrics.duplicate_answers:` |
| 1849 | `            repeated_details += " Duplicate answers: " + "; ".join(` |
| 1850 | `                metrics.duplicate_answers` |
| 1851 | `            )` |
| 1852 | `        filler_details = (` |
| 1853 | `            f"{metrics.filler_total} common filler occurrence(s) in "` |
| 1854 | `            f"{metrics.total_words} words "` |
| 1855 | `            f"({metrics.filler_per_100_words} per 100 words)."` |
| 1856 | `            if metrics.total_words else` |
| 1857 | `            "No candidate answer text was available."` |
| 1858 | `        )` |
| 1859 | `        conciseness_details = (` |
| 1860 | `            f"Average answer length {metrics.average_words} words; "` |
| 1861 | `            f"range {metrics.shortest_answer_words}-{metrics.longest_answer_words}; "` |
| 1862 | `            f"{metrics.short_answer_count} short answer(s) and "` |
| 1863 | `            f"{metrics.long_answer_count} long answer(s)."` |
| 1864 | `            if metrics.answer_count else` |
| 1865 | `            "No candidate answer text was available."` |
| 1866 | `        )` |
| 1867 | `` |
| 1868 | `        return CommunicationAnalysis(` |
| 1869 | `            summary=_clean_text(` |
| 1870 | `                output.summary,` |
| 1871 | `                (` |
| 1872 | `                    "Only transcript-based communication evidence is available "` |
| 1873 | `                    "for this interview."` |
| 1874 | `                ),` |
| 1875 | `                1200,` |
| 1876 | `            ),` |
| 1877 | `            clarity=metric(output.clarity),` |
| 1878 | `            explanation_structure=metric(output.explanation_structure),` |
| 1879 | `            repetition=metric(output.repetition, details=repeated_details),` |
| 1880 | `            filler_words=metric(output.filler_words, details=filler_details),` |
| 1881 | `            relevance=metric(output.relevance),` |
| 1882 | `            conciseness=metric(output.conciseness, details=conciseness_details),` |
| 1883 | `            audio=AudioMetrics(),` |
| 1884 | `        )` |
| 1885 | `` |
| 1886 | `    def _compose_mistakes(` |
| 1887 | `        self,` |
| 1888 | `        output: CoachingOut,` |
| 1889 | `        ledger: InterviewEvidenceLedger,` |
| 1890 | `    ) -&gt; MistakeIntelligence:` |
| 1891 | `        mistakes: list[MistakeItem] = []` |
| 1892 | `        by_title: dict[str, MistakeItem] = {}` |
| 1893 | `` |
| 1894 | `        for item in output.mistakes[:8]:` |
| 1895 | `            numbers = _valid_question_numbers(item.question_numbers, ledger)` |
| 1896 | `            citations = _verified_citations(item.evidence_quotes, ledger)` |
| 1897 | `            if not citations:` |
| 1898 | `                citations = _citations_from_numbers(numbers[:2], ledger)` |
| 1899 | `            if not numbers and citations:` |
| 1900 | `                for citation in citations:` |
| 1901 | `                    number = _find_question_number_for_text(citation.quote, ledger)` |
| 1902 | `                    if number and number not in numbers:` |
| 1903 | `                        numbers.append(number)` |
| 1904 | `            if not numbers and not citations:` |
| 1905 | `                continue` |
| 1906 | `            title_key = _normalise_space(item.title)` |
| 1907 | `            existing = by_title.get(title_key)` |
| 1908 | `            if existing:` |
| 1909 | `                for number in numbers:` |
| 1910 | `                    if number not in existing.question_numbers:` |
| 1911 | `                        existing.question_numbers.append(number)` |
| 1912 | `                for citation in citations[:3]:` |
| 1913 | `                    if not any(` |
| 1914 | `                        _normalise_space(existing_citation.quote)` |
| 1915 | `                        == _normalise_space(citation.quote)` |
| 1916 | `                        for existing_citation in existing.evidence` |
| 1917 | `                    ):` |
| 1918 | `                        existing.evidence.append(citation)` |
| 1919 | `                existing.evidence = existing.evidence[:3]` |
| 1920 | `                continue` |
| 1921 | `` |
| 1922 | `            category = item.category` |
| 1923 | `            if not citations and numbers:` |
| 1924 | `                citations = _citations_from_numbers(numbers[:2], ledger)` |
| 1925 | `            mistake = MistakeItem(` |
| 1926 | `                category=category,` |
| 1927 | `                title=_clean_text(item.title, "Unlabelled mistake", 200),` |
| 1928 | `                severity=item.severity,` |
| 1929 | `                question_numbers=numbers,` |
| 1930 | `                evidence=citations[:3],` |
| 1931 | `                explanation=_clean_text(` |
| 1932 | `                    item.explanation,` |
| 1933 | `                    "No explanation was available for this mistake.",` |
| 1934 | `                    1200,` |
| 1935 | `                ),` |
| 1936 | `                root_cause=_clean_text(` |
| 1937 | `                    item.root_cause,` |
| 1938 | `                    "The root cause was not reconstructed from the evidence.",` |
| 1939 | `                    800,` |
| 1940 | `                ),` |
| 1941 | `                correction=_clean_text(` |
| 1942 | `                    item.correction,` |
| 1943 | `                    "Rework this answer with the missing points included.",` |
| 1944 | `                    800,` |
| 1945 | `                ),` |
| 1946 | `                prevention=_clean_text(` |
| 1947 | `                    item.prevention,` |
| 1948 | `                    "Practise the same question again and check the answer "` |
| 1949 | `                    "against the expected points.",` |
| 1950 | `                    800,` |
| 1951 | `                ),` |
| 1952 | `                recurrence="single_occurrence",` |
| 1953 | `            )` |
| 1954 | `            by_title[title_key] = mistake` |
| 1955 | `            mistakes.append(mistake)` |
| 1956 | `` |
| 1957 | `        for mistake in mistakes:` |
| 1958 | `            distinct_questions = set(mistake.question_numbers)` |
| 1959 | `            if len(distinct_questions) &gt;= 2:` |
| 1960 | `                mistake.recurrence = "repeated"` |
| 1961 | `            if (` |
| 1962 | `                mistake.category == "repeated_mistake"` |
| 1963 | `                and len(distinct_questions) &lt; 2` |
| 1964 | `            ):` |
| 1965 | `                mistake.category = "other"` |
| 1966 | `                mistake.recurrence = "single_occurrence"` |
| 1967 | `            if (` |
| 1968 | `                mistake.recurrence != "repeated"` |
| 1969 | `                and mistake.category == "repeated_mistake"` |
| 1970 | `            ):` |
| 1971 | `                mistake.category = "other"` |
| 1972 | `` |
| 1973 | `        if not mistakes:` |
| 1974 | `            if ledger.metrics.substantive_answer_count == 0:` |
| 1975 | `                summary = (` |
| 1976 | `                    "Insufficient evidence was available to identify mistakes "` |
| 1977 | `                    "in this interview."` |
| 1978 | `                )` |
| 1979 | `            else:` |
| 1980 | `                summary = (` |
| 1981 | `                    "No material mistakes were detected in the recorded answers. "` |
| 1982 | `                    "That does not mean the interview was flawless; it means no "` |
| 1983 | `                    "clear error was supported by the available evidence."` |
| 1984 | `                )` |
| 1985 | `        else:` |
| 1986 | `            summary = _clean_text(` |
| 1987 | `                output.mistakes_summary,` |
| 1988 | `                "The following mistakes are supported by specific answers.",` |
| 1989 | `                900,` |
| 1990 | `            )` |
| 1991 | `            if (` |
| 1992 | `                not any(m.recurrence == "repeated" for m in mistakes)` |
| 1993 | `                and re.search(r"\b(repeat\|recurring\|recurred)\b", summary, re.I)` |
| 1994 | `            ):` |
| 1995 | `                summary = (` |
| 1996 | `                    "The following mistakes are supported by specific answers. "` |
| 1997 | `                    "None was confirmed as a repeated pattern across multiple "` |
| 1998 | `                    "different questions."` |
| 1999 | `                )` |
| 2000 | `` |
| 2001 | `        positive = _clean_text(` |
| 2002 | `            output.positive_note or "",` |
| 2003 | `            "", 600,` |
| 2004 | `        ) or None` |
| 2005 | `        return MistakeIntelligence(` |
| 2006 | `            summary=summary,` |
| 2007 | `            mistakes=mistakes,` |
| 2008 | `            positive_note=positive,` |
| 2009 | `        )` |
| 2010 | `` |
| 2011 | `    def _compose_problem_solving(` |
| 2012 | `        self, code_analyses: list[CodeSubmissionAnalysis]` |
| 2013 | `    ) -&gt; ProblemSolvingAnalysis:` |
| 2014 | `        if not code_analyses:` |
| 2015 | `            return ProblemSolvingAnalysis(` |
| 2016 | `                status="not_evaluated",` |
| 2017 | `                summary=(` |
| 2018 | `                    "No code was submitted during this interview, so "` |
| 2019 | `                    "problem-solving with code was not evaluated."` |
| 2020 | `                ),` |
| 2021 | `                submissions=[],` |
| 2022 | `                missing_data_note=(` |
| 2023 | `                    "A coding question with a submitted solution is required "` |
| 2024 | `                    "before code-based problem-solving can be assessed."` |
| 2025 | `                ),` |
| 2026 | `            )` |
| 2027 | `        scored = [c.score.value for c in code_analyses if c.score.value is not None]` |
| 2028 | `        summary = (` |
| 2029 | `            f"{len(code_analyses)} code submission(s) were reviewed. "` |
| 2030 | `            + (` |
| 2031 | `                f"The average evidence-backed code score was "` |
| 2032 | `                f"{round(sum(scored) / len(scored))}/100."` |
| 2033 | `                if scored else` |
| 2034 | `                "No reliable code score could be calculated from the available "` |
| 2035 | `                "execution and review evidence."` |
| 2036 | `            )` |
| 2037 | `        )` |
| 2038 | `        return ProblemSolvingAnalysis(` |
| 2039 | `            status="evaluated",` |
| 2040 | `            summary=summary,` |
| 2041 | `            submissions=code_analyses,` |
| 2042 | `            missing_data_note=None,` |
| 2043 | `        )` |
| 2044 | `` |
| 2045 | `    def _compose_comparisons(` |
| 2046 | `        self,` |
| 2047 | `        roadmap: RoadmapOut,` |
| 2048 | `        analyses: list[AnswerAnalysis],` |
| 2049 | `    ) -&gt; list[IdealAnswerComparison]:` |
| 2050 | `        by_number = {analysis.question_number: analysis for analysis in analyses}` |
| 2051 | `        comparisons: list[IdealAnswerComparison] = []` |
| 2052 | `        for item in roadmap.comparisons:` |
| 2053 | `            analysis = by_number.get(item.question_number)` |
| 2054 | `            if not analysis or not analysis.candidate_answer.strip():` |
| 2055 | `                continue` |
| 2056 | `            if not analysis.ideal_answer.strip():` |
| 2057 | `                continue` |
| 2058 | `            comparisons.append(IdealAnswerComparison(` |
| 2059 | `                question_number=item.question_number,` |
| 2060 | `                selection_reason=_clean_text(` |
| 2061 | `                    item.selection_reason,` |
| 2062 | `                    "Selected to show the gap between the recorded answer and "` |
| 2063 | `                    "the interview-level expectation.",` |
| 2064 | `                    600,` |
| 2065 | `                ),` |
| 2066 | `                original_answer=analysis.candidate_answer,` |
| 2067 | `                improved_answer=analysis.improved_answer or analysis.candidate_answer,` |
| 2068 | `                excellent_answer=analysis.ideal_answer,` |
| 2069 | `                why_excellent_is_better=_clean_list(` |
| 2070 | `                    item.why_excellent_is_better or analysis.what_was_missing,` |
| 2071 | `                    4,` |
| 2072 | `                ),` |
| 2073 | `            ))` |
| 2074 | `            if len(comparisons) &gt;= 3:` |
| 2075 | `                break` |
| 2076 | `` |
| 2077 | `        if not comparisons:` |
| 2078 | `            answered = [` |
| 2079 | `                analysis for analysis in analyses` |
| 2080 | `                if analysis.candidate_answer.strip() and analysis.ideal_answer.strip()` |
| 2081 | `            ]` |
| 2082 | `            answered.sort(key=lambda analysis: (` |
| 2083 | `                analysis.score.value is None,` |
| 2084 | `                analysis.score.value if analysis.score.value is not None else 100,` |
| 2085 | `            ))` |
| 2086 | `            for analysis in answered[:3]:` |
| 2087 | `                comparisons.append(IdealAnswerComparison(` |
| 2088 | `                    question_number=analysis.question_number,` |
| 2089 | `                    selection_reason=(` |
| 2090 | `                        "Selected because it shows the clearest gap between the "` |
| 2091 | `                        "submitted answer and the interview-level expectation."` |
| 2092 | `                    ),` |
| 2093 | `                    original_answer=analysis.candidate_answer,` |
| 2094 | `                    improved_answer=(` |
| 2095 | `                        analysis.improved_answer or analysis.candidate_answer` |
| 2096 | `                    ),` |
| 2097 | `                    excellent_answer=analysis.ideal_answer,` |
| 2098 | `                    why_excellent_is_better=_clean_list(` |
| 2099 | `                        analysis.what_was_missing, 4` |
| 2100 | `                    ) or [` |
| 2101 | `                        "The excellent answer is more complete and specific than "` |
| 2102 | `                        "the recorded answer."` |
| 2103 | `                    ],` |
| 2104 | `                ))` |
| 2105 | `        return comparisons` |
| 2106 | `` |
| 2107 | `    def _compose_roadmap(` |
| 2108 | `        self,` |
| 2109 | `        output: RoadmapOut,` |
| 2110 | `        competencies: list[CompetencyEvaluation],` |
| 2111 | `        mistakes: MistakeIntelligence,` |
| 2112 | `        analyses: list[AnswerAnalysis],` |
| 2113 | `    ) -&gt; LearningRoadmap:` |
| 2114 | `        priorities: list[PriorityItem] = []` |
| 2115 | `        seen: set[str] = set()` |
| 2116 | `        for item in output.priorities:` |
| 2117 | `            weakness = _clean_text(item.weakness, "", 400)` |
| 2118 | `            if not weakness:` |
| 2119 | `                continue` |
| 2120 | `            key = _normalise_space(weakness)` |
| 2121 | `            if key in seen:` |
| 2122 | `                continue` |
| 2123 | `            seen.add(key)` |
| 2124 | `            analysis_numbers = {a.question_number for a in analyses}` |
| 2125 | `            numbers = [` |
| 2126 | `                n for n in item.evidence_question_numbers` |
| 2127 | `                if n in analysis_numbers` |
| 2128 | `            ]` |
| 2129 | `            competencies_valid = [` |
| 2130 | `                key for key in item.competency_keys` |
| 2131 | `                if key in COMPETENCY_ORDER` |
| 2132 | `            ]` |
| 2133 | `            if not numbers and not competencies_valid:` |
| 2134 | `                continue` |
| 2135 | `            priorities.append(PriorityItem(` |
| 2136 | `                rank=len(priorities) + 1,` |
| 2137 | `                weakness=weakness,` |
| 2138 | `                evidence_question_numbers=numbers,` |
| 2139 | `                competency_keys=competencies_valid,` |
| 2140 | `                why_priority=_clean_text(` |
| 2141 | `                    item.why_priority,` |
| 2142 | `                    "This gap is visible in the recorded interview evidence.",` |
| 2143 | `                    800,` |
| 2144 | `                ),` |
| 2145 | `                action=_clean_text(` |
| 2146 | `                    item.action,` |
| 2147 | `                    "Rework the related answers and practise them out loud.",` |
| 2148 | `                    800,` |
| 2149 | `                ),` |
| 2150 | `            ))` |
| 2151 | `            if len(priorities) &gt;= 5:` |
| 2152 | `                break` |
| 2153 | `` |
| 2154 | `        if not priorities:` |
| 2155 | `            ordered = sorted(` |
| 2156 | `                (c for c in competencies if c.score.value is not None),` |
| 2157 | `                key=lambda c: c.score.value or 0,` |
| 2158 | `            )` |
| 2159 | `            for competency in ordered:` |
| 2160 | `                evidence_numbers = [` |
| 2161 | `                    citation.question_number` |
| 2162 | `                    for citation in competency.evidence` |
| 2163 | `                    if citation.question_number` |
| 2164 | `                ]` |
| 2165 | `                priorities.append(PriorityItem(` |
| 2166 | `                    rank=len(priorities) + 1,` |
| 2167 | `                    weakness=(` |
| 2168 | `                        f"Strengthen {competency.label.lower()}: "` |
| 2169 | `                        f"{competency.summary[:180]}"` |
| 2170 | `                    ),` |
| 2171 | `                    evidence_question_numbers=evidence_numbers[:3],` |
| 2172 | `                    competency_keys=[competency.key],` |
| 2173 | `                    why_priority=(` |
| 2174 | `                        competency.score.justification` |
| 2175 | `                        or "This is the lowest evidence-backed competency score."` |
| 2176 | `                    ),` |
| 2177 | `                    action=(` |
| 2178 | `                        competency.improvement_advice[0]` |
| 2179 | `                        if competency.improvement_advice else` |
| 2180 | `                        "Practise the related questions and review the gap notes."` |
| 2181 | `                    ),` |
| 2182 | `                ))` |
| 2183 | `                if len(priorities) &gt;= 5:` |
| 2184 | `                    break` |
| 2185 | `` |
| 2186 | `        concepts = [` |
| 2187 | `            ConceptToStudy(` |
| 2188 | `                concept=_clean_text(item.concept, "", 200),` |
| 2189 | `                why_it_matters=_clean_text(item.why_it_matters, "", 600),` |
| 2190 | `                evidence_question_numbers=[` |
| 2191 | `                    n for n in item.evidence_question_numbers` |
| 2192 | `                    if n in {a.question_number for a in analyses}` |
| 2193 | `                ],` |
| 2194 | `            )` |
| 2195 | `            for item in output.concepts` |
| 2196 | `            if item.concept.strip()` |
| 2197 | `        ][:8]` |
| 2198 | `` |
| 2199 | `        exercises = [` |
| 2200 | `            PracticalExercise(` |
| 2201 | `                title=_clean_text(item.title, "", 200),` |
| 2202 | `                instructions=_clean_text(item.instructions, "", 900),` |
| 2203 | `                success_criteria=_clean_text(item.success_criteria, "", 600),` |
| 2204 | `                evidence_question_numbers=[` |
| 2205 | `                    n for n in item.evidence_question_numbers` |
| 2206 | `                    if n in {a.question_number for a in analyses}` |
| 2207 | `                ],` |
| 2208 | `            )` |
| 2209 | `            for item in output.exercises` |
| 2210 | `            if item.title.strip()` |
| 2211 | `        ][:5]` |
| 2212 | `` |
| 2213 | `        daily_plan: list[LearningDay] = []` |
| 2214 | `        for index, day in enumerate(output.daily_plan[:7], start=1):` |
| 2215 | `            focus = _clean_text(day.focus, "", 200)` |
| 2216 | `            if not focus:` |
| 2217 | `                continue` |
| 2218 | `            daily_plan.append(LearningDay(` |
| 2219 | `                day=index,` |
| 2220 | `                focus=focus,` |
| 2221 | `                activities=_clean_list(day.activities, 4),` |
| 2222 | `                outcome=_clean_text(day.outcome, "", 400),` |
| 2223 | `            ))` |
| 2224 | `` |
| 2225 | `        if not daily_plan and priorities:` |
| 2226 | `            for index, priority in enumerate(priorities[:5], start=1):` |
| 2227 | `                daily_plan.append(LearningDay(` |
| 2228 | `                    day=index,` |
| 2229 | `                    focus=priority.weakness[:160],` |
| 2230 | `                    activities=[` |
| 2231 | `                        f"Review the evidence for question(s) "` |
| 2232 | `                        f"{', '.join(map(str, priority.evidence_question_numbers)) or 'related to this gap'}.",` |
| 2233 | `                        f"Rewrite and practise the answer using this action: "` |
| 2234 | `                        f"{priority.action}",` |
| 2235 | `                    ],` |
| 2236 | `                    outcome="A clearer, more complete answer to the same question.",` |
| 2237 | `                ))` |
| 2238 | `` |
| 2239 | `        revision_questions = _clean_list(output.revision_questions, 8)` |
| 2240 | `        if not revision_questions:` |
| 2241 | `            revision_questions = [` |
| 2242 | `                analysis.question` |
| 2243 | `                for analysis in analyses` |
| 2244 | `                if analysis.score.value is not None and analysis.score.value &lt; 75` |
| 2245 | `            ][:5]` |
| 2246 | `` |
| 2247 | `        mock_output = output.next_mock_interview` |
| 2248 | `        mock = NextMockInterview(` |
| 2249 | `            focus=_clean_text(` |
| 2250 | `                mock_output.focus,` |
| 2251 | `                (` |
| 2252 | `                    priorities[0].weakness` |
| 2253 | `                    if priorities else` |
| 2254 | `                    "Revisit the interview questions with complete, structured answers."` |
| 2255 | `                ),` |
| 2256 | `                500,` |
| 2257 | `            ),` |
| 2258 | `            format=_clean_text(` |
| 2259 | `                mock_output.format,` |
| 2260 | `                "45-minute mixed mock interview",` |
| 2261 | `                300,` |
| 2262 | `            ),` |
| 2263 | `            duration_minutes=(` |
| 2264 | `                max(15, min(90, int(mock_output.duration_minutes or 45)))` |
| 2265 | `            ),` |
| 2266 | `            topics=_clean_list(mock_output.topics, 6) or [` |
| 2267 | `                priority.weakness[:120] for priority in priorities[:4]` |
| 2268 | `            ],` |
| 2269 | `            success_criteria=_clean_list(mock_output.success_criteria, 5) or [` |
| 2270 | `                "Answer each question with a direct response, supporting "` |
| 2271 | `                "reasoning, and a concrete example.",` |
| 2272 | `                "State assumptions and trade-offs when the question is open-ended.",` |
| 2273 | `            ],` |
| 2274 | `        )` |
| 2275 | `` |
| 2276 | `        summary = _clean_text(` |
| 2277 | `            output.summary,` |
| 2278 | `            (` |
| 2279 | `                "Focus first on the highest-severity gaps below. The plan is "` |
| 2280 | `                "short by design: practise the actual questions, then repeat a "` |
| 2281 | `                "similar mock interview to measure progress."` |
| 2282 | `            ),` |
| 2283 | `            1000,` |
| 2284 | `        )` |
| 2285 | `` |
| 2286 | `        return LearningRoadmap(` |
| 2287 | `            summary=summary,` |
| 2288 | `            top_priorities=priorities,` |
| 2289 | `            concepts_to_study=concepts,` |
| 2290 | `            practical_exercises=exercises,` |
| 2291 | `            daily_plan=daily_plan,` |
| 2292 | `            revision_questions=revision_questions,` |
| 2293 | `            next_mock_interview=mock,` |
| 2294 | `        )` |
| 2295 | `` |
| 2296 | `    def _compose_verdict(` |
| 2297 | `        self,` |
| 2298 | `        output: VerdictOut,` |
| 2299 | `        overall: Optional[int],` |
| 2300 | `        competencies: list[CompetencyEvaluation],` |
| 2301 | `        executive: ExecutiveSummary,` |
| 2302 | `        roadmap: LearningRoadmap,` |
| 2303 | `    ) -&gt; InterviewerVerdict:` |
| 2304 | `        by_key = {c.key: c for c in competencies}` |
| 2305 | `        technical = by_key["technical_knowledge"]` |
| 2306 | `        communication = by_key["communication"]` |
| 2307 | `` |
| 2308 | `        technical_readiness = _clean_text(` |
| 2309 | `            output.technical_readiness,` |
| 2310 | `            (` |
| 2311 | `                f"Technical readiness: {technical.score.classification.lower()}. "` |
| 2312 | `                f"{technical.summary}"` |
| 2313 | `            ),` |
| 2314 | `            1200,` |
| 2315 | `        )` |
| 2316 | `        communication_readiness = _clean_text(` |
| 2317 | `            output.communication_readiness,` |
| 2318 | `            (` |
| 2319 | `                f"Communication readiness: "` |
| 2320 | `                f"{communication.score.classification.lower()}. "` |
| 2321 | `                f"{communication.summary}"` |
| 2322 | `            ),` |
| 2323 | `            1200,` |
| 2324 | `        )` |
| 2325 | `        profile = _clean_text(` |
| 2326 | `            output.candidate_profile,` |
| 2327 | `            executive.performance_narrative,` |
| 2328 | `            1600,` |
| 2329 | `        )` |
| 2330 | `        qualities = _clean_list(output.strongest_qualities, 5) or executive.strengths[:5]` |
| 2331 | `        limitations = _clean_list(output.biggest_limitations, 5) or (` |
| 2332 | `            executive.critical_weaknesses[:5]` |
| 2333 | `        )` |
| 2334 | `        next_steps = _clean_list(output.recommended_next_steps, 5)` |
| 2335 | `        if not next_steps:` |
| 2336 | `            next_steps = [` |
| 2337 | `                priority.action` |
| 2338 | `                for priority in roadmap.top_priorities[:3]` |
| 2339 | `            ] or [` |
| 2340 | `                "Take another full mock interview and focus on complete, "` |
| 2341 | `                "structured answers."` |
| 2342 | `            ]` |
| 2343 | `` |
| 2344 | `        return InterviewerVerdict(` |
| 2345 | `            candidate_profile=profile,` |
| 2346 | `            technical_readiness=technical_readiness,` |
| 2347 | `            communication_readiness=communication_readiness,` |
| 2348 | `            strongest_qualities=qualities,` |
| 2349 | `            biggest_limitations=limitations,` |
| 2350 | `            recommended_next_steps=next_steps,` |
| 2351 | `        )` |
| 2352 | `` |
| 2353 | `` |
| 2354 | `def build_legacy_feedback_mirror(` |
| 2355 | `    report: InterviewIntelligenceReport,` |
| 2356 | `) -&gt; dict[str, Any]:` |
| 2357 | `    """Build the legacy ``Interview.feedback`` summary used by analytics.` |
| 2358 | `` |
| 2359 | `    The full report remains the source of truth. This mirror keeps existing` |
| 2360 | `    dashboard/analytics endpoints working without duplicating the report.` |
| 2361 | `    """` |
| 2362 | `    by_key = {item.key: item for item in report.competency_evaluations}` |
| 2363 | `` |
| 2364 | `    def score_01(key: str) -&gt; Optional[float]:` |
| 2365 | `        value = by_key[key].score.value` |
| 2366 | `        return round(value / 100, 3) if value is not None else None` |
| 2367 | `` |
| 2368 | `    def skill(key: str) -&gt; dict[str, Any]:` |
| 2369 | `        competency = by_key[key]` |
| 2370 | `        return {` |
| 2371 | `            "score": score_01(key),` |
| 2372 | `            "strengths": competency.what_went_well,` |
| 2373 | `            "weaknesses": competency.what_was_missing,` |
| 2374 | `            "recommendations": competency.improvement_advice,` |
| 2375 | `            "evaluated": competency.score.value is not None,` |
| 2376 | `        }` |
| 2377 | `` |
| 2378 | `    return {` |
| 2379 | `        "overall_score": (` |
| 2380 | `            round(report.executive_summary.overall_score / 100, 3)` |
| 2381 | `            if report.executive_summary.overall_score is not None else None` |
| 2382 | `        ),` |
| 2383 | `        "communication_score": score_01("communication"),` |
| 2384 | `        "technical_score": score_01("technical_knowledge"),` |
| 2385 | `        "problem_solving_score": score_01("problem_solving"),` |
| 2386 | `        "code_quality_score": score_01("code_quality"),` |
| 2387 | `        "skill_breakdown": {` |
| 2388 | `            "communication": skill("communication"),` |
| 2389 | `            "technical": skill("technical_knowledge"),` |
| 2390 | `            "problem_solving": skill("problem_solving"),` |
| 2391 | `            "code_quality": skill("code_quality"),` |
| 2392 | `        },` |
| 2393 | `        "strengths": report.executive_summary.strengths,` |
| 2394 | `        "weaknesses": report.executive_summary.critical_weaknesses,` |
| 2395 | `        "summary": report.executive_summary.performance_narrative,` |
| 2396 | `        "detailed_feedback": report.interviewer_verdict.candidate_profile,` |
| 2397 | `        "recommendations": [` |
| 2398 | `            priority.action for priority in report.learning_roadmap.top_priorities` |
| 2399 | `        ],` |
| 2400 | `        "topics_covered": report.interview.topics_covered,` |
| 2401 | `        "code_submissions_count": report.interview.code_submission_count,` |
| 2402 | `        "average_code_quality": (` |
| 2403 | `            round(by_key["code_quality"].score.value / 100, 3)` |
| 2404 | `            if by_key["code_quality"].score.value is not None else None` |
| 2405 | `        ),` |
| 2406 | `        "report_generated_at": report.generated_at.isoformat(),` |
| 2407 | `        "generated_from_report": True,` |
| 2408 | `    }` |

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
