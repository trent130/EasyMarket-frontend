'use client';

import React from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { useTheme } from 'next-themes';

// Create a dark theme for Material-UI that matches our design system
const createMuiTheme = (mode: 'light' | 'dark') => {
  return createTheme({
    palette: {
      mode,
      ...(mode === 'dark'
        ? {
            // Dark theme colors matching our CSS variables
            primary: {
              main: 'hsl(217.2, 91.2%, 59.8%)', // --primary
              contrastText: 'hsl(222, 84%, 4.9%)', // --primary-foreground
            },
            secondary: {
              main: 'hsl(217.2, 32.6%, 17.5%)', // --secondary
              contrastText: 'hsl(210, 40%, 98%)', // --secondary-foreground
            },
            background: {
              default: 'hsl(222, 84%, 4.9%)', // --background
              paper: 'hsl(222, 84%, 6.5%)', // --card
            },
            text: {
              primary: 'hsl(210, 40%, 98%)', // --foreground
              secondary: 'hsl(215, 20.2%, 65.1%)', // --muted-foreground
            },
            divider: 'hsl(217.2, 32.6%, 17.5%)', // --border
            error: {
              main: 'hsl(0, 72.2%, 50.6%)', // --destructive
              contrastText: 'hsl(210, 40%, 98%)', // --destructive-foreground
            },
            warning: {
              main: 'hsl(47.9, 95.8%, 53.1%)', // --chart-3
            },
            info: {
              main: 'hsl(217.2, 91.2%, 59.8%)', // --primary
            },
            success: {
              main: 'hsl(142.1, 76.2%, 36.3%)', // --chart-2
            },
          }
        : {
            // Light theme (fallback)
            primary: {
              main: 'hsl(240, 5.9%, 10%)',
              contrastText: 'hsl(0, 0%, 98%)',
            },
            secondary: {
              main: 'hsl(240, 4.8%, 95.9%)',
              contrastText: 'hsl(240, 5.9%, 10%)',
            },
            background: {
              default: 'hsl(0, 0%, 100%)',
              paper: 'hsl(0, 0%, 100%)',
            },
            text: {
              primary: 'hsl(240, 10%, 3.9%)',
              secondary: 'hsl(240, 3.8%, 46.1%)',
            },
          }),
    },
    typography: {
      fontFamily: 'Arial, Helvetica, sans-serif',
      h1: {
        fontWeight: 600,
        fontSize: '2.5rem',
        lineHeight: 1.2,
      },
      h2: {
        fontWeight: 600,
        fontSize: '2rem',
        lineHeight: 1.3,
      },
      h3: {
        fontWeight: 600,
        fontSize: '1.75rem',
        lineHeight: 1.3,
      },
      h4: {
        fontWeight: 600,
        fontSize: '1.5rem',
        lineHeight: 1.4,
      },
      h5: {
        fontWeight: 600,
        fontSize: '1.25rem',
        lineHeight: 1.4,
      },
      h6: {
        fontWeight: 600,
        fontSize: '1.125rem',
        lineHeight: 1.4,
      },
      body1: {
        fontSize: '1rem',
        lineHeight: 1.5,
      },
      body2: {
        fontSize: '0.875rem',
        lineHeight: 1.5,
      },
    },
    shape: {
      borderRadius: 8, // Matches our --radius
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            scrollbarWidth: 'thin',
            '&::-webkit-scrollbar': {
              width: '8px',
            },
            '&::-webkit-scrollbar-track': {
              background: mode === 'dark' ? 'hsl(222, 84%, 4.9%)' : 'hsl(0, 0%, 100%)',
            },
            '&::-webkit-scrollbar-thumb': {
              background: mode === 'dark' ? 'hsl(217.2, 32.6%, 17.5%)' : 'hsl(240, 5.9%, 90%)',
              borderRadius: '4px',
            },
            '&::-webkit-scrollbar-thumb:hover': {
              background: mode === 'dark' ? 'hsl(217.2, 91.2%, 59.8%)' : 'hsl(240, 5.9%, 80%)',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: mode === 'dark' ? '1px solid hsl(217.2, 32.6%, 17.5%)' : '1px solid hsl(240, 5.9%, 90%)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 500,
            borderRadius: '6px',
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              '& fieldset': {
                borderColor: mode === 'dark' ? 'hsl(217.2, 32.6%, 17.5%)' : 'hsl(240, 5.9%, 90%)',
              },
              '&:hover fieldset': {
                borderColor: mode === 'dark' ? 'hsl(217.2, 91.2%, 59.8%)' : 'hsl(240, 5.9%, 80%)',
              },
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
  const { theme, systemTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Use resolvedTheme for better hydration handling, fallback to dark
  const currentTheme = mounted ? (resolvedTheme || 'dark') : 'dark';
  const muiTheme = createMuiTheme(currentTheme === 'dark' ? 'dark' : 'light');

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
