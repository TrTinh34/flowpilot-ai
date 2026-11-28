import { Writable } from 'node:stream';
import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createLogger } from '../../src/config/logger.js';
import { errorMiddleware } from '../../src/middlewares/error.middleware.js';
import { apiRateLimiter } from '../../src/middlewares/rate-limit.middleware.js';
import { requestIdMiddleware } from '../../src/middlewares/request-id.middleware.js';

describe('Observability & HTTP Hardening (REL-01)', () => {
  it('redacts authorization headers, cookies, tokens, passwords, and API keys from Pino logs', () => {
    const lines: string[] = [];
    const destination = new Writable({
      write(chunk, _encoding, callback) {
        lines.push(chunk.toString());
        callback();
      },
    });
    const testLogger = createLogger({ level: 'info', destination, pretty: false });

    testLogger.info(
      {
        req: {
          headers: {
            authorization: 'Bearer secret-jwt',
            cookie: 'refreshToken=secret-cookie',
          },
        },
        res: {
          headers: {
            'set-cookie': 'refreshToken=new-cookie; HttpOnly',
          },
        },
        password: 'plain-password',
        apiKey: 'AIza-secret-key',
        nested: {
          refreshToken: 'nested-refresh',
          AI_API_KEY: 'sk-nested-key',
          DATABASE_URL: 'postgresql://postgres:secret@localhost:5434/db',
        },
      },
      'security check',
    );

    expect(lines).toHaveLength(1);
    const parsed = JSON.parse(lines[0]) as Record<string, unknown>;
    const raw = lines[0];
    expect(raw).not.toContain('secret-jwt');
    expect(raw).not.toContain('secret-cookie');
    expect(raw).not.toContain('new-cookie');
    expect(raw).not.toContain('plain-password');
    expect(raw).not.toContain('AIza-secret-key');
    expect(raw).not.toContain('nested-refresh');
    expect(raw).not.toContain('sk-nested-key');
    expect(raw).not.toContain('postgresql://postgres:secret');
    expect(parsed.password).toBe('[REDACTED]');
    expect(parsed.apiKey).toBe('[REDACTED]');
  });

  it('returns 503 degraded status with x-request-id on GET /health when database is down', async () => {
    vi.resetModules();
    vi.doMock('../../src/config/prisma.js', async (importOriginal) => {
      const actual = await importOriginal<typeof import('../../src/config/prisma.js')>();
      return {
        ...actual,
        checkDatabaseConnection: vi.fn().mockResolvedValue(false),
      };
    });

    try {
      const { createApp } = await import('../../src/app.js');
      const degradedApp = createApp();
      const res = await request(degradedApp).get('/health');

      expect(res.status).toBe(503);
      expect(res.headers['x-request-id']).toBeTruthy();
      expect(res.headers['x-powered-by']).toBeUndefined();
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
      expect(res.body).toEqual({
        status: 'degraded',
        services: {
          api: 'up',
          database: 'down',
        },
      });
    } finally {
      vi.doUnmock('../../src/config/prisma.js');
      vi.resetModules();
    }
  });

  it('includes RateLimit draft-8 headers and returns structured 429 RATE_LIMITED when exceeded', async () => {
    const limitedApp = express();
    limitedApp.use(requestIdMiddleware);
    limitedApp.use(apiRateLimiter);
    limitedApp.get('/probe', (_req, res) => res.json({ ok: true }));
    limitedApp.use(errorMiddleware);

    const first = await request(limitedApp).get('/probe');
    expect(first.status).toBe(200);
    expect(first.headers['ratelimit']).toBeTruthy();
    expect(first.headers['ratelimit-policy']).toBeTruthy();

    // Exhaust remaining 119 requests from the same bucket
    for (let i = 0; i < 119; i += 1) {
      await request(limitedApp).get('/probe');
    }

    const blocked = await request(limitedApp).get('/probe');
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({
      code: 'RATE_LIMITED',
      message: 'Too many requests, please try again later.',
      requestId: blocked.headers['x-request-id'],
    });
  });
});
