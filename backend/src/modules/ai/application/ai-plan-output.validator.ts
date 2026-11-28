import { z } from 'zod';
import { AiProviderError, type AiPlanDraft } from './ports/ai-provider.port.js';

export const aiPlanOutputSchema = z.strictObject({
  tasks: z
    .array(
      z.strictObject({
        title: z.string(),
        description: z.string(),
        priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
        estimatedHours: z.number().min(0),
        dueDate: z.iso.date().nullable(),
      }),
    )
    .min(1)
    .max(30),
});

export function parseAiPlanOutput(json: string): AiPlanDraft {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    throw new AiProviderError('AI_INVALID_OUTPUT');
  }
  const draft = validateAiPlanDraft(value);
  if (!draft) throw new AiProviderError('AI_INVALID_OUTPUT');
  return draft;
}

export function validateAiPlanDraft(value: unknown): AiPlanDraft | null {
  const result = aiPlanOutputSchema.safeParse(value);
  if (
    !result.success ||
    result.data.tasks.some(({ title, estimatedHours }) => !title.trim() || estimatedHours >= 1e35)
  ) {
    return null;
  }
  return {
    tasks: result.data.tasks.map((task) => ({
      ...task,
      title: task.title.trim(),
      description: task.description.trim(),
    })),
  };
}
