import { z } from 'zod';
import { taskPriorities } from '@/features/task/types/task.types';

const isoDateOptional = z
  .string()
  .trim()
  .refine(
    (v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v),
    'Due date must be in YYYY-MM-DD format',
  );

export const taskFormSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required').max(200, 'Task title is too long'),
  description: z.string().trim(),
  priority: z.enum(taskPriorities),
  assigneeId: z.string().optional(),
  dueDate: isoDateOptional,
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

export const subtaskSchema = z.object({
  title: z.string().trim().min(1, 'Subtask title is required').max(200, 'Subtask title is too long'),
});

export type SubtaskFormValues = z.infer<typeof subtaskSchema>;
