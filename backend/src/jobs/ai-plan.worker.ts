import type { Logger } from 'pino';
import type { ProcessAiPlan } from '../modules/ai/index.js';
import type { BackgroundWorker } from './outbox.worker.js';

export function createAiPlanWorker(
  processor: ProcessAiPlan,
  logger: Pick<Logger, 'error'>,
  intervalMs = 2000,
): BackgroundWorker {
  let timer: NodeJS.Timeout | undefined;
  let inFlight: Promise<void> | undefined;

  function poll() {
    if (inFlight) return;
    inFlight = processor
      .execute()
      .catch((error: unknown) => {
        logger.error(
          { errorName: error instanceof Error ? error.name : 'UnknownError' },
          'AI plan worker iteration failed',
        );
      })
      .finally(() => {
        inFlight = undefined;
      });
  }

  return {
    start() {
      if (timer) return;
      timer = setInterval(poll, intervalMs);
      timer.unref();
      poll();
    },
    async stop() {
      clearInterval(timer);
      timer = undefined;
      await inFlight;
    },
  };
}
