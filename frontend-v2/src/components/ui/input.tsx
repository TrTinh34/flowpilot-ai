import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn.util';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  leftIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError = false, leftIcon, ...props }, ref) => {
    return (
      <div className="relative flex w-full items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 text-outline" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          aria-invalid={hasError || undefined}
          className={cn(
            'w-full rounded-[var(--radius-default)] border bg-surface-container-lowest py-2.5 text-sm text-on-surface placeholder:text-outline transition-colors duration-[var(--duration-state-change)] focus:outline-none focus:ring-1',
            leftIcon ? 'pl-10 pr-3.5' : 'px-3.5',
            hasError
              ? 'border-error focus:border-error focus:ring-error'
              : 'border-outline-variant focus:border-primary focus:ring-primary',
            'disabled:cursor-not-allowed disabled:bg-surface-container-high disabled:text-outline',
            className,
          )}
          {...props}
        />
      </div>
    );
  },
);
Input.displayName = 'Input';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError = false, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        aria-invalid={hasError || undefined}
        className={cn(
          'w-full rounded-[var(--radius-default)] border bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline transition-colors duration-[var(--duration-state-change)] focus:outline-none focus:ring-1',
          hasError
            ? 'border-error focus:border-error focus:ring-error'
            : 'border-outline-variant focus:border-primary focus:ring-primary',
          'disabled:cursor-not-allowed disabled:bg-surface-container-high disabled:text-outline',
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = 'Textarea';
