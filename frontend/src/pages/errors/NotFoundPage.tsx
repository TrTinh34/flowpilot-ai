import { Link } from 'react-router-dom';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-page-gutter py-8">
      <section
        className="workspace-panel w-full max-w-lg space-y-4"
        aria-labelledby="not-found-title"
      >
        <Logo className="text-action-link" />
        <p className="inline-block rounded-[var(--radius)] bg-nav-selected px-3 py-2 text-sm font-semibold text-nav-selected-foreground">
          404
        </p>
        <h1 id="not-found-title" className="text-page-title text-foreground">
          Page not found
        </h1>
        <p className="text-sm text-[var(--foreground-secondary)]">
          The page you&apos;re looking for doesn&apos;t exist or was moved.
        </p>
        <Button asChild>
          <Link to="/dashboard">Go to Dashboard</Link>
        </Button>
      </section>
    </main>
  );
}
