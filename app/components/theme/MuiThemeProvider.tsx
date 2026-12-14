'use client';

import React from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { useTheme } from 'next-themes';

/**
 * Mirrors the semantic tokens declared in app/globals.css (:root / .dark).
 * MUI builds its palette in JS before the page paints, so it cannot read the
 * CSS custom properties itself. Keep these values in sync with globals.css.
 */
const tokens = {
  light: {
    background: 'hsl(30 33% 97%)',
    foreground: 'hsl(228 15% 12%)',
    card: 'hsl(30 33% 99%)',
    cardForeground: 'hsl(228 15% 12%)',
    muted: 'hsl(24 26% 92%)',
    mutedForeground: 'hsl(226 12% 38%)',
    primary: 'hsl(143 55% 23%)',
    primaryForeground: 'hsl(30 33% 98%)',
    secondary: 'hsl(24 33% 92%)',
    secondaryForeground: 'hsl(228 15% 15%)',
    accent: 'hsl(38 88% 58%)',
    accentForeground: 'hsl(20 20% 15%)',
    destructive: 'hsl(0 78% 44%)',
    destructiveForeground: 'hsl(0 0% 98%)',
    border: 'hsl(24 20% 86%)',
    input: 'hsl(24 12% 55%)',
    ring: 'hsl(143 55% 23%)',
    info: 'hsl(168 64% 36%)',
    radius: 10, // 0.625rem, matches --radius
  },
  dark: {
    background: 'hsl(222 39% 6%)',
    foreground: 'hsl(210 40% 98%)',
    card: 'hsl(222 33% 10%)',
    cardForeground: 'hsl(210 40% 98%)',
    muted: 'hsl(220 24% 16%)',
    mutedForeground: 'hsl(216 16% 70%)',
    primary: 'hsl(143 55% 52%)',
    primaryForeground: 'hsl(222 39% 6%)',
    secondary: 'hsl(220 24% 16%)',
    secondaryForeground: 'hsl(210 40% 98%)',
    accent: 'hsl(38 88% 58%)',
    accentForeground: 'hsl(222 39% 6%)',
    destructive: 'hsl(0 72% 65%)',
    destructiveForeground: 'hsl(0 0% 10%)',
    border: 'hsl(220 18% 22%)',
    input: 'hsl(220 14% 42%)',
    ring: 'hsl(143 55% 52%)',
    info: 'hsl(168 64% 36%)',
    radius: 10, // 0.625rem, matches --radius
  },
} as const;

const createMuiTheme = (mode: 'light' | 'dark') => {
  const t = tokens[mode];

  return createTheme({
    palette: {
      mode,
      primary: { main: t.primary, contrastText: t.primaryForeground },
      secondary: { main: t.secondary, contrastText: t.secondaryForeground },
      background: { default: t.background, paper: t.card },
      text: { primary: t.foreground, secondary: t.mutedForeground },
      divider: t.border,
      error: { main: t.destructive, contrastText: t.destructiveForeground },
      warning: { main: t.accent, contrastText: t.accentForeground },
      info: { main: t.info },
      success: { main: t.primary, contrastText: t.primaryForeground },
    },
    typography: {
      fontFamily: 'var(--font-sans), "Segoe UI", system-ui, sans-serif',
      h1: { fontFamily: 'var(--font-display), Georgia, serif', fontWeight: 600, fontSize: '2.5rem', lineHeight: 1.2 },
      h2: { fontFamily: 'var(--font-display), Georgia, serif', fontWeight: 600, fontSize: '2rem', lineHeight: 1.3 },
      h3: { fontFamily: 'var(--font-display), Georgia, serif', fontWeight: 600, fontSize: '1.75rem', lineHeight: 1.3 },
      h4: { fontFamily: 'var(--font-display), Georgia, serif', fontWeight: 600, fontSize: '1.5rem', lineHeight: 1.4 },
      h5: { fontWeight: 600, fontSize: '1.25rem', lineHeight: 1.4 },
      h6: { fontWeight: 600, fontSize: '1.125rem', lineHeight: 1.4 },
      body1: { fontSize: '1rem', lineHeight: 1.5 },
      body2: { fontSize: '0.875rem', lineHeight: 1.5 },
    },
    shape: {
      borderRadius: t.radius,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            scrollbarWidth: 'thin',
            '&::-webkit-scrollbar': { width: '8px' },
            '&::-webkit-scrollbar-track': { background: t.background },
            '&::-webkit-scrollbar-thumb': { background: t.border, borderRadius: '4px' },
            '&::-webkit-scrollbar-thumb:hover': { background: t.ring },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: { backgroundImage: 'none', border: `1px solid ${t.border}` },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 500,
            borderRadius: 8,
            transitionDuration: '150ms',
            '&:active': { transform: 'scale(0.98)' },
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 8,
              '& fieldset': { borderColor: t.input },
              '&:hover fieldset': { borderColor: t.ring },
            },
          },
        },
      },
    },
  });
};

interface MuiThemeProviderProps {
  children: React.ReactNode;
}

export default function MuiThemeProvider({ children }: MuiThemeProviderProps) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // resolvedTheme is unavailable during SSR/hydration; default to the app's
  // default theme (dark) until mounted to avoid a flash of the wrong palette.
  const mode = mounted && resolvedTheme === 'light' ? 'light' : 'dark';
  const muiTheme = React.useMemo(() => createMuiTheme(mode), [mode]);

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
