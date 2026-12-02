import axios from 'axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useAuthStore } from '@/app/store/auth.store';
import { ErrorState } from '@/components/common/ErrorState';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { LoadingState } from '@/components/common/LoadingState';
import { ProjectWorkspaceHeader } from '@/features/project/components/ProjectWorkspaceHeader';
import { CreateProjectTask } from '@/features/task/components/CreateProjectTask';
import { loadBoardTasks, moveBoardTask } from '@/features/board/api/board.api';
import { boardColumns } from '@/features/board/types/board.types';
import { KanbanBoard } from '@/features/board/components/KanbanBoard';
import { getProjectMembers } from '@/features/project/api/project.api';
import { projectOverviewKey } from '@/features/dashboard/api/dashboard.api';
import type { Task, TaskStatus } from '@/features/task/types/task.types';
import { extractApiErrorMessage } from '@/services/api-client';

function applyOptimisticBoardMove(
  tasks: Task[],
  input: { taskId: string; status: TaskStatus; position: number },
): Task[] {
  const moving = tasks.find((task) => task.id === input.taskId);
  if (!moving) return tasks;

  const remaining = tasks.filter((task) => task.id !== input.taskId);
  return boardColumns.flatMap(({ status }) => {
    const column = remaining.filter((task) => task.status === status);
    if (status === input.status) {
      const insertAt = Math.max(0, Math.min(input.position, column.length));
      column.splice(insertAt, 0, {
        ...moving,
        status: input.status,
        position: insertAt,
        version: moving.version + 1,
      });
    }
    return column.map((task, index) =>
      task.position === index ? task : { ...task, position: index },
    );
  });
}

export function ProjectBoardPage() {
  const { projectId = '' } = useParams();
  return <ProjectBoard key={projectId} projectId={projectId} />;
}

function ProjectBoard({ projectId }: { projectId: string }) {
  const revision = useAuthStore((state) => state.sessionRevision);
  const actorId = useAuthStore((state) => state.user?.id);
  const client = useQueryClient();
  const boardKey = ['project-board', revision, projectId];
  const board = useQuery({ queryKey: boardKey, queryFn: () => loadBoardTasks(projectId) });
  const access = useQuery({
    queryKey: ['project-members', revision, projectId],
    queryFn: () => getProjectMembers(projectId),
  });
  const move = useMutation({
    mutationFn: (input: Parameters<typeof moveBoardTask>[0]) => moveBoardTask(input),
    onMutate: async (input) => {
      await client.cancelQueries({ queryKey: boardKey });
      const previous = client.getQueryData<Task[]>(boardKey);
      if (previous) {
        client.setQueryData<Task[]>(boardKey, applyOptimisticBoardMove(previous, input));
      }
      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous) {
        client.setQueryData<Task[]>(boardKey, context.previous);
      }
    },
    onSettled: async (_data, error) => {
      if (error && (!axios.isAxiosError(error) || error.response?.status !== 409)) return;
      await Promise.all([
        client.invalidateQueries({ queryKey: projectOverviewKey(revision, projectId) }),
        client.invalidateQueries({ queryKey: boardKey }),
        client.invalidateQueries({ queryKey: ['project-tasks', revision, projectId] }),
        client.invalidateQueries({ queryKey: ['task', revision] }),
        client.invalidateQueries({ queryKey: ['my-tasks', revision] }),
      ]);
    },
  });
  const conflict =
    axios.isAxiosError<{ code: string }>(move.error) &&
    move.error.response?.data?.code === 'TASK_VERSION_CONFLICT';

  return (
    <div className="workspace-page">
      <ProjectWorkspaceHeader
        project={access.data?.project}
        section="board"
        actions={
          access.isSuccess &&
          access.data.canManage &&
          access.data.project.status === 'ACTIVE' && (
            <CreateProjectTask projectId={projectId} members={access.data.data} />
          )
        }
      />
      {(board.isPending || access.isPending) && (
        <div className="min-w-0 overflow-x-auto">
          <LoadingState label="Loading board" variant="board" />
        </div>
      )}
      {(board.isError || access.isError) && (
        <ErrorState
          title="Could not load the board"
          message={extractApiErrorMessage(board.error ?? access.error)}
          onRetry={() => {
            if (board.isError) void board.refetch();
            if (access.isError) void access.refetch();
          }}
        />
      )}
      {access.data?.project.status === 'ARCHIVED' && (
        <p className="rounded-[var(--radius)] border border-border bg-muted px-3 py-2 text-xs text-muted-foreground">
          This project is archived and read-only.
        </p>
      )}
      <FormErrorBanner
        message={
          move.isError
            ? conflict
              ? 'The board changed. Review the latest order before moving again.'
              : extractApiErrorMessage(move.error)
            : undefined
        }
      />
      {board.isSuccess && access.isSuccess && (
        <KanbanBoard
          tasks={board.data}
          assignees={
            new Map(access.data.data.map(({ userId, user }) => [userId, user.displayName]))
          }
          pending={move.isPending}
          canMove={(task) =>
            access.data.project.status === 'ACTIVE' &&
            (access.data.canManage || (Boolean(actorId) && task.assigneeId === actorId))
          }
          onMove={(task, status, position) =>
            move.mutate({ taskId: task.id, status, position, version: task.version })
          }
        />
      )}
    </div>
  );
}
