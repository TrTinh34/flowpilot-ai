import pino, { type DestinationStream, type LoggerOptions } from 'pino';
import { env } from './env.js';

const isDev = env.NODE_ENV === 'development';
const isTest = env.NODE_ENV === 'test';

export const loggerRedactPaths = [
  'req.headers.authorization',
  'req.headers.cookie',
  'res.headers["set-cookie"]',
  'password',
  'passwordHash',
  'token',
  'refreshToken',
  'accessToken',
  'apiKey',
  'secret',
  'AI_API_KEY',
  'DATABASE_URL',
  '*.password',
  '*.passwordHash',
  '*.token',
  '*.refreshToken',
  '*.accessToken',
  '*.apiKey',
  '*.secret',
  '*.AI_API_KEY',
  '*.DATABASE_URL',
];

export function createLogger(options?: {
  level?: string;
  destination?: DestinationStream;
  pretty?: boolean;
}) {
  const pinoOptions: LoggerOptions = {
    level: options?.level ?? (isTest ? 'silent' : env.LOG_LEVEL),
    redact: {
      paths: loggerRedactPaths,
      censor: '[REDACTED]',
    },
    ...((options?.pretty ?? isDev)
      ? {
          transport: {
            target: 'pino-pretty',
            options: {
              colorize: true,
              translateTime: 'SYS:standard',
              ignore: 'pid,hostname',
            },
          },
        }
      : {}),
  };

  return options?.destination ? pino(pinoOptions, options.destination) : pino(pinoOptions);
}

export const logger = createLogger();
