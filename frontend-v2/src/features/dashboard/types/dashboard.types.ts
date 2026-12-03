import type { TaskPriority, TaskStatus } from '@/features/task/types/task.types';

export type DashboardMetrics = {
  totalTasks: number;
  completionRate: number;
  overdue: number;
  dueSoon: number;
  byStatus: Record<TaskStatus, number>;
  byPriority: Record<TaskPriority, number>;
};

export type AuditEvent = {
  id: string;
  actorName: string;
  action: string;
  targetType: string;
  targetId: string;
  createdAt: string;
};

export type AuditPage = { data: AuditEvent[]; page: number; size: number; hasNext: boolean };
