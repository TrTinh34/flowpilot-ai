import { z } from 'zod';
import { taskPriorities } from '@/features/task/types/task.types';

export const aiBriefSchema = z.object({
  brief: z
    .string()
    .max(20000, 'Use at most 20000 characters.')
    .trim()
    .min(1, 'Enter a project brief.'),
});

export type AiBriefFormValues = z.infer<typeof aiBriefSchema>;

export const aiDraftSchema = z.object({
  tasks: z
    .array(
      z.object({
        title: z.string().trim().min(1, 'Enter a task title.'),
        description: z.string().trim(),
        priority: z.enum(taskPriorities),
        estimatedHours: z
          .number({ error: 'Enter estimated hours.' })
          .min(0, 'Hours must be zero or more.')
          .lt(1e35, 'Estimated hours are too large.'),
        dueDate: z
          .string()
          .trim()
          .refine(
            (v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v),
            'Enter a valid due date (YYYY-MM-DD).',
          )
          .nullable(),
      }),
    )
    .min(1, 'Keep at least one task.')
    .max(30, 'Maximum 30 tasks per plan.'),
});

export type AiDraftFormValues = z.infer<typeof aiDraftSchema>;
