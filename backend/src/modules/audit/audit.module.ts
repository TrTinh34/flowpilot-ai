import type { RequestHandler } from 'express';
import { ListProjectAudit } from './application/list-project-audit.js';
import { createAuditRouter } from './presentation/audit.routes.js';
import type { Prisma, PrismaClient } from '../../generated/prisma/client.js';
import type { AuditLoggerPort } from './application/ports/audit.port.js';
import { PrismaAuditLogger, PrismaAuditReader } from './infrastructure/prisma-audit.repository.js';

export function createAuditLogger(db: Prisma.TransactionClient | PrismaClient): AuditLoggerPort {
  return new PrismaAuditLogger(db);
}

export function createAuditModule(db: PrismaClient, authenticate: RequestHandler) {
  return createAuditRouter(new ListProjectAudit(new PrismaAuditReader(db)), authenticate);
}
