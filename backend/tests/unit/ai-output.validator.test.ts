import OpenAI from 'openai';
import { expect, it, vi } from 'vitest';
import { createAiProvider } from '../../src/modules/ai/infrastructure/ai-provider.factory.js';
import { GeminiProvider } from '../../src/modules/ai/infrastructure/gemini.provider.js';
import { OpenAiProvider } from '../../src/modules/ai/infrastructure/openai.provider.js';
import { parseAiPlanOutput } from '../../src/modules/ai/application/ai-plan-output.validator.js';

const task = {
  title: 'Plan a release',
  description: 'Agree on the release scope',
  priority: 'HIGH',
  estimatedHours: 1.5,
  dueDate: null,
};

function provider(fetch: typeof globalThis.fetch, timeout = 1000) {
  return new OpenAiProvider(
    new OpenAI({
      apiKey: 'test-only',
      baseURL: 'https://provider.example.test/v1',
      fetch,
      timeout,
      maxRetries: 0,
    }),
    'test-model',
  );
}

function response(text: string, status = 'completed') {
  return Response.json({
    object: 'response',
    status,
    output: [{ type: 'message', content: [{ type: 'output_text', text }] }],
  });
}

it('enforces the task count, normalizes text and accepts calendar dates and nullable dates', () => {
  const tasks = Array.from({ length: 30 }, () => ({
    ...task,
    title: ' Plan a release ',
    dueDate: '2028-02-29',
  }));
  expect(parseAiPlanOutput(JSON.stringify({ tasks })).tasks).toHaveLength(30);
  expect(parseAiPlanOutput(JSON.stringify({ tasks: [task] })).tasks).toEqual([task]);
  expect(parseAiPlanOutput(JSON.stringify({ tasks })).tasks[0].title).toBe(task.title);
});

it.each([
  'invalid JSON',
  '{"tasks":[]}',
  JSON.stringify({ tasks: Array.from({ length: 31 }, () => task) }),
  JSON.stringify({ tasks: [{ ...task, title: '  ' }] }),
  JSON.stringify({ tasks: [{ ...task, dueDate: '2026-02-29' }] }),
  JSON.stringify({ tasks: [{ ...task, priority: 'CRITICAL' }] }),
  JSON.stringify({ tasks: [{ ...task, estimatedHours: -1 }] }),
  JSON.stringify({ tasks: [{ ...task, projectId: 'unexpected' }] }),
])('rejects output outside the plan contract', (input) => {
  expect(() => parseAiPlanOutput(input)).toThrow('AI_INVALID_OUTPUT');
});

it('supports an explicit deterministic fake and validates OpenAI and Gemini settings', async () => {
  const fake = createAiProvider({ AI_PROVIDER: 'fake' });
  expect(await fake.generatePlan({ brief: 'A' })).toEqual(await fake.generatePlan({ brief: 'B' }));
  expect(() => createAiProvider({})).toThrow('AI_PROVIDER');
  expect(() => createAiProvider({ AI_PROVIDER: 'openai' })).toThrow('AI_API_KEY and AI_MODEL');
  expect(() => createAiProvider({ AI_PROVIDER: 'gemini' })).toThrow(
    'Gemini requires AI_API_KEY and AI_MODEL.',
  );
  expect(() =>
    createAiProvider({
      AI_PROVIDER: 'openai',
      AI_API_KEY: 'test-only',
      AI_MODEL: 'test-model',
      AI_TIMEOUT_MS: '-1',
    }),
  ).toThrow('AI_TIMEOUT_MS');
  expect(
    createAiProvider({
      AI_PROVIDER: 'gemini',
      AI_API_KEY: 'test-only',
      AI_MODEL: 'gemini-2.5-flash',
    }),
  ).toBeInstanceOf(GeminiProvider);
});

it('uses the Responses API with a strict schema and locally validates the result', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () =>
    response(JSON.stringify({ tasks: [task] })),
  );
  await expect(provider(fetch).generatePlan({ brief: 'Ship release' })).resolves.toEqual({
    tasks: [task],
  });
  const [url, init] = fetch.mock.calls[0];
  expect(String(url)).toBe('https://provider.example.test/v1/responses');
  expect(JSON.parse(String(init?.body))).toMatchObject({
    input: 'Ship release',
    model: 'test-model',
    store: false,
    text: { format: { type: 'json_schema', name: 'project_plan', strict: true } },
  });
});

it('rejects refusal, incomplete or invalid output and reports provider failures', async () => {
  const brief = { brief: 'Ship release' };
  const refusal = Response.json({
    object: 'response',
    status: 'completed',
    output: [{ type: 'message', content: [{ type: 'refusal', refusal: 'Declined' }] }],
  });
  await expect(provider(async () => refusal).generatePlan(brief)).rejects.toMatchObject({
    code: 'AI_INVALID_OUTPUT',
  });
  await expect(
    provider(async () => response('{"tasks":[]}', 'incomplete')).generatePlan(brief),
  ).rejects.toMatchObject({ code: 'AI_INVALID_OUTPUT' });
  await expect(
    provider(async () => response('{"tasks":[]}')).generatePlan(brief),
  ).rejects.toMatchObject({ code: 'AI_INVALID_OUTPUT' });
  await expect(
    provider(async () =>
      Response.json({ error: { message: 'service unavailable' } }, { status: 503 }),
    ).generatePlan(brief),
  ).rejects.toMatchObject({ code: 'AI_PROVIDER_FAILED' });
});

it('maps an SDK request timeout and avoids retrying it in the adapter', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(
    (_url, init) =>
      new Promise((_, reject) => {
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
      }),
  );
  await expect(provider(fetch, 20).generatePlan({ brief: 'Ship release' })).rejects.toMatchObject({
    code: 'AI_TIMEOUT',
  });
  expect(fetch).toHaveBeenCalledOnce();
});

function geminiProvider(fetch: typeof globalThis.fetch, timeoutMs = 1000) {
  return new GeminiProvider({
    apiKey: 'test-only',
    model: 'models/gemini-2.5-flash',
    timeoutMs,
    fetch,
    baseUrl: 'https://gemini.example.test/v1beta',
  });
}

function geminiResponse(parts: Array<{ text?: string; thought?: boolean }>, finishReason = 'STOP') {
  return Response.json({
    candidates: [{ content: { parts }, finishReason }],
  });
}

it('calls Gemini generateContent with structured schema and ignores thought parts', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () =>
    geminiResponse([
      { thought: true, text: 'Internal reasoning' },
      { text: JSON.stringify({ tasks: [task] }) },
    ]),
  );
  await expect(geminiProvider(fetch).generatePlan({ brief: 'Ship release' })).resolves.toEqual({
    tasks: [task],
  });

  const [url, init] = fetch.mock.calls[0];
  expect(String(url)).toBe(
    'https://gemini.example.test/v1beta/models/gemini-2.5-flash:generateContent',
  );
  expect(init?.headers).toMatchObject({
    'Content-Type': 'application/json',
    'x-goog-api-key': 'test-only',
  });
  expect(JSON.parse(String(init?.body))).toMatchObject({
    contents: [{ role: 'user', parts: [{ text: 'Ship release' }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: { type: 'OBJECT', required: ['tasks'] },
    },
  });
});

it('rejects incomplete or invalid Gemini output and maps provider/timeout failures', async () => {
  const brief = { brief: 'Ship release' };
  await expect(
    geminiProvider(async () =>
      geminiResponse([{ text: '{"tasks":[]}' }], 'MAX_TOKENS'),
    ).generatePlan(brief),
  ).rejects.toMatchObject({ code: 'AI_INVALID_OUTPUT' });
  await expect(
    geminiProvider(async () => geminiResponse([{ text: '{"tasks":[]}' }])).generatePlan(brief),
  ).rejects.toMatchObject({ code: 'AI_INVALID_OUTPUT' });
  await expect(
    geminiProvider(async () =>
      Response.json({ error: { message: 'unavailable' } }, { status: 503 }),
    ).generatePlan(brief),
  ).rejects.toMatchObject({ code: 'AI_PROVIDER_FAILED' });

  const timeoutFetch = vi.fn<typeof globalThis.fetch>(
    (_url, init) =>
      new Promise((_, reject) => {
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
      }),
  );
  await expect(geminiProvider(timeoutFetch, 20).generatePlan(brief)).rejects.toMatchObject({
    code: 'AI_TIMEOUT',
  });
  expect(timeoutFetch).toHaveBeenCalledOnce();
});
