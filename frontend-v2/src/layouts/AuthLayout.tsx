import type { ReactNode } from 'react';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-default)] bg-primary text-on-primary font-headline font-bold text-base">
            FP
          </span>
          <span className="font-headline text-xl font-bold tracking-tight text-on-surface">
            FlowPilot AI
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}
