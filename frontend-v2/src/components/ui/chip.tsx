import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn.util';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  icon?: ReactNode;
  onRemove?: () => void;
}

export function Chip({
  className,
  selected = false,
  icon,
  onRemove,
  children,
  type = 'button',
  ...props
}: ChipProps) {
  if (onRemove) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full bg-surface-variant pl-3 pr-1.5 py-1 text-xs font-semibold text-on-surface-variant',
          className,
        )}
      >
        {icon}
        <span>{children}</span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={typeof children === 'string' ? `Remove ${children}` : 'Remove item'}
          className="inline-flex h-5 w-5 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </span>
    );
  }

  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-[var(--duration-state-change)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer',
        selected
          ? 'bg-primary text-on-primary'
          : 'border border-outline-variant/60 bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high',
        className,
      )}
      {...props}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}
