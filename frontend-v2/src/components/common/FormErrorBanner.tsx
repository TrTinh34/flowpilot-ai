import { AlertTriangle } from 'lucide-react';
import { cn } from '@/utils/cn.util';

export function FormErrorBanner({ message, className }: { message?: string | null; className?: string }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-2.5 rounded-[var(--radius-default)] border border-error/40 bg-error-container/50 px-3.5 py-2.5 text-sm text-on-error-container',
        className,
      )}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
