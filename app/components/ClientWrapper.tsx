'use client';

import { usePathname } from 'next/navigation';
import { Providers } from '../providers';
import Navigation from './Navigation';
import Layout from './Layout';
import DashboardLayout from './DashboardLayout';
import { AuthProvider } from '@/contexts/AuthContext';
import { SessionProvider } from 'next-auth/react';
import { useHydration } from '@/hooks/useHydration';

export default function ClientWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith('/dashboard');
  const isHydrated = useHydration();

  // Show loading state during hydration to prevent mismatches
  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <AuthProvider>
      <SessionProvider>
        <Providers>
          {!isDashboard && (
            <div className="mb-15">
              <Navigation />
            </div>
          )}
          <main className={`${isDashboard ? '' : 'mx-auto mt-2'}`}>
            {isDashboard ? (
              <>
                <div className="fixed top-0 left-0 right-0 z-[60] bg-background border-b border-border shadow-sm">
                  <Navigation />
                </div>
                <DashboardLayout>{children}</DashboardLayout>
              </>
            ) : (
              <Layout>{children}</Layout>
            )}
          </main>
        </Providers>
      </SessionProvider>
    </AuthProvider>
  );
}