import { useTheme } from '@/app/theme/theme';
import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from 'react';
import { Sparkles } from 'lucide-react';

const motionQuery = '(min-width: 768px) and (prefers-reduced-motion: no-preference)';
const PredictiveArc = lazy(() =>
  import('@designcodeio/threeui/components/PredictiveArcCanvas')
    .then(({ PredictiveArcCanvas }) => ({ default: PredictiveArcCanvas }))
    .catch(() => ({ default: () => <></> })),
);

function subscribeToMotionPreference(onChange: () => void) {
  const preference = window.matchMedia?.(motionQuery);
  preference?.addEventListener('change', onChange);
  return () => preference?.removeEventListener('change', onChange);
}

function canAnimate() {
  return Boolean(
    window.matchMedia?.(motionQuery).matches &&
    window.ResizeObserver &&
    window.IntersectionObserver,
  );
}

export function AiGenerationFeedback() {
  const theme = useTheme();
  const motionAllowed = useSyncExternalStore(subscribeToMotionPreference, canAnimate, () => false);
  const [motionFinished, setMotionFinished] = useState(false);

  useEffect(() => {
    if (!motionAllowed || motionFinished) return;
    const timeout = window.setTimeout(() => setMotionFinished(true), 3500);
    return () => window.clearTimeout(timeout);
  }, [motionAllowed, motionFinished]);

  return (
    <div role="status" className="rounded-[var(--radius-md)] border border-border bg-muted">
      <div className="flex items-center gap-3 px-4 py-3">
        <Sparkles className="size-4 shrink-0 text-action-link" aria-hidden="true" />
        <p className="text-sm font-semibold">Generating AI project plan</p>
      </div>
      {motionAllowed && (
        <div
          aria-hidden="true"
          className="h-16 overflow-hidden border-t border-border bg-nav-selected"
        >
          {!motionFinished && (
            <Suspense fallback={null}>
              <PredictiveArc
                className="h-full w-full opacity-80 [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full"
                mode={theme}
                speed={0.6}
                spacing={7}
                dotSize={4}
                thickness={0.3}
              />
            </Suspense>
          )}
        </div>
      )}
    </div>
  );
}
