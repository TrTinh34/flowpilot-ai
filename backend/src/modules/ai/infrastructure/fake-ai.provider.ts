import type { AiPlanDraft, AiProvider } from '../application/ports/ai-provider.port.js';

export class FakeAiProvider implements AiProvider {
  async generatePlan(): Promise<AiPlanDraft> {
    return {
      tasks: [
        {
          title: 'Review project scope',
          description: 'Confirm requirements and agree on the first milestone.',
          priority: 'MEDIUM',
          estimatedHours: 2,
          dueDate: null,
        },
      ],
    };
  }
}
