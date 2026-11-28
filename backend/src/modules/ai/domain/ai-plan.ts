export type AiPlanStatus = 'PENDING' | 'GENERATING' | 'READY' | 'FAILED' | 'CONFIRMED';

export interface AiPlanSnapshot {
  id: string;
  projectId: string;
  status: AiPlanStatus;
  draft: unknown;
  errorCode: string | null;
  resultIds: unknown;
}

export interface ClaimedAiPlan {
  id: string;
  projectId: string;
  requestedBy: string;
  brief: string;
  attempts: number;
}
