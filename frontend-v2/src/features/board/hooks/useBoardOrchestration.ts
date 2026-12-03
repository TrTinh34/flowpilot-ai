import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/app/store/auth.store';
import { loadBoardTasks, moveBoardTask } from '@/features/board/api/board.api';
import { applyOptimisticTaskMove } from '@/features/board/domain/board.rules';
import { getProjectMembers } from '@/features/project/api/project.api';
import type { Task, TaskStatus } from '@/features/task/types/task.types';
import { queryKeys } from '@/lib/query-keys';
import { extractApiErrorMessage } from '@/services/api-client';

export function useBoardOrchestration(projectId: string) {
  const revision = useAuthStore((s) => s.sessionRevision);
  const queryClient = useQueryClient();
  const [syncError, setSyncError] = useState<string | null>(null);
  const [pendingTaskIds, setPendingTaskIds] = useState<Set<string>>(new Set());

  const boardKey = queryKeys.boardTasks(revision, projectId);

  const tasksQuery = useQuery({
    queryKey: boardKey,
    queryFn: () => loadBoardTasks(projectId),
    enabled: Boolean(projectId),
  });

  const membersQuery = useQuery({
    queryKey: queryKeys.projectMembers(revision, projectId),
    queryFn: () => getProjectMembers(projectId),
    enabled: Boolean(projectId),
  });

  const moveMutation = useMutation({
    mutationFn: (input: { taskId: string; status: TaskStatus; position: number; version: number }) =>
      moveBoardTask(input),
    onMutate: async (variables) => {
      setSyncError(null);
      setPendingTaskIds((prev) => new Set(prev).add(variables.taskId));
      await queryClient.cancelQueries({ queryKey: boardKey });
      const previous = queryClient.getQueryData<Task[]>(boardKey);
      if (previous) {
        queryClient.setQueryData<Task[]>(
          boardKey,
          applyOptimisticTaskMove(previous, variables.taskId, variables.status, variables.position),
        );
      }
      return { previous };
    },
    onError: (err, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(boardKey, context.previous);
      }
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 409) {
        setSyncError('Task was updated by someone else (version conflict). Retry sync to refresh.');
      } else {
        setSyncError(extractApiErrorMessage(err));
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: boardKey });
      queryClient.invalidateQueries({ queryKey: ['project', revision, projectId, 'tasks'] });
      queryClient.invalidateQueries({ queryKey: ['workspace', revision] });
      queryClient.invalidateQueries({ queryKey: queryKeys.projectMetrics(revision, projectId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.projectAudit(revision, projectId) });
    },
    onSettled: (_data, _err, variables) => {
      setPendingTaskIds((prev) => {
        const next = new Set(prev);
        next.delete(variables.taskId);
        return next;
      });
    },
  });

  const moveTask = (task: Task, targetStatus: TaskStatus, targetPosition = 0) => {
    if (pendingTaskIds.has(task.id)) return;
    if (task.status === targetStatus && task.position === targetPosition) return;
    moveMutation.mutate({
      taskId: task.id,
      status: targetStatus,
      position: targetPosition,
      version: task.version,
    });
  };

  const retrySync = () => {
    setSyncError(null);
    tasksQuery.refetch();
  };

  return {
    tasksQuery,
    membersQuery,
    moveTask,
    syncError,
    retrySync,
    pendingTaskIds,
  };
}
