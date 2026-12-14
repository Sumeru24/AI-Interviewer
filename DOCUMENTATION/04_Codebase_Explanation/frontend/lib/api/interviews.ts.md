# File: `frontend/lib/api/interviews.ts`

## 1. File Path

- Repository path: `frontend/lib/api/interviews.ts`
- Source file line count: 597

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { apiClient } from './client';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 48 | Function/export | `INTERVIEW_DURATION_OPTIONS` |
| 482 | Function/export | `interviewsApi` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `/**` |
| 2 | ` * Interview API endpoints and shared types.` |
| 3 | ` */` |
| 4 | `` |
| 5 | `import { apiClient } from './client';` |
| 6 | `` |
| 7 | `export interface ConversationMessage {` |
| 8 | `  role: 'user' \| 'assistant' \| 'system' \| string;` |
| 9 | `  content: string;` |
| 10 | `  timestamp?: string;` |
| 11 | `  metadata?: Record&lt;string, any&gt;;` |
| 12 | `}` |
| 13 | `` |
| 14 | `export interface SkillDetail {` |
| 15 | `  score: number \| null;` |
| 16 | `  strengths: string[];` |
| 17 | `  weaknesses: string[];` |
| 18 | `  recommendations: string[];` |
| 19 | `}` |
| 20 | `` |
| 21 | `export interface InterviewFeedback {` |
| 22 | `  overall_score?: number;` |
| 23 | `  communication_score?: number;` |
| 24 | `  technical_score?: number;` |
| 25 | `  problem_solving_score?: number;` |
| 26 | `  code_quality_score?: number;` |
| 27 | `  skill_breakdown?: {` |
| 28 | `    communication?: SkillDetail;` |
| 29 | `    technical?: SkillDetail;` |
| 30 | `    problem_solving?: SkillDetail;` |
| 31 | `    code_quality?: SkillDetail;` |
| 32 | `  };` |
| 33 | `  topics_covered?: string[];` |
| 34 | `  [key: string]: any;` |
| 35 | `}` |
| 36 | `` |
| 37 | `export interface InterviewSandbox {` |
| 38 | `  is_active?: boolean;` |
| 39 | `  initial_code?: string;` |
| 40 | `  exercise_description?: string;` |
| 41 | `  hints_provided?: string[];` |
| 42 | `  language?: string;` |
| 43 | `  last_activity_ts?: number;` |
| 44 | `  [key: string]: any;` |
| 45 | `}` |
| 46 | `` |
| 47 | `export type QuestionStyle = 'mixed' \| 'technical' \| 'behavioral';` |
| 48 | `export const INTERVIEW_DURATION_OPTIONS = [10, 20, 45] as const;` |
| 49 | `export type InterviewDuration = (typeof INTERVIEW_DURATION_OPTIONS)[number];` |
| 50 | `` |
| 51 | `export interface Interview {` |
| 52 | `  id: number;` |
| 53 | `  user_id: number;` |
| 54 | `  resume_id: number \| null;` |
| 55 | `  title: string;` |
| 56 | `  status: 'pending' \| 'in_progress' \| 'completed' \| 'cancelled' \| string;` |
| 57 | `  conversation_history?: ConversationMessage[] \| null;` |
| 58 | `  resume_context?: Record&lt;string, any&gt; \| null;` |
| 59 | `  job_description?: string \| null;` |
| 60 | `  question_style?: QuestionStyle;` |
| 61 | `  duration_minutes?: number;` |
| 62 | `  feedback?: InterviewFeedback \| null;` |
| 63 | `  report_status?:` |
| 64 | `    \| 'not_generated'` |
| 65 | `    \| 'generating'` |
| 66 | `    \| 'ready'` |
| 67 | `    \| 'failed'` |
| 68 | `    \| 'insufficient_data';` |
| 69 | `  report_generated_at?: string \| null;` |
| 70 | `  turn_count: number;` |
| 71 | `  current_message?: string \| null;` |
| 72 | `  sandbox?: InterviewSandbox \| null;` |
| 73 | `  started_at?: string \| null;` |
| 74 | `  completed_at?: string \| null;` |
| 75 | `  created_at: string;` |
| 76 | `  updated_at: string;` |
| 77 | `}` |
| 78 | `` |
| 79 | `export interface CreateInterviewInput {` |
| 80 | `  title: string;` |
| 81 | `  resume_id?: number;` |
| 82 | `  job_description?: string;` |
| 83 | `  question_style?: QuestionStyle;` |
| 84 | `  duration_minutes?: InterviewDuration;` |
| 85 | `}` |
| 86 | `` |
| 87 | `export interface InterviewSkillBreakdown {` |
| 88 | `  interview_id: number;` |
| 89 | `  interview_title: string;` |
| 90 | `  completed_at: string \| null;` |
| 91 | `  skill_breakdown: {` |
| 92 | `    communication: SkillDetail;` |
| 93 | `    technical: SkillDetail;` |
| 94 | `    problem_solving: SkillDetail;` |
| 95 | `    code_quality: SkillDetail;` |
| 96 | `  };` |
| 97 | `}` |
| 98 | `` |
| 99 | `export interface SkillProgressionPoint {` |
| 100 | `  interview_id: number;` |
| 101 | `  interview_title: string;` |
| 102 | `  date: string;` |
| 103 | `  score: number;` |
| 104 | `}` |
| 105 | `` |
| 106 | `export interface SkillProgression {` |
| 107 | `  communication: SkillProgressionPoint[];` |
| 108 | `  technical: SkillProgressionPoint[];` |
| 109 | `  problem_solving: SkillProgressionPoint[];` |
| 110 | `  code_quality: SkillProgressionPoint[];` |
| 111 | `}` |
| 112 | `` |
| 113 | `export interface SkillAverages {` |
| 114 | `  communication: number;` |
| 115 | `  technical: number;` |
| 116 | `  problem_solving: number;` |
| 117 | `  code_quality: number;` |
| 118 | `}` |
| 119 | `` |
| 120 | `export interface SkillComparisonResponse {` |
| 121 | `  comparison: {` |
| 122 | `    communication: Record&lt;number, number&gt;;` |
| 123 | `    technical: Record&lt;number, number&gt;;` |
| 124 | `    problem_solving: Record&lt;number, number&gt;;` |
| 125 | `    code_quality: Record&lt;number, number&gt;;` |
| 126 | `  };` |
| 127 | `  interviews: Array&lt;{` |
| 128 | `    id: number;` |
| 129 | `    title: string;` |
| 130 | `    completed_at: string \| null;` |
| 131 | `  }&gt;;` |
| 132 | `}` |
| 133 | `` |
| 134 | `export interface InterviewInsights {` |
| 135 | `  interview_id: number;` |
| 136 | `  title: string;` |
| 137 | `  status: string;` |
| 138 | `  turn_count: number;` |
| 139 | `  duration_minutes: number \| null;` |
| 140 | `  topics_covered: string[];` |
| 141 | `  code_submissions: number;` |
| 142 | `  average_code_quality: number;` |
| 143 | `  conversation_quality: {` |
| 144 | `    overall_score?: number \| null;` |
| 145 | `    communication_score?: number \| null;` |
| 146 | `    technical_score?: number \| null;` |
| 147 | `    problem_solving_score?: number \| null;` |
| 148 | `    code_quality_score?: number \| null;` |
| 149 | `  };` |
| 150 | `}` |
| 151 | `` |
| 152 | `/* ------------------------------------------------------------------ */` |
| 153 | `/* Interview Intelligence Report                                      */` |
| 154 | `/* ------------------------------------------------------------------ */` |
| 155 | `` |
| 156 | `export type ScoreBand =` |
| 157 | `  \| 'Exceptional'` |
| 158 | `  \| 'Strong'` |
| 159 | `  \| 'Competent'` |
| 160 | `  \| 'Developing'` |
| 161 | `  \| 'Needs focused practice'` |
| 162 | `  \| 'Insufficient evidence';` |
| 163 | `` |
| 164 | `export type EvidenceSource =` |
| 165 | `  \| 'candidate_answer'` |
| 166 | `  \| 'interviewer_question'` |
| 167 | `  \| 'code'` |
| 168 | `  \| 'resume'` |
| 169 | `  \| 'job_description';` |
| 170 | `` |
| 171 | `export type CorrectnessStatus =` |
| 172 | `  \| 'correct'` |
| 173 | `  \| 'partially_correct'` |
| 174 | `  \| 'incorrect'` |
| 175 | `  \| 'open_ended'` |
| 176 | `  \| 'no_answer'` |
| 177 | `  \| 'not_evaluated';` |
| 178 | `` |
| 179 | `export type CompetencyKey =` |
| 180 | `  \| 'technical_knowledge'` |
| 181 | `  \| 'communication'` |
| 182 | `  \| 'problem_solving'` |
| 183 | `  \| 'code_quality'` |
| 184 | `  \| 'answer_structure'` |
| 185 | `  \| 'practical_understanding';` |
| 186 | `` |
| 187 | `export type QuestionType =` |
| 188 | `  \| 'technical'` |
| 189 | `  \| 'behavioral'` |
| 190 | `  \| 'situational'` |
| 191 | `  \| 'coding'` |
| 192 | `  \| 'experience'` |
| 193 | `  \| 'other';` |
| 194 | `` |
| 195 | `export type MetricStatus =` |
| 196 | `  \| 'evaluated'` |
| 197 | `  \| 'insufficient_evidence'` |
| 198 | `  \| 'not_available';` |
| 199 | `` |
| 200 | `export interface EvidenceCitation {` |
| 201 | `  quote: string;` |
| 202 | `  source: EvidenceSource;` |
| 203 | `  question_number: number \| null;` |
| 204 | `  note?: string \| null;` |
| 205 | `}` |
| 206 | `` |
| 207 | `export interface ReportScore {` |
| 208 | `  value: number \| null;` |
| 209 | `  classification: ScoreBand;` |
| 210 | `  justification: string;` |
| 211 | `  evidence: EvidenceCitation[];` |
| 212 | `}` |
| 213 | `` |
| 214 | `export interface MetricResult {` |
| 215 | `  status: MetricStatus;` |
| 216 | `  assessment: string;` |
| 217 | `  details?: string \| null;` |
| 218 | `  evidence: EvidenceCitation[];` |
| 219 | `}` |
| 220 | `` |
| 221 | `export interface AudioMetrics {` |
| 222 | `  available: boolean;` |
| 223 | `  status: 'not_available' \| 'evaluated';` |
| 224 | `  reason: string;` |
| 225 | `  speaking_speed: MetricResult;` |
| 226 | `  long_pauses: MetricResult;` |
| 227 | `}` |
| 228 | `` |
| 229 | `export interface CandidateMetadata {` |
| 230 | `  name: string;` |
| 231 | `  target_role?: string \| null;` |
| 232 | `  resume_available: boolean;` |
| 233 | `}` |
| 234 | `` |
| 235 | `export interface ReportInterviewMetadata {` |
| 236 | `  interview_id: number;` |
| 237 | `  title: string;` |
| 238 | `  question_style: string;` |
| 239 | `  started_at?: string \| null;` |
| 240 | `  completed_at?: string \| null;` |
| 241 | `  duration_minutes?: number \| null;` |
| 242 | `  question_count: number;` |
| 243 | `  answered_question_count: number;` |
| 244 | `  code_submission_count: number;` |
| 245 | `  job_description_available: boolean;` |
| 246 | `  resume_available: boolean;` |
| 247 | `  topics_covered: string[];` |
| 248 | `}` |
| 249 | `` |
| 250 | `export interface ReportDataAvailability {` |
| 251 | `  transcript_available: boolean;` |
| 252 | `  audio_available: boolean;` |
| 253 | `  code_available: boolean;` |
| 254 | `  resume_available: boolean;` |
| 255 | `  job_description_available: boolean;` |
| 256 | `  reference_answers_available: boolean;` |
| 257 | `  question_metadata_available: boolean;` |
| 258 | `  notes: string[];` |
| 259 | `}` |
| 260 | `` |
| 261 | `export interface ExecutiveSummary {` |
| 262 | `  overall_score: number \| null;` |
| 263 | `  score_classification: ScoreBand;` |
| 264 | `  score_interpretation: string;` |
| 265 | `  performance_narrative: string;` |
| 266 | `  strengths: string[];` |
| 267 | `  critical_weaknesses: string[];` |
| 268 | `  interviewer_impression: string;` |
| 269 | `  most_important_improvement: string;` |
| 270 | `}` |
| 271 | `` |
| 272 | `export interface CompetencyEvaluation {` |
| 273 | `  key: CompetencyKey;` |
| 274 | `  label: string;` |
| 275 | `  score: ReportScore;` |
| 276 | `  summary: string;` |
| 277 | `  what_went_well: string[];` |
| 278 | `  what_was_missing: string[];` |
| 279 | `  why_it_matters: string;` |
| 280 | `  improvement_advice: string[];` |
| 281 | `  evidence: EvidenceCitation[];` |
| 282 | `}` |
| 283 | `` |
| 284 | `export interface AnswerAnalysis {` |
| 285 | `  question_number: number;` |
| 286 | `  question: string;` |
| 287 | `  question_type: QuestionType;` |
| 288 | `  candidate_answer: string;` |
| 289 | `  answer_status: CorrectnessStatus;` |
| 290 | `  correctness_explanation: string;` |
| 291 | `  what_was_correct: string[];` |
| 292 | `  what_was_incorrect: string[];` |
| 293 | `  what_was_missing: string[];` |
| 294 | `  interviewer_expectation: string;` |
| 295 | `  ideal_answer: string;` |
| 296 | `  improved_answer: string;` |
| 297 | `  follow_up_questions: string[];` |
| 298 | `  learning_recommendations: string[];` |
| 299 | `  score: ReportScore;` |
| 300 | `  analysis_status: 'complete' \| 'limited' \| 'unavailable';` |
| 301 | `}` |
| 302 | `` |
| 303 | `export interface MistakeItem {` |
| 304 | `  category:` |
| 305 | `    \| 'conceptual_error'` |
| 306 | `    \| 'technical_inaccuracy'` |
| 307 | `    \| 'incomplete_explanation'` |
| 308 | `    \| 'logical_error'` |
| 309 | `    \| 'missing_practical_example'` |
| 310 | `    \| 'poor_answer_structure'` |
| 311 | `    \| 'irrelevant_explanation'` |
| 312 | `    \| 'repeated_mistake'` |
| 313 | `    \| 'other';` |
| 314 | `  title: string;` |
| 315 | `  severity: 'critical' \| 'major' \| 'moderate' \| 'minor';` |
| 316 | `  question_numbers: number[];` |
| 317 | `  evidence: EvidenceCitation[];` |
| 318 | `  explanation: string;` |
| 319 | `  root_cause: string;` |
| 320 | `  correction: string;` |
| 321 | `  prevention: string;` |
| 322 | `  recurrence: 'single_occurrence' \| 'repeated' \| 'insufficient_evidence';` |
| 323 | `}` |
| 324 | `` |
| 325 | `export interface MistakeIntelligence {` |
| 326 | `  summary: string;` |
| 327 | `  mistakes: MistakeItem[];` |
| 328 | `  positive_note?: string \| null;` |
| 329 | `}` |
| 330 | `` |
| 331 | `export interface CommunicationAnalysis {` |
| 332 | `  summary: string;` |
| 333 | `  clarity: MetricResult;` |
| 334 | `  explanation_structure: MetricResult;` |
| 335 | `  repetition: MetricResult;` |
| 336 | `  filler_words: MetricResult;` |
| 337 | `  relevance: MetricResult;` |
| 338 | `  conciseness: MetricResult;` |
| 339 | `  audio: AudioMetrics;` |
| 340 | `}` |
| 341 | `` |
| 342 | `export interface CodeSubmissionAnalysis {` |
| 343 | `  submission_index: number;` |
| 344 | `  question_number?: number \| null;` |
| 345 | `  language: string;` |
| 346 | `  code: string;` |
| 347 | `  execution_status: string;` |
| 348 | `  execution_summary?: string \| null;` |
| 349 | `  problem_understanding: string;` |
| 350 | `  approach_selection: string;` |
| 351 | `  logical_reasoning: string;` |
| 352 | `  algorithm_selection: string;` |
| 353 | `  edge_cases: string;` |
| 354 | `  optimization: string;` |
| 355 | `  time_complexity: string;` |
| 356 | `  space_complexity: string;` |
| 357 | `  complexity_confidence: 'high' \| 'medium' \| 'low' \| 'unknown';` |
| 358 | `  code_quality: string;` |
| 359 | `  score: ReportScore;` |
| 360 | `  analysis_status: 'complete' \| 'limited' \| 'unavailable';` |
| 361 | `}` |
| 362 | `` |
| 363 | `export interface ProblemSolvingAnalysis {` |
| 364 | `  status: 'evaluated' \| 'not_evaluated';` |
| 365 | `  summary: string;` |
| 366 | `  submissions: CodeSubmissionAnalysis[];` |
| 367 | `  missing_data_note?: string \| null;` |
| 368 | `}` |
| 369 | `` |
| 370 | `export interface IdealAnswerComparison {` |
| 371 | `  question_number: number;` |
| 372 | `  selection_reason: string;` |
| 373 | `  original_answer: string;` |
| 374 | `  improved_answer: string;` |
| 375 | `  excellent_answer: string;` |
| 376 | `  why_excellent_is_better: string[];` |
| 377 | `}` |
| 378 | `` |
| 379 | `export interface PriorityItem {` |
| 380 | `  rank: number;` |
| 381 | `  weakness: string;` |
| 382 | `  evidence_question_numbers: number[];` |
| 383 | `  competency_keys: CompetencyKey[];` |
| 384 | `  why_priority: string;` |
| 385 | `  action: string;` |
| 386 | `}` |
| 387 | `` |
| 388 | `export interface ConceptToStudy {` |
| 389 | `  concept: string;` |
| 390 | `  why_it_matters: string;` |
| 391 | `  evidence_question_numbers: number[];` |
| 392 | `}` |
| 393 | `` |
| 394 | `export interface PracticalExercise {` |
| 395 | `  title: string;` |
| 396 | `  instructions: string;` |
| 397 | `  success_criteria: string;` |
| 398 | `  evidence_question_numbers: number[];` |
| 399 | `}` |
| 400 | `` |
| 401 | `export interface LearningDay {` |
| 402 | `  day: number;` |
| 403 | `  focus: string;` |
| 404 | `  activities: string[];` |
| 405 | `  outcome: string;` |
| 406 | `}` |
| 407 | `` |
| 408 | `export interface NextMockInterview {` |
| 409 | `  focus: string;` |
| 410 | `  format: string;` |
| 411 | `  duration_minutes: number;` |
| 412 | `  topics: string[];` |
| 413 | `  success_criteria: string[];` |
| 414 | `}` |
| 415 | `` |
| 416 | `export interface LearningRoadmap {` |
| 417 | `  summary: string;` |
| 418 | `  top_priorities: PriorityItem[];` |
| 419 | `  concepts_to_study: ConceptToStudy[];` |
| 420 | `  practical_exercises: PracticalExercise[];` |
| 421 | `  daily_plan: LearningDay[];` |
| 422 | `  revision_questions: string[];` |
| 423 | `  next_mock_interview: NextMockInterview;` |
| 424 | `}` |
| 425 | `` |
| 426 | `export interface InterviewerVerdict {` |
| 427 | `  candidate_profile: string;` |
| 428 | `  technical_readiness: string;` |
| 429 | `  communication_readiness: string;` |
| 430 | `  strongest_qualities: string[];` |
| 431 | `  biggest_limitations: string[];` |
| 432 | `  recommended_next_steps: string[];` |
| 433 | `  limitations_note: string;` |
| 434 | `}` |
| 435 | `` |
| 436 | `export interface ReportGenerationMetadata {` |
| 437 | `  model: string;` |
| 438 | `  generated_at: string;` |
| 439 | `  duration_seconds: number;` |
| 440 | `  llm_calls: number;` |
| 441 | `  warnings: string[];` |
| 442 | `  evidence_coverage: string;` |
| 443 | `}` |
| 444 | `` |
| 445 | `export interface InterviewIntelligenceReport {` |
| 446 | `  schema_version: string;` |
| 447 | `  generated_at: string;` |
| 448 | `  candidate: CandidateMetadata;` |
| 449 | `  interview: ReportInterviewMetadata;` |
| 450 | `  data_availability: ReportDataAvailability;` |
| 451 | `  executive_summary: ExecutiveSummary;` |
| 452 | `  competency_evaluations: CompetencyEvaluation[];` |
| 453 | `  question_analyses: AnswerAnalysis[];` |
| 454 | `  mistake_intelligence: MistakeIntelligence;` |
| 455 | `  communication_analysis: CommunicationAnalysis;` |
| 456 | `  problem_solving_analysis: ProblemSolvingAnalysis;` |
| 457 | `  ideal_answer_comparisons: IdealAnswerComparison[];` |
| 458 | `  learning_roadmap: LearningRoadmap;` |
| 459 | `  interviewer_verdict: InterviewerVerdict;` |
| 460 | `  generation: ReportGenerationMetadata;` |
| 461 | `}` |
| 462 | `` |
| 463 | `export interface InterviewReportEnvelope {` |
| 464 | `  status:` |
| 465 | `    \| 'not_generated'` |
| 466 | `    \| 'generating'` |
| 467 | `    \| 'ready'` |
| 468 | `    \| 'failed'` |
| 469 | `    \| 'insufficient_data';` |
| 470 | `  report?: InterviewIntelligenceReport \| null;` |
| 471 | `  generated_at?: string \| null;` |
| 472 | `  error?: string \| null;` |
| 473 | `  message?: string \| null;` |
| 474 | `  details?: Record&lt;string, unknown&gt; \| null;` |
| 475 | `}` |
| 476 | `` |
| 477 | `export interface SandboxCodeUpdateResponse {` |
| 478 | `  status: string;` |
| 479 | `  has_guidance: boolean;` |
| 480 | `}` |
| 481 | `` |
| 482 | `export const interviewsApi = {` |
| 483 | `  list: async (): Promise&lt;Interview[]&gt; =&gt; {` |
| 484 | `    return apiClient.get&lt;Interview[]&gt;('/api/v1/interviews');` |
| 485 | `  },` |
| 486 | `` |
| 487 | `  get: async (id: number): Promise&lt;Interview&gt; =&gt; {` |
| 488 | `    return apiClient.get&lt;Interview&gt;(`/api/v1/interviews/${id}`);` |
| 489 | `  },` |
| 490 | `` |
| 491 | `  create: async (data: CreateInterviewInput): Promise&lt;Interview&gt; =&gt; {` |
| 492 | `    return apiClient.post&lt;Interview&gt;('/api/v1/interviews', data);` |
| 493 | `  },` |
| 494 | `` |
| 495 | `  start: async (interviewId: number): Promise&lt;Interview&gt; =&gt; {` |
| 496 | `    return apiClient.post&lt;Interview&gt;('/api/v1/interviews/start', {` |
| 497 | `      interview_id: interviewId,` |
| 498 | `    });` |
| 499 | `  },` |
| 500 | `` |
| 501 | `  respond: async (interviewId: number, message: string): Promise&lt;Interview&gt; =&gt; {` |
| 502 | `    return apiClient.post&lt;Interview&gt;('/api/v1/interviews/respond', {` |
| 503 | `      interview_id: interviewId,` |
| 504 | `      message,` |
| 505 | `    });` |
| 506 | `  },` |
| 507 | `` |
| 508 | `  complete: async (interviewId: number): Promise&lt;Interview&gt; =&gt; {` |
| 509 | `    return apiClient.post&lt;Interview&gt;('/api/v1/interviews/complete', {` |
| 510 | `      interview_id: interviewId,` |
| 511 | `    });` |
| 512 | `  },` |
| 513 | `` |
| 514 | `  submitCode: async (` |
| 515 | `    interviewId: number,` |
| 516 | `    code: string,` |
| 517 | `    language = 'python'` |
| 518 | `  ): Promise&lt;Interview&gt; =&gt; {` |
| 519 | `    return apiClient.post&lt;Interview&gt;('/api/v1/interviews/submit-code', {` |
| 520 | `      interview_id: interviewId,` |
| 521 | `      code,` |
| 522 | `      language,` |
| 523 | `    });` |
| 524 | `  },` |
| 525 | `` |
| 526 | `  updateSandboxCode: async (` |
| 527 | `    interviewId: number,` |
| 528 | `    code: string` |
| 529 | `  ): Promise&lt;SandboxCodeUpdateResponse&gt; =&gt; {` |
| 530 | `    return apiClient.put&lt;SandboxCodeUpdateResponse&gt;(` |
| 531 | `      `/api/v1/interviews/${interviewId}/sandbox/code?code=${encodeURIComponent(code)}`` |
| 532 | `    );` |
| 533 | `  },` |
| 534 | `` |
| 535 | `  getFeedback: async (interviewId: number): Promise&lt;InterviewFeedback&gt; =&gt; {` |
| 536 | `    return apiClient.get&lt;InterviewFeedback&gt;(` |
| 537 | `      `/api/v1/interviews/${interviewId}/feedback`` |
| 538 | `    );` |
| 539 | `  },` |
| 540 | `` |
| 541 | `  getReport: async (interviewId: number): Promise&lt;InterviewReportEnvelope&gt; =&gt; {` |
| 542 | `    return apiClient.get&lt;InterviewReportEnvelope&gt;(` |
| 543 | `      `/api/v1/interviews/${interviewId}/report`` |
| 544 | `    );` |
| 545 | `  },` |
| 546 | `` |
| 547 | `  generateReport: async (` |
| 548 | `    interviewId: number,` |
| 549 | `    force = false` |
| 550 | `  ): Promise&lt;InterviewReportEnvelope&gt; =&gt; {` |
| 551 | `    const query = force ? '?force=true' : '';` |
| 552 | `    return apiClient.post&lt;InterviewReportEnvelope&gt;(` |
| 553 | `      `/api/v1/interviews/${interviewId}/report/generate${query}`` |
| 554 | `    );` |
| 555 | `  },` |
| 556 | `` |
| 557 | `  getInterviewSkills: async (` |
| 558 | `    interviewId: number` |
| 559 | `  ): Promise&lt;InterviewSkillBreakdown&gt; =&gt; {` |
| 560 | `    return apiClient.get&lt;InterviewSkillBreakdown&gt;(` |
| 561 | `      `/api/v1/interviews/${interviewId}/skills`` |
| 562 | `    );` |
| 563 | `  },` |
| 564 | `` |
| 565 | `  getInterviewInsights: async (` |
| 566 | `    interviewId: number` |
| 567 | `  ): Promise&lt;InterviewInsights&gt; =&gt; {` |
| 568 | `    return apiClient.get&lt;InterviewInsights&gt;(` |
| 569 | `      `/api/v1/interviews/${interviewId}/insights`` |
| 570 | `    );` |
| 571 | `  },` |
| 572 | `` |
| 573 | `  getSkillProgression: async (): Promise&lt;SkillProgression&gt; =&gt; {` |
| 574 | `    return apiClient.get&lt;SkillProgression&gt;(` |
| 575 | `      '/api/v1/interviews/analytics/skills/progression'` |
| 576 | `    );` |
| 577 | `  },` |
| 578 | `` |
| 579 | `  getSkillAverages: async (): Promise&lt;SkillAverages&gt; =&gt; {` |
| 580 | `    return apiClient.get&lt;SkillAverages&gt;(` |
| 581 | `      '/api/v1/interviews/analytics/skills/averages'` |
| 582 | `    );` |
| 583 | `  },` |
| 584 | `` |
| 585 | `  compareSkillInterviews: async (` |
| 586 | `    interviewIds: number[]` |
| 587 | `  ): Promise&lt;SkillComparisonResponse&gt; =&gt; {` |
| 588 | `    const ids = interviewIds.join(',');` |
| 589 | `    return apiClient.get&lt;SkillComparisonResponse&gt;(` |
| 590 | `      `/api/v1/interviews/analytics/skills/compare?interview_ids=${encodeURIComponent(ids)}`` |
| 591 | `    );` |
| 592 | `  },` |
| 593 | `` |
| 594 | `  delete: async (interviewId: number): Promise&lt;void&gt; =&gt; {` |
| 595 | `    return apiClient.delete&lt;void&gt;(`/api/v1/interviews/${interviewId}`);` |
| 596 | `  },` |
| 597 | `};` |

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
