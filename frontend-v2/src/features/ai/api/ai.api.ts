import { apiClient } from '@/services/api-client';
import type { AiDraft, AiPlan } from '../types/ai.types';

export async function generateAiPlan(projectId: string, brief: string) {
  const { data } = await apiClient.post<Pick<AiPlan, 'planId'>>(`/projects/${projectId}/ai/plans`, {
    brief,
  });
  return data;
}

export async function getAiPlan(planId: string, signal: AbortSignal) {
  const { data } = await apiClient.get<AiPlan>(`/ai/plans/${planId}`, { signal });
  return data;
}

export async function confirmAiPlan(planId: string, draft: AiDraft) {
  const { data } = await apiClient.post<{ taskIds: string[] }>(
    `/ai/plans/${planId}/confirm`,
    draft,
  );
  return data;
}
