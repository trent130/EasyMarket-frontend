'use client';

import React from 'react';
import { useTheme } from 'next-themes';
import { IconButton, Tooltip } from '@mui/material';
import { Brightness4, Brightness7 } from '@mui/icons-material';

interface ThemeToggleProps {
  className?: string;
}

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

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <IconButton
        className={className}
        color="inherit"
        size="medium"
        aria-label="Toggle color theme"
        disabled
        sx={{
          transition: 'transform 150ms cubic-bezier(0.2, 0.8, 0.2, 1)',
          opacity: 0.5,
        }}
      >
        <Brightness4 sx={{ fontSize: '1.2rem' }} />
      </IconButton>
    );
  }

  const currentTheme = resolvedTheme || theme;

  return (
    <Tooltip title={`Switch to ${currentTheme === 'dark' ? 'light' : 'dark'} mode`}>
      <IconButton
        onClick={toggleTheme}
        className={className}
        color="inherit"
        size="medium"
        aria-label={`Switch to ${currentTheme === 'dark' ? 'light' : 'dark'} mode`}
        sx={{
          transition: 'transform 150ms cubic-bezier(0.2, 0.8, 0.2, 1)',
          '&:hover': {
            transform: 'scale(1.05)',
          },
        }}
      >
        {currentTheme === 'dark' ? (
          <Brightness7 sx={{ fontSize: '1.2rem' }} />
        ) : (
          <Brightness4 sx={{ fontSize: '1.2rem' }} />
        )}
      </IconButton>
    </Tooltip>
  );
}
