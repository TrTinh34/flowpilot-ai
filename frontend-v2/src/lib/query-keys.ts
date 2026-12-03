export const queryKeys = {
  workspaces: (revision: number) => ['workspaces', revision] as const,
  workspaceMembers: (revision: number, workspaceId: string) =>
    ['workspace', revision, workspaceId, 'members'] as const,
  projects: (revision: number, workspaceId: string) =>
    ['workspace', revision, workspaceId, 'projects'] as const,
  myTasks: (revision: number, workspaceId: string) =>
    ['workspace', revision, workspaceId, 'my-tasks'] as const,
  projectMembers: (revision: number, projectId: string) =>
    ['project', revision, projectId, 'members'] as const,
  projectMetrics: (revision: number, projectId: string) =>
    ['project', revision, projectId, 'metrics'] as const,
  projectAudit: (revision: number, projectId: string) =>
    ['project', revision, projectId, 'audit'] as const,
  projectTasks: (revision: number, projectId: string, page: number) =>
    ['project', revision, projectId, 'tasks', page] as const,
  boardTasks: (revision: number, projectId: string) =>
    ['project', revision, projectId, 'board'] as const,
  taskDetail: (revision: number, taskId: string) =>
    ['task', revision, taskId, 'detail'] as const,
  taskComments: (revision: number, taskId: string) =>
    ['task', revision, taskId, 'comments'] as const,
  taskAttachments: (revision: number, taskId: string) =>
    ['task', revision, taskId, 'attachments'] as const,
  aiPlan: (revision: number, workspaceId: string, planId: string | null) =>
    ['ai', revision, workspaceId, 'plan', planId] as const,
  notificationsRoot: (revision: number) => ['notifications', revision] as const,
  notifications: (revision: number, page: number, unreadOnly: boolean) =>
    ['notifications', revision, page, unreadOnly] as const,
};
