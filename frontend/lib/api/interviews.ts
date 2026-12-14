/**
 * Interview API endpoints and shared types.
 */

import { apiClient } from './client';

export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system' | string;
  content: string;
  timestamp?: string;
  metadata?: Record<string, any>;
}

export interface SkillDetail {
  score: number | null;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export interface InterviewFeedback {
  overall_score?: number;
  communication_score?: number;
  technical_score?: number;
  problem_solving_score?: number;
  code_quality_score?: number;
  skill_breakdown?: {
    communication?: SkillDetail;
    technical?: SkillDetail;
    problem_solving?: SkillDetail;
    code_quality?: SkillDetail;
  };
  topics_covered?: string[];
  [key: string]: any;
}

export interface InterviewSandbox {
  is_active?: boolean;
  initial_code?: string;
  exercise_description?: string;
  hints_provided?: string[];
  language?: string;
  last_activity_ts?: number;
  [key: string]: any;
}

export type QuestionStyle = 'mixed' | 'technical' | 'behavioral';
export const INTERVIEW_DURATION_OPTIONS = [10, 20, 45] as const;
export type InterviewDuration = (typeof INTERVIEW_DURATION_OPTIONS)[number];

export interface Interview {
  id: number;
  user_id: number;
  resume_id: number | null;
  title: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled' | string;
  conversation_history?: ConversationMessage[] | null;
  resume_context?: Record<string, any> | null;
  job_description?: string | null;
  question_style?: QuestionStyle;
  duration_minutes?: number;
  feedback?: InterviewFeedback | null;
  report_status?:
    | 'not_generated'
    | 'generating'
    | 'ready'
    | 'failed'
    | 'insufficient_data';
  report_generated_at?: string | null;
  turn_count: number;
  current_message?: string | null;
  sandbox?: InterviewSandbox | null;
  started_at?: string | null;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateInterviewInput {
  title: string;
  resume_id?: number;
  job_description?: string;
  question_style?: QuestionStyle;
  duration_minutes?: InterviewDuration;
}

export interface InterviewSkillBreakdown {
  interview_id: number;
  interview_title: string;
  completed_at: string | null;
  skill_breakdown: {
    communication: SkillDetail;
    technical: SkillDetail;
    problem_solving: SkillDetail;
    code_quality: SkillDetail;
  };
}

export interface SkillProgressionPoint {
  interview_id: number;
  interview_title: string;
  date: string;
  score: number;
}

export interface SkillProgression {
  communication: SkillProgressionPoint[];
  technical: SkillProgressionPoint[];
  problem_solving: SkillProgressionPoint[];
  code_quality: SkillProgressionPoint[];
}

export interface SkillAverages {
  communication: number;
  technical: number;
  problem_solving: number;
  code_quality: number;
}

export interface SkillComparisonResponse {
  comparison: {
    communication: Record<number, number>;
    technical: Record<number, number>;
    problem_solving: Record<number, number>;
    code_quality: Record<number, number>;
  };
  interviews: Array<{
    id: number;
    title: string;
    completed_at: string | null;
  }>;
}

export interface InterviewInsights {
  interview_id: number;
  title: string;
  status: string;
  turn_count: number;
  duration_minutes: number | null;
  topics_covered: string[];
  code_submissions: number;
  average_code_quality: number;
  conversation_quality: {
    overall_score?: number | null;
    communication_score?: number | null;
    technical_score?: number | null;
    problem_solving_score?: number | null;
    code_quality_score?: number | null;
  };
}

/* ------------------------------------------------------------------ */
/* Interview Intelligence Report                                      */
/* ------------------------------------------------------------------ */

export type ScoreBand =
  | 'Exceptional'
  | 'Strong'
  | 'Competent'
  | 'Developing'
  | 'Needs focused practice'
  | 'Insufficient evidence';

export type EvidenceSource =
  | 'candidate_answer'
  | 'interviewer_question'
  | 'code'
  | 'resume'
  | 'job_description';

export type CorrectnessStatus =
  | 'correct'
  | 'partially_correct'
  | 'incorrect'
  | 'open_ended'
  | 'no_answer'
  | 'not_evaluated';

export type CompetencyKey =
  | 'technical_knowledge'
  | 'communication'
  | 'problem_solving'
  | 'code_quality'
  | 'answer_structure'
  | 'practical_understanding';

export type QuestionType =
  | 'technical'
  | 'behavioral'
  | 'situational'
  | 'coding'
  | 'experience'
  | 'other';

export type MetricStatus =
  | 'evaluated'
  | 'insufficient_evidence'
  | 'not_available';

export interface EvidenceCitation {
  quote: string;
  source: EvidenceSource;
  question_number: number | null;
  note?: string | null;
}

export interface ReportScore {
  value: number | null;
  classification: ScoreBand;
  justification: string;
  evidence: EvidenceCitation[];
}

export interface MetricResult {
  status: MetricStatus;
  assessment: string;
  details?: string | null;
  evidence: EvidenceCitation[];
}

export interface AudioMetrics {
  available: boolean;
  status: 'not_available' | 'evaluated';
  reason: string;
  speaking_speed: MetricResult;
  long_pauses: MetricResult;
}

export interface CandidateMetadata {
  name: string;
  target_role?: string | null;
  resume_available: boolean;
}

export interface ReportInterviewMetadata {
  interview_id: number;
  title: string;
  question_style: string;
  started_at?: string | null;
  completed_at?: string | null;
  duration_minutes?: number | null;
  question_count: number;
  answered_question_count: number;
  code_submission_count: number;
  job_description_available: boolean;
  resume_available: boolean;
  topics_covered: string[];
}

export interface ReportDataAvailability {
  transcript_available: boolean;
  audio_available: boolean;
  code_available: boolean;
  resume_available: boolean;
  job_description_available: boolean;
  reference_answers_available: boolean;
  question_metadata_available: boolean;
  notes: string[];
}

export interface ExecutiveSummary {
  overall_score: number | null;
  score_classification: ScoreBand;
  score_interpretation: string;
  performance_narrative: string;
  strengths: string[];
  critical_weaknesses: string[];
  interviewer_impression: string;
  most_important_improvement: string;
}

export interface CompetencyEvaluation {
  key: CompetencyKey;
  label: string;
  score: ReportScore;
  summary: string;
  what_went_well: string[];
  what_was_missing: string[];
  why_it_matters: string;
  improvement_advice: string[];
  evidence: EvidenceCitation[];
}

export interface AnswerAnalysis {
  question_number: number;
  question: string;
  question_type: QuestionType;
  candidate_answer: string;
  answer_status: CorrectnessStatus;
  correctness_explanation: string;
  what_was_correct: string[];
  what_was_incorrect: string[];
  what_was_missing: string[];
  interviewer_expectation: string;
  ideal_answer: string;
  improved_answer: string;
  follow_up_questions: string[];
  learning_recommendations: string[];
  score: ReportScore;
  analysis_status: 'complete' | 'limited' | 'unavailable';
}

export interface MistakeItem {
  category:
    | 'conceptual_error'
    | 'technical_inaccuracy'
    | 'incomplete_explanation'
    | 'logical_error'
    | 'missing_practical_example'
    | 'poor_answer_structure'
    | 'irrelevant_explanation'
    | 'repeated_mistake'
    | 'other';
  title: string;
  severity: 'critical' | 'major' | 'moderate' | 'minor';
  question_numbers: number[];
  evidence: EvidenceCitation[];
  explanation: string;
  root_cause: string;
  correction: string;
  prevention: string;
  recurrence: 'single_occurrence' | 'repeated' | 'insufficient_evidence';
}

export interface MistakeIntelligence {
  summary: string;
  mistakes: MistakeItem[];
  positive_note?: string | null;
}

export interface CommunicationAnalysis {
  summary: string;
  clarity: MetricResult;
  explanation_structure: MetricResult;
  repetition: MetricResult;
  filler_words: MetricResult;
  relevance: MetricResult;
  conciseness: MetricResult;
  audio: AudioMetrics;
}

export interface CodeSubmissionAnalysis {
  submission_index: number;
  question_number?: number | null;
  language: string;
  code: string;
  execution_status: string;
  execution_summary?: string | null;
  problem_understanding: string;
  approach_selection: string;
  logical_reasoning: string;
  algorithm_selection: string;
  edge_cases: string;
  optimization: string;
  time_complexity: string;
  space_complexity: string;
  complexity_confidence: 'high' | 'medium' | 'low' | 'unknown';
  code_quality: string;
  score: ReportScore;
  analysis_status: 'complete' | 'limited' | 'unavailable';
}

export interface ProblemSolvingAnalysis {
  status: 'evaluated' | 'not_evaluated';
  summary: string;
  submissions: CodeSubmissionAnalysis[];
  missing_data_note?: string | null;
}

export interface IdealAnswerComparison {
  question_number: number;
  selection_reason: string;
  original_answer: string;
  improved_answer: string;
  excellent_answer: string;
  why_excellent_is_better: string[];
}

export interface PriorityItem {
  rank: number;
  weakness: string;
  evidence_question_numbers: number[];
  competency_keys: CompetencyKey[];
  why_priority: string;
  action: string;
}

export interface ConceptToStudy {
  concept: string;
  why_it_matters: string;
  evidence_question_numbers: number[];
}

export interface PracticalExercise {
  title: string;
  instructions: string;
  success_criteria: string;
  evidence_question_numbers: number[];
}

export interface LearningDay {
  day: number;
  focus: string;
  activities: string[];
  outcome: string;
}

export interface NextMockInterview {
  focus: string;
  format: string;
  duration_minutes: number;
  topics: string[];
  success_criteria: string[];
}

export interface LearningRoadmap {
  summary: string;
  top_priorities: PriorityItem[];
  concepts_to_study: ConceptToStudy[];
  practical_exercises: PracticalExercise[];
  daily_plan: LearningDay[];
  revision_questions: string[];
  next_mock_interview: NextMockInterview;
}

export interface InterviewerVerdict {
  candidate_profile: string;
  technical_readiness: string;
  communication_readiness: string;
  strongest_qualities: string[];
  biggest_limitations: string[];
  recommended_next_steps: string[];
  limitations_note: string;
}

export interface ReportGenerationMetadata {
  model: string;
  generated_at: string;
  duration_seconds: number;
  llm_calls: number;
  warnings: string[];
  evidence_coverage: string;
}

export interface InterviewIntelligenceReport {
  schema_version: string;
  generated_at: string;
  candidate: CandidateMetadata;
  interview: ReportInterviewMetadata;
  data_availability: ReportDataAvailability;
  executive_summary: ExecutiveSummary;
  competency_evaluations: CompetencyEvaluation[];
  question_analyses: AnswerAnalysis[];
  mistake_intelligence: MistakeIntelligence;
  communication_analysis: CommunicationAnalysis;
  problem_solving_analysis: ProblemSolvingAnalysis;
  ideal_answer_comparisons: IdealAnswerComparison[];
  learning_roadmap: LearningRoadmap;
  interviewer_verdict: InterviewerVerdict;
  generation: ReportGenerationMetadata;
}

export interface InterviewReportEnvelope {
  status:
    | 'not_generated'
    | 'generating'
    | 'ready'
    | 'failed'
    | 'insufficient_data';
  report?: InterviewIntelligenceReport | null;
  generated_at?: string | null;
  error?: string | null;
  message?: string | null;
  details?: Record<string, unknown> | null;
}

export interface SandboxCodeUpdateResponse {
  status: string;
  has_guidance: boolean;
}

export const interviewsApi = {
  list: async (): Promise<Interview[]> => {
    return apiClient.get<Interview[]>('/api/v1/interviews');
  },

  get: async (id: number): Promise<Interview> => {
    return apiClient.get<Interview>(`/api/v1/interviews/${id}`);
  },

  create: async (data: CreateInterviewInput): Promise<Interview> => {
    return apiClient.post<Interview>('/api/v1/interviews', data);
  },

  start: async (interviewId: number): Promise<Interview> => {
    return apiClient.post<Interview>('/api/v1/interviews/start', {
      interview_id: interviewId,
    });
  },

  respond: async (interviewId: number, message: string): Promise<Interview> => {
    return apiClient.post<Interview>('/api/v1/interviews/respond', {
      interview_id: interviewId,
      message,
    });
  },

  complete: async (interviewId: number): Promise<Interview> => {
    return apiClient.post<Interview>('/api/v1/interviews/complete', {
      interview_id: interviewId,
    });
  },

  submitCode: async (
    interviewId: number,
    code: string,
    language = 'python'
  ): Promise<Interview> => {
    return apiClient.post<Interview>('/api/v1/interviews/submit-code', {
      interview_id: interviewId,
      code,
      language,
    });
  },

  updateSandboxCode: async (
    interviewId: number,
    code: string
  ): Promise<SandboxCodeUpdateResponse> => {
    return apiClient.put<SandboxCodeUpdateResponse>(
      `/api/v1/interviews/${interviewId}/sandbox/code?code=${encodeURIComponent(code)}`
    );
  },

  getFeedback: async (interviewId: number): Promise<InterviewFeedback> => {
    return apiClient.get<InterviewFeedback>(
      `/api/v1/interviews/${interviewId}/feedback`
    );
  },

  getReport: async (interviewId: number): Promise<InterviewReportEnvelope> => {
    return apiClient.get<InterviewReportEnvelope>(
      `/api/v1/interviews/${interviewId}/report`
    );
  },

  generateReport: async (
    interviewId: number,
    force = false
  ): Promise<InterviewReportEnvelope> => {
    const query = force ? '?force=true' : '';
    return apiClient.post<InterviewReportEnvelope>(
      `/api/v1/interviews/${interviewId}/report/generate${query}`
    );
  },

  getInterviewSkills: async (
    interviewId: number
  ): Promise<InterviewSkillBreakdown> => {
    return apiClient.get<InterviewSkillBreakdown>(
      `/api/v1/interviews/${interviewId}/skills`
    );
  },

  getInterviewInsights: async (
    interviewId: number
  ): Promise<InterviewInsights> => {
    return apiClient.get<InterviewInsights>(
      `/api/v1/interviews/${interviewId}/insights`
    );
  },

  getSkillProgression: async (): Promise<SkillProgression> => {
    return apiClient.get<SkillProgression>(
      '/api/v1/interviews/analytics/skills/progression'
    );
  },

  getSkillAverages: async (): Promise<SkillAverages> => {
    return apiClient.get<SkillAverages>(
      '/api/v1/interviews/analytics/skills/averages'
    );
  },

  compareSkillInterviews: async (
    interviewIds: number[]
  ): Promise<SkillComparisonResponse> => {
    const ids = interviewIds.join(',');
    return apiClient.get<SkillComparisonResponse>(
      `/api/v1/interviews/analytics/skills/compare?interview_ids=${encodeURIComponent(ids)}`
    );
  },

  delete: async (interviewId: number): Promise<void> => {
    return apiClient.delete<void>(`/api/v1/interviews/${interviewId}`);
  },
};
