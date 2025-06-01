'use client';

import { usePathname } from 'next/navigation';
import { Providers } from '../providers';
import Navigation from './Navigation';
import Layout from './Layout';
import DashboardLayout from './DashboardLayout';

import { SessionProvider } from 'next-auth/react';
import { HydrationSafeDiv } from './HydrationSafeDiv';

export default function ClientWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith('/dashboard');

  return (
    <SessionProvider>
      <Providers>
        {!isDashboard && (
          <HydrationSafeDiv className="mb-20">
            <Navigation />
          </HydrationSafeDiv>
        )}
        <main className={`${isDashboard ? '' : 'mx-auto pt-24'}`}>
          {isDashboard ? (
            <>
              <HydrationSafeDiv className="fixed top-0 left-0 right-0 z-[60] bg-background border-b border-border shadow-sm">
                <Navigation />
              </HydrationSafeDiv>
              <DashboardLayout>{children}</DashboardLayout>
            </>
          ) : (
            <Layout>{children}</Layout>
          )}
        </main>
      </Providers>
    </SessionProvider>
  );
}