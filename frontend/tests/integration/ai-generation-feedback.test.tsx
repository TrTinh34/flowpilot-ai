import { act, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { AiGenerationFeedback } from '@/features/ai/components/AiGenerationFeedback';

vi.mock('@designcodeio/threeui/components/PredictiveArcCanvas', () => ({
  PredictiveArcCanvas: () => <canvas data-testid="predictive-arc" />,
}));

afterEach(() => vi.unstubAllGlobals());

it('shows generation status without animation when reduced motion is requested', () => {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));

  render(<AiGenerationFeedback />);
  expect(screen.getByRole('status')).toHaveTextContent('Generating AI project plan');
  expect(screen.queryByTestId('predictive-arc')).not.toBeInTheDocument();
});

it('removes the optional visual when the motion preference changes', async () => {
  const preference = {
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal('matchMedia', () => preference);
  vi.stubGlobal('ResizeObserver', class {});
  vi.stubGlobal('IntersectionObserver', class {});
  render(<AiGenerationFeedback />);

  expect(await screen.findByTestId('predictive-arc')).toBeInTheDocument();
  act(() => {
    preference.matches = false;
    preference.addEventListener.mock.calls[0][1]();
  });
  expect(screen.queryByTestId('predictive-arc')).not.toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Generating AI project plan');
});
