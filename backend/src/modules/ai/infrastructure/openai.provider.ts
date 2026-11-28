import { APIConnectionTimeoutError, type OpenAI } from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import {
  AiProviderError,
  type AiPlanDraft,
  type AiProvider,
} from '../application/ports/ai-provider.port.js';
import { projectPlanInstructions } from '../application/project-plan.prompt.js';
import { aiPlanOutputSchema, parseAiPlanOutput } from '../application/ai-plan-output.validator.js';

export class OpenAiProvider implements AiProvider {
  constructor(
    private readonly client: Pick<OpenAI, 'responses'>,
    private readonly model: string,
  ) {}

  async generatePlan({ brief }: { brief: string }): Promise<AiPlanDraft> {
    let response;
    try {
      response = await this.client.responses.create({
        model: this.model,
        instructions: projectPlanInstructions,
        input: brief,
        text: { format: zodTextFormat(aiPlanOutputSchema, 'project_plan') },
        max_output_tokens: 8_000,
        store: false,
      });
    } catch (error) {
      throw new AiProviderError(
        error instanceof APIConnectionTimeoutError ? 'AI_TIMEOUT' : 'AI_PROVIDER_FAILED',
      );
    }

    if (response.status !== 'completed' || !response.output_text) {
      throw new AiProviderError('AI_INVALID_OUTPUT');
    }
    return parseAiPlanOutput(response.output_text);
  }
}
