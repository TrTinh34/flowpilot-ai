import OpenAI from 'openai';
import type { AiProvider } from '../application/ports/ai-provider.port.js';
import { FakeAiProvider } from './fake-ai.provider.js';
import { OpenAiProvider } from './openai.provider.js';

export function createAiProvider(config: NodeJS.ProcessEnv = process.env): AiProvider {
  if (config.AI_PROVIDER === 'fake') return new FakeAiProvider();
  if (config.AI_PROVIDER !== 'openai') throw new Error('AI_PROVIDER must be openai or fake.');

  const apiKey = config.AI_API_KEY?.trim();
  const model = config.AI_MODEL?.trim();
  if (!apiKey || !model) throw new Error('OpenAI requires AI_API_KEY and AI_MODEL.');
  return new OpenAiProvider(
    new OpenAI({ apiKey, timeout: getAiProviderTimeoutMs(config), maxRetries: 0 }),
    model,
  );
}

export function getAiProviderTimeoutMs(config: NodeJS.ProcessEnv): number {
  const timeout = Number(config.AI_TIMEOUT_MS?.trim() || 30_000);
  if (!Number.isSafeInteger(timeout) || timeout <= 0 || timeout > 2_147_483_647) {
    throw new Error('AI_TIMEOUT_MS must be a positive timeout in milliseconds.');
  }
  return timeout;
}
