import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/app/store/auth.store';
import { getAiPlan } from '@/features/ai/api/ai.api';
import { queryKeys } from '@/lib/query-keys';

export function useAiPlanPolling(revision: number, workspaceId: string, planId: string | null) {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  return useQuery({
    queryKey: queryKeys.aiPlan(revision, workspaceId, planId),
    queryFn: ({ signal }) => getAiPlan(planId!, signal),
    enabled: Boolean(isAuthenticated && workspaceId && planId),
    refetchInterval: (query) => {
      if (query.state.status === 'error') return false;
      const status = query.state.data?.status;
      if (!status || status === 'GENERATING') return 1500;
      return false;
    },
    retry: false,
  });
}
