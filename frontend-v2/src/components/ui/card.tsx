import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn.util';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'elevated' | 'interactive' | 'subtle';
}

export function Card({ className, variant = 'elevated', ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-[var(--radius-lg)] border border-outline-variant/60 bg-surface-container-lowest p-5 text-on-surface transition-colors duration-[var(--duration-state-change)]',
        variant === 'elevated' && 'shadow-[var(--shadow-card)]',
        variant === 'interactive' &&
          'shadow-[var(--shadow-card)] hover:border-primary focus-within:ring-2 focus-within:ring-primary',
        variant === 'subtle' && 'bg-surface-container-low border-outline-variant/40',
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1', className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn('font-headline text-lg font-semibold leading-6 tracking-[-0.15px] text-on-surface', className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-xs leading-[18px] text-on-surface-variant', className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mt-3', className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mt-4 flex items-center justify-end gap-2 border-t border-outline-variant/40 pt-3', className)}
      {...props}
    />
  );
}
