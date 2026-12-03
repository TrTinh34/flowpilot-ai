import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { PrismaClient } from '../generated/prisma/client.js';
import { env } from './env.js';

const pool = new Pool({
  connectionString: env.DATABASE_URL,
  connectionTimeoutMillis: env.NODE_ENV === 'test' ? 3000 : 10_000,
});

const adapter = new PrismaPg(pool);

export const prisma = new PrismaClient({ adapter });

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

let disconnectPromise: Promise<void> | null = null;

export async function disconnectDatabase(): Promise<void> {
  if (!disconnectPromise) {
    disconnectPromise = (async () => {
      await prisma.$disconnect();
      if (!pool.ending && !pool.ended) {
        await pool.end();
      }
    })();
  }
  return disconnectPromise;
}
