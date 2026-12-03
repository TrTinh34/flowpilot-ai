import type { ReactNode } from 'react';
import { cn } from '@/utils/cn.util';

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-[var(--radius-lg)] border border-outline-variant/60 bg-surface-container-lowest px-6 py-10 text-center',
        className,
      )}
    >
      {icon && (
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-container-low text-primary">
          {icon}
        </div>
      )}
      <div className="max-w-md space-y-1">
        <h3 className="font-headline text-base font-semibold text-on-surface">{title}</h3>
        <p className="text-sm text-on-surface-variant">{description}</p>
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
