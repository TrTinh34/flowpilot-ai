import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(dirname, '../backend');

function resolveTestDatabaseUrl(): string {
  if (process.env.TEST_DATABASE_URL?.trim()) {
    return process.env.TEST_DATABASE_URL.trim();
  }
  const envTestPath = path.join(backendDir, '.env.test');
  if (existsSync(envTestPath)) {
    for (const line of readFileSync(envTestPath, 'utf8').split(/\r?\n/)) {
      const match = /^TEST_DATABASE_URL=(.+)$/.exec(line.trim());
      if (match?.[1]) {
        return match[1].trim();
      }
    }
  }
  throw new Error('TEST_DATABASE_URL is required to run Playwright E2E tests.');
}

const testDatabaseUrl = resolveTestDatabaseUrl();
const jwtSecret = process.env.JWT_ACCESS_SECRET?.trim() || randomBytes(32).toString('hex');
const localChrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const useLocalChrome = process.platform === 'win32' && existsSync(localChrome);

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 90_000,
  expect: {
    timeout: 15_000,
  },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4181',
    headless: true,
    actionTimeout: 15_000,
    navigationTimeout: 20_000,
    launchOptions: useLocalChrome
      ? {
          executablePath: localChrome,
          args: ['--no-sandbox', '--disable-gpu'],
        }
      : undefined,
  },
  webServer: [
    {
      command: 'node dist/server.js',
      cwd: backendDir,
      url: 'http://localhost:4321/health',
      reuseExistingServer: false,
      timeout: 30_000,
      env: {
        NODE_ENV: 'test',
        DISABLE_RATE_LIMIT: 'true',
        PORT: '4321',
        DATABASE_URL: testDatabaseUrl,
        FRONTEND_URL: 'http://localhost:4181',
        CORS_ORIGIN: 'http://localhost:4181',
        AI_PROVIDER: 'fake',
        JWT_ACCESS_SECRET: jwtSecret,
        LOG_LEVEL: 'silent',
      },
    },
    {
      command: 'node node_modules/vite/bin/vite.js --port 4181 --strictPort',
      cwd: dirname,
      url: 'http://localhost:4181',
      reuseExistingServer: false,
      timeout: 30_000,
      env: {
        NODE_ENV: 'development',
        VITE_API_BASE_URL: 'http://localhost:4321/api/v1',
        VITE_SOCKET_URL: 'http://localhost:4321',
        VITE_USE_MOCK_API: 'false',
      },
    },
  ],
});
