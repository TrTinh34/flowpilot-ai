import { Moon, Sun } from 'lucide-react';
import { toggleTheme, useTheme } from '@/app/theme/theme';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const dark = useTheme() === 'dark';
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className="max-lg:size-11"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggleTheme}
    >
      {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  );
}
