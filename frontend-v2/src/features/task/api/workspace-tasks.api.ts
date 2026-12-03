import { listProjects } from '@/features/project/api/project.api';
import { listMyTasks } from '@/features/task/api/task.api';
import type { Task } from '@/features/task/types/task.types';
import { queryClient } from '@/lib/query-client';
import { queryKeys } from '@/lib/query-keys';

/**
 * Fetches all tasks assigned to the current user that belong to projects inside
 * the specified workspace. Reuses cached page-0 projects when sessionRevision is
 * provided and fetches projects + first page of /me/tasks in parallel.
 */
export async function listWorkspaceMyTasks(
  workspaceId: string,
  revision?: number,
): Promise<Task[]> {
  if (!workspaceId) return [];

  const fetchFirstProjectsPage = () =>
    revision !== undefined
      ? queryClient.ensureQueryData({
          queryKey: queryKeys.projects(revision, workspaceId),
          queryFn: () => listProjects(workspaceId, 0),
          staleTime: 30_000,
        })
      : listProjects(workspaceId, 0);

  const [firstProjects, firstTasks] = await Promise.all([
    fetchFirstProjectsPage(),
    listMyTasks(0, 100),
  ]);

  const workspaceProjectIds = new Set<string>();
  for (const p of firstProjects.data) workspaceProjectIds.add(p.id);

  if (firstProjects.data.length >= firstProjects.size && firstProjects.data.length > 0) {
    for (let page = 1; ; page++) {
      const res = await listProjects(workspaceId, page);
      for (const p of res.data) workspaceProjectIds.add(p.id);
      if (res.data.length < res.size || res.data.length === 0) break;
    }
  }

  if (workspaceProjectIds.size === 0) return [];

  const scopedTasks: Task[] = [];
  for (const t of firstTasks.data) {
    if (workspaceProjectIds.has(t.projectId)) {
      scopedTasks.push(t);
    }
  }

  if (firstTasks.data.length >= firstTasks.size && firstTasks.data.length > 0) {
    for (let page = 1; ; page++) {
      const res = await listMyTasks(page, 100);
      for (const t of res.data) {
        if (workspaceProjectIds.has(t.projectId)) {
          scopedTasks.push(t);
        }
      }
      if (res.data.length < res.size || res.data.length === 0) break;
    }
  }

  return scopedTasks;
}
