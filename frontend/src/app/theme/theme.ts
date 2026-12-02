import { useSyncExternalStore } from 'react';

const storageKey = 'flowpilot-color-theme';
const systemTheme = window.matchMedia?.('(prefers-color-scheme: dark)');
type Theme = 'light' | 'dark';

function readPreference(): Theme | null {
  try {
    const stored = window.localStorage.getItem(storageKey);
    return stored === 'light' || stored === 'dark' ? stored : null;
  } catch {
    return null;
  }
}

let preference = readPreference();
const listeners = new Set<() => void>();

function getTheme(): Theme {
  return preference ?? (systemTheme?.matches ? 'dark' : 'light');
}

function applyTheme() {
  const dark = getTheme() === 'dark';
  document.documentElement.classList.toggle('dark', dark);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', dark ? '#131524' : '#f7f8fc');
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

systemTheme?.addEventListener('change', applyTheme);
window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) {
    preference = readPreference();
    applyTheme();
  }
});
applyTheme();

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme);
}

export function toggleTheme() {
  preference = getTheme() === 'dark' ? 'light' : 'dark';
  try {
    window.localStorage.setItem(storageKey, preference);
  } catch {
    // The current tab can still use the selected theme.
  }
  applyTheme();
}
