import { z } from 'zod';
import { taskPriorities } from '@/features/task/types/task.types';

export const aiBriefSchema = z.object({
  brief: z
    .string()
    .max(8000, 'Use at most 8000 characters.')
    .trim()
    .min(1, 'Enter a project brief.'),
});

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
        dueDate: z.iso.date({ error: 'Enter a valid due date.' }).nullable(),
      }),
    )
    .min(1, 'Keep at least one task.')
    .max(30),
});
