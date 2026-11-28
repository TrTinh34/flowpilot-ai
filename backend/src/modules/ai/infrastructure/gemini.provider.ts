import {
  AiProviderError,
  type AiPlanDraft,
  type AiProvider,
} from '../application/ports/ai-provider.port.js';
import { parseAiPlanOutput } from '../application/ai-plan-output.validator.js';
import { projectPlanInstructions } from '../application/project-plan.prompt.js';

const DEFAULT_GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

const geminiPlanResponseSchema = {
  type: 'OBJECT',
  properties: {
    tasks: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' },
          description: { type: 'STRING' },
          priority: {
            type: 'STRING',
            enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
          },
          estimatedHours: { type: 'NUMBER' },
          dueDate: { type: 'STRING', nullable: true },
        },
        required: ['title', 'description', 'priority', 'estimatedHours', 'dueDate'],
      },
    },
  },
  required: ['tasks'],
} as const;

type GeminiPart = {
  text?: string;
  thought?: boolean;
};

type GeminiGenerateContentResponse = {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
    finishReason?: string;
  }>;
};

export class GeminiProvider implements AiProvider {
  private readonly apiKey: string;
  private readonly model: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof globalThis.fetch;
  private readonly baseUrl: string;

  constructor(options: {
    apiKey: string;
    model: string;
    timeoutMs: number;
    fetch?: typeof globalThis.fetch;
    baseUrl?: string;
  }) {
    this.apiKey = options.apiKey;
    this.model = options.model;
    this.timeoutMs = options.timeoutMs;
    this.fetchImpl = options.fetch ?? globalThis.fetch;
    this.baseUrl = (options.baseUrl ?? DEFAULT_GEMINI_BASE_URL).replace(/\/+$/, '');
  }

  async generatePlan({ brief }: { brief: string }): Promise<AiPlanDraft> {
    const modelId = encodeURIComponent(this.model.replace(/^models\//, ''));
    const url = `${this.baseUrl}/models/${modelId}:generateContent`;

    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': this.apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: projectPlanInstructions }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: brief }],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: geminiPlanResponseSchema,
            maxOutputTokens: 8_000,
          },
        }),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch (error) {
      if (isTimeoutError(error)) {
        throw new AiProviderError('AI_TIMEOUT');
      }
      throw new AiProviderError('AI_PROVIDER_FAILED');
    }

    if (!response.ok) {
      throw new AiProviderError('AI_PROVIDER_FAILED');
    }

    let payload: GeminiGenerateContentResponse;
    try {
      payload = (await response.json()) as GeminiGenerateContentResponse;
    } catch {
      throw new AiProviderError('AI_INVALID_OUTPUT');
    }

    const candidate = payload.candidates?.[0];
    const outputText = candidate?.content?.parts
      ?.filter((part) => !part.thought && typeof part.text === 'string')
      .map((part) => part.text)
      .join('');

    if (!candidate || candidate.finishReason !== 'STOP' || !outputText) {
      throw new AiProviderError('AI_INVALID_OUTPUT');
    }

    return parseAiPlanOutput(outputText);
  }
}

function isTimeoutError(error: unknown): boolean {
  return error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
}
