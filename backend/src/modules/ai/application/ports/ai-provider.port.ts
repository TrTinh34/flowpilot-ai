export interface AiDraftTask {
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  estimatedHours: number;
  dueDate: string | null;
}

export interface AiPlanDraft {
  tasks: AiDraftTask[];
}

export interface AiProvider {
  generatePlan(input: { brief: string }): Promise<AiPlanDraft>;
}

export class AiProviderError extends Error {
  constructor(readonly code: 'AI_TIMEOUT' | 'AI_INVALID_OUTPUT' | 'AI_PROVIDER_FAILED') {
    super(code);
    this.name = 'AiProviderError';
  }
}
