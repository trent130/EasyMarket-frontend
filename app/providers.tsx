'use client';


import { AppProvider } from './AppContext'
import { ThemeProvider } from 'next-themes'
import { AuthProvider } from './contexts/AuthContext';
import MuiThemeProvider from './components/theme/MuiThemeProvider';
import { Toaster } from './components/ui/toaster';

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
            <Toaster />
          </AppProvider>
        </AuthProvider>
      </MuiThemeProvider>
    </ThemeProvider>
  )
}



