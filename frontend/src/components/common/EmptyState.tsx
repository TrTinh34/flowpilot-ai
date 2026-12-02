import type { ReactNode } from 'react';
import { Inbox, type LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn.util';

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Inbox,
  compact = false,
  headingLevel = 'h2',
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: LucideIcon;
  compact?: boolean;
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = headingLevel;
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col items-start gap-3 rounded-[var(--radius-md)]',
        compact ? 'bg-muted/60 p-3 sm:p-4' : 'workspace-panel border-dashed',
      )}
    >
      <span className="grid size-9 place-items-center rounded-[var(--radius)] bg-nav-selected text-nav-selected-foreground">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 space-y-1 wrap-anywhere">
        <Heading className={compact ? 'text-card-title font-semibold' : 'text-section-title'}>
          {title}
        </Heading>
        {description && <p className="text-secondary">{description}</p>}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </section>
  );
}
