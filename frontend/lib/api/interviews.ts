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
  score: number;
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
  language?: string;
  last_activity_ts?: number;
  [key: string]: any;
}

export interface Interview {
  id: number;
  user_id: number;
  resume_id: number | null;
  title: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled' | string;
  conversation_history?: ConversationMessage[] | null;
  resume_context?: Record<string, any> | null;
  job_description?: string | null;
  feedback?: InterviewFeedback | null;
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
