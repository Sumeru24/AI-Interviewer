'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  interviewsApi,
  InterviewReportEnvelope,
} from '@/lib/api/interviews';

const REPORT_POLL_INTERVAL_MS = 3000;

export function useInterviewReport(interviewId: number, enabled = true) {
  const queryClient = useQueryClient();
  const queryKey = ['interview-report', interviewId] as const;

  const reportQuery = useQuery<InterviewReportEnvelope>({
    queryKey,
    queryFn: () => interviewsApi.getReport(interviewId),
    enabled: enabled && Number.isFinite(interviewId),
    staleTime: 5_000,
    refetchOnWindowFocus: false,
    refetchInterval: (query) =>
      query.state.data?.status === 'generating'
        ? REPORT_POLL_INTERVAL_MS
        : false,
  });

  const generateMutation = useMutation<InterviewReportEnvelope, Error, boolean>({
    mutationFn: (force: boolean) =>
      interviewsApi.generateReport(interviewId, force),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKey, data);
    },
  });

  return {
    ...reportQuery,
    generate: generateMutation.mutate,
    generateAsync: generateMutation.mutateAsync,
    isStartingGeneration: generateMutation.isPending,
    generateError: generateMutation.error,
  };
}
