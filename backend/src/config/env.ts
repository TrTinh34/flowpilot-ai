import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

const configDir = dirname(fileURLToPath(import.meta.url));
const backendDir = resolve(configDir, '..', '..');
const repoRootDir = resolve(backendDir, '..');

if (process.env['NODE_ENV'] !== 'test') {
  for (const envFile of [resolve(repoRootDir, '.env.local'), resolve(backendDir, '.env')]) {
    if (existsSync(envFile)) {
      loadDotenv({ path: envFile, override: false, quiet: true });
    }
  }
}

const postgresUrlSchema = z
  .string()
  .min(1, 'DATABASE_URL is required')
  .refine(
    (val) => val.startsWith('postgres://') || val.startsWith('postgresql://'),
    'DATABASE_URL must be a valid PostgreSQL connection URL',
  );

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    DATABASE_URL: postgresUrlSchema,
    DATABASE_URL_UNPOOLED: postgresUrlSchema.optional(),
    FRONTEND_URL: z.string().default('http://localhost:5173'),
    S3_BUCKET: z.string().optional(),
    S3_ENDPOINT: z.union([z.httpUrl(), z.literal('')]).optional(),
    S3_REGION: z.string().min(1).default('us-east-1'),
    S3_ACCESS_KEY: z.string().optional(),
    S3_SECRET_KEY: z.string().optional(),
    CORS_ORIGIN: z.string().optional(),
    JWT_ACCESS_SECRET: z
      .string()
      .length(64)
      .regex(/^[\da-f]{64}$/i, 'Expected a 32-byte hex signing key'),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),
    AI_CONFIRM_TX_TIMEOUT_MS: z.coerce.number().int().min(5000).max(60_000).default(15_000),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
    SMTP_SECURE: z
      .enum(['true', 'false'])
      .optional()
      .default('false')
      .transform((v) => v === 'true'),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
    EMAIL_FROM: z.string().optional(),
  })
  .refine(({ S3_ACCESS_KEY, S3_SECRET_KEY }) => Boolean(S3_ACCESS_KEY) === Boolean(S3_SECRET_KEY), {
    message: 'Set both S3_ACCESS_KEY and S3_SECRET_KEY, or use the AWS credential chain.',
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid environment configuration: ${details}`);
}

export const env = parsed.data;
