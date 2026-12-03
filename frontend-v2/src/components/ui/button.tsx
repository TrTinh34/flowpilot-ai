import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn.util';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-[var(--radius-default)] font-semibold transition-colors duration-[var(--duration-state-change)] ease-[var(--ease-state-change)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:bg-surface-container-highest disabled:text-outline disabled:border-transparent disabled:cursor-not-allowed cursor-pointer',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-on-primary hover:bg-primary-container',
        secondary:
          'bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low',
        tertiary: 'bg-transparent text-primary hover:bg-surface-variant',
        destructive:
          'bg-error text-on-error hover:opacity-90 focus-visible:ring-error',
        ghost:
          'bg-transparent text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
      },
      size: {
        sm: 'px-3 py-1.5 text-xs leading-4',
        md: 'px-4 py-2.5 text-sm leading-5',
        lg: 'px-5 py-3 text-sm leading-5',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  leftIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, leftIcon, children, disabled, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {isLoading ? (
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : (
          leftIcon
        )}
        {children}
      </button>
    );
  },
);
Button.displayName = 'Button';
