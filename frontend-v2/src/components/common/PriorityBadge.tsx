import { cn } from '@/utils/cn.util';

export type TaskPriority = 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';

const PRIORITY_MAP: Record<TaskPriority, { label: string; className: string }> = {
  URGENT: {
    label: 'Urgent',
    className: 'bg-error-container text-on-error-container',
  },
  HIGH: {
    label: 'High',
    className: 'bg-secondary/15 text-secondary',
  },
  MEDIUM: {
    label: 'Medium',
    className: 'bg-warning-container text-on-warning-container',
  },
  LOW: {
    label: 'Low',
    className: 'bg-surface-container-low text-on-surface-variant border border-outline-variant/60',
  },
};

export function PriorityBadge({ priority, className }: { priority: TaskPriority; className?: string }) {
  const cfg = PRIORITY_MAP[priority];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-4',
        cfg.className,
        className,
      )}
    >
      {cfg.label}
    </span>
  );
}
