import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { confirmAiPlan, generateAiPlan } from '@/features/ai/api/ai.api';
import { useAiPlanPolling } from '@/features/ai/hooks/useAiPlanPolling';
import type { AiDraft } from '@/features/ai/types/ai.types';
import { queryKeys } from '@/lib/query-keys';
import { extractApiErrorMessage } from '@/services/api-client';

const FAILURE_MESSAGES: Record<string, string> = {
  AI_TIMEOUT: 'Plan generation timed out. Your brief is preserved so you can try again.',
  AI_INVALID_OUTPUT: 'The AI provider returned an invalid draft. Please refine your brief and retry.',
  AI_PROVIDER_FAILED: 'The AI provider could not generate a draft right now.',
  AI_PROJECT_UNAVAILABLE: 'The selected project is no longer available for AI planning.',
};

export function useAiPlannerOrchestration(
  revision: number,
  workspaceId: string,
  projectId: string,
) {
  const queryClient = useQueryClient();
  const [savedBrief, setSavedBrief] = useState('');

  const generateMutation = useMutation({
    mutationFn: (brief: string) => generateAiPlan(projectId, brief),
    retry: false,
  });

  const planId = generateMutation.data?.planId ?? null;
  const planQuery = useAiPlanPolling(revision, workspaceId, planId);

  const confirmMutation = useMutation({
    retry: false,
    mutationFn: ({ id, draft }: { id: string; draft: AiDraft }) => confirmAiPlan(id, draft),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.boardTasks(revision, projectId) }),
        queryClient.invalidateQueries({ queryKey: ['project', revision, projectId, 'tasks'] }),
        queryClient.invalidateQueries({ queryKey: queryKeys.projectMetrics(revision, projectId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.projectAudit(revision, projectId) }),
        queryClient.invalidateQueries({ queryKey: ['workspace', revision, workspaceId] }),
      ]);
    },
  });

  const confirmedTaskIds = confirmMutation.data?.taskIds ?? planQuery.data?.resultIds ?? null;
  const isGenerating =
    generateMutation.isPending ||
    (Boolean(planId) &&
      !planQuery.isError &&
      (planQuery.isPending || planQuery.data?.status === 'GENERATING'));

  const startGeneration = (brief: string) => {
    if (!projectId || isGenerating) return;
    setSavedBrief(brief);
    confirmMutation.reset();
    generateMutation.mutate(brief);
  };

  const resetToBrief = () => {
    generateMutation.reset();
    confirmMutation.reset();
  };

  const generationError = generateMutation.isError
    ? extractApiErrorMessage(generateMutation.error)
    : planQuery.isError
      ? extractApiErrorMessage(planQuery.error)
      : planQuery.data?.status === 'FAILED'
        ? FAILURE_MESSAGES[planQuery.data.errorCode ?? ''] ??
          'Plan generation failed. Please try again.'
        : null;

  return {
    savedBrief,
    setSavedBrief,
    planId,
    plan: planQuery.data ?? null,
    isGenerating,
    generationError,
    confirmedTaskIds,
    confirmError: confirmMutation.isError
      ? extractApiErrorMessage(confirmMutation.error)
      : null,
    isConfirming: confirmMutation.isPending,
    startGeneration,
    confirmDraft: (draft: AiDraft) => {
      if (!planId || confirmMutation.isPending) return;
      confirmMutation.mutate({ id: planId, draft });
    },
    resetToBrief,
  };
}
