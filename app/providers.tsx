'use client';


import { AppProvider } from './AppContext'
import { ThemeProvider } from 'next-themes'
import { AuthProvider } from './contexts/AuthContext';
import MuiThemeProvider from './components/theme/MuiThemeProvider';
import { Toaster } from './components/ui/toaster';
import { RouteGuard } from './components/RouteGuard';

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
          <RouteGuard>
            <AppProvider>
              {children}
              <Toaster />
            </AppProvider>
          </RouteGuard>
        </AuthProvider>
      </MuiThemeProvider>
    </ThemeProvider>
  )
}
