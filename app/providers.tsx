'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { AppProvider } from './AppContext'
import { ThemeProvider } from 'next-themes'
import { AuthProvider } from './contexts/AuthContext';
import MuiThemeProvider from './components/theme/MuiThemeProvider';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange={false}
      storageKey="theme"
      enableColorScheme={true}
    >
      <MuiThemeProvider>
        <AuthProvider>
          <AppProvider>
            {children}
          </AppProvider>
        </AuthProvider>
      </MuiThemeProvider>
    </ThemeProvider>
  )
}




