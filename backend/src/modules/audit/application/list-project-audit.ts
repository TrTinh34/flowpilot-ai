import type { AuditLogReaderPort } from './ports/audit.port.js';

export class ListProjectAudit {
  constructor(private readonly audit: AuditLogReaderPort) {}

  async execute(projectId: string, actorId: string, page: number, size: number) {
    const access = await this.audit.findProjectAccess(projectId, actorId);
    if (!access) return { kind: 'not-found' } as const;
    if (!access.canReadAudit) return { kind: 'forbidden' } as const;
    const { items, hasNext } = await this.audit.listByProject(
      access.workspaceId,
      projectId,
      page,
      size,
    );
    return {
      kind: 'success',
      data: { data: items, page, size, hasNext },
    } as const;
  }
}
