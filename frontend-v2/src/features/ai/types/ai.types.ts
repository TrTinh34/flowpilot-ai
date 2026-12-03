import type { TaskPriority } from '@/features/task/types/task.types';

export type AiDraftTask = {
  title: string;
  description: string;
  priority: TaskPriority;
  estimatedHours: number;
  dueDate: string | null;
};

export type AiDraft = { tasks: AiDraftTask[] };

export type AiPlan = {
  planId: string;
  status: 'GENERATING' | 'READY' | 'FAILED' | 'CONFIRMED';
  draft: AiDraft | null;
  errorCode: string | null;
  resultIds: string[] | null;
};
