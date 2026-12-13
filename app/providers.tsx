'use client';


import { AppProvider } from './AppContext'
import { ThemeProvider } from 'next-themes'
import { AuthProvider } from './contexts/AuthContext';
import MuiThemeProvider from './components/theme/MuiThemeProvider';
import { Toaster } from './components/ui/sonner';
import { TooltipProvider } from './components/ui/tooltip';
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
        <TooltipProvider delayDuration={200}>
          <AuthProvider>
            <RouteGuard>
              <AppProvider>
                {children}
                <Toaster />
              </AppProvider>
            </RouteGuard>
          </AuthProvider>
        </TooltipProvider>
      </MuiThemeProvider>
    </ThemeProvider>
  )
}
