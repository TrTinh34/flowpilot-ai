import { cn } from '@/utils/cn.util';

export function LoadingState({ label = 'Loading...', className }: { label?: string; className?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-[var(--radius-lg)] border border-outline-variant/40 bg-surface-container-lowest p-8 text-center',
        className,
      )}
    >
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      <p className="text-sm font-medium text-on-surface-variant">{label}</p>
    </div>
  );
}
