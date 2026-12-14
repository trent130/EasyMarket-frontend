'use client';

import React from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

interface ThemeToggleProps {
  className?: string;
}

const toggleClasses =
  'inline-flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground transition-colors duration-fast ease-standard hover:bg-accent hover:text-foreground active:scale-[0.98]';

export default function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const currentTheme = resolvedTheme || theme;
    setTheme(currentTheme === 'dark' ? 'light' : 'dark');
  };

  // Don't render the icon until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <button
        type="button"
        className={`${toggleClasses} ${className ?? ''}`}
        aria-label="Toggle theme"
        disabled
      >
        <Moon className="h-5 w-5" aria-hidden="true" />
      </button>
    );
  }

  const currentTheme = resolvedTheme || theme;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`${toggleClasses} ${className ?? ''}`}
      aria-label="Toggle theme"
    >
      {currentTheme === 'dark' ? (
        <Moon className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Sun className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
