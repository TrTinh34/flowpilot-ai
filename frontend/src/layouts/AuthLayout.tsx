import { ThemeToggle } from '@/components/common/ThemeToggle';
import type { PropsWithChildren } from 'react';
import { Logo } from '@/components/common/Logo';
import { AuthHeroPanel } from '@/features/auth/components/AuthHeroPanel';

export function AuthLayout({ children }: PropsWithChildren) {
  return (
    <main className="grid min-h-dvh w-full bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="flex min-w-0 flex-col bg-card px-page-gutter py-6 sm:py-10">
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col">
          <div className="mb-8 flex items-center justify-between gap-3">
            <Logo className="text-action-link" />
            <ThemeToggle />
          </div>
          <div className="my-auto w-full py-6">{children}</div>
        </div>
      </div>
      <AuthHeroPanel />
    </main>
  );
}
