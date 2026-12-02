import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { ThemeToggle } from '@/components/common/ThemeToggle';

const storageKey = 'flowpilot-color-theme';

function syncStoredTheme() {
  window.dispatchEvent(new StorageEvent('storage', { key: storageKey }));
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.removeItem(storageKey);
  syncStoredTheme();
});

it('renders the saved theme and updates it with the keyboard', async () => {
  localStorage.setItem(storageKey, 'dark');
  syncStoredTheme();
  render(<ThemeToggle />);
  const button = screen.getByRole('button', { name: 'Dark mode', pressed: true });
  expect(document.documentElement).toHaveClass('dark');

  button.focus();
  await userEvent.keyboard('{Enter}');
  expect(button).toHaveAttribute('aria-pressed', 'false');
  expect(document.documentElement).not.toHaveClass('dark');
  expect(localStorage.getItem(storageKey)).toBe('light');

  act(() => {
    localStorage.setItem(storageKey, 'dark');
    syncStoredTheme();
  });
  expect(button).toHaveAttribute('aria-pressed', 'true');
});

it('switches the current tab when local storage writes are blocked', async () => {
  localStorage.setItem(storageKey, 'light');
  syncStoredTheme();
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Storage blocked', 'SecurityError');
  });
  render(<ThemeToggle />);
  await userEvent.click(screen.getByRole('button', { name: 'Dark mode', pressed: false }));
  expect(document.documentElement).toHaveClass('dark');
  expect(screen.getByRole('button', { name: 'Dark mode', pressed: true })).toBeVisible();
});
