import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadDotenv } from 'dotenv';
import { defineConfig } from 'prisma/config';

const backendDir = dirname(fileURLToPath(import.meta.url));
const repoRootDir = resolve(backendDir, '..');

if (process.env['NODE_ENV'] !== 'test') {
  for (const envFile of [resolve(repoRootDir, '.env.local'), resolve(backendDir, '.env')]) {
    if (existsSync(envFile)) {
      loadDotenv({ path: envFile, override: false, quiet: true });
    }
  }
}

const databaseUrl =
  process.env['NODE_ENV'] === 'test'
    ? (process.env['DATABASE_URL'] ?? '')
    : process.env['DATABASE_URL_UNPOOLED'] || process.env['DATABASE_URL'] || '';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: databaseUrl,
  },
});
