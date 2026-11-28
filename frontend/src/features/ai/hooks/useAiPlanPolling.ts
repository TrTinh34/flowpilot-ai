import { useQuery } from '@tanstack/react-query';
import { getAiPlan } from '../api/ai.api';

export function useAiPlanPolling(revision: number, planId: string | null) {
  return useQuery({
    queryKey: ['ai-plan', revision, planId],
    queryFn: ({ signal }) => getAiPlan(planId!, signal),
    enabled: Boolean(planId),
    retry: false,
    refetchInterval: (query) =>
      query.state.status === 'success' && query.state.data?.status === 'GENERATING' ? 1000 : false,
  });
}
