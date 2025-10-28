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
          <HydrationSafeDiv className="mb-5">
            <Navigation />
          </HydrationSafeDiv>
        )}
        <main className={`${isDashboard ? '' : 'pt-5'}`}>
          {isDashboard ? (
            <>{children}</>
          ) : (
            <Layout>{children}</Layout>
          )}
        </main>
      </Providers>
    </SessionProvider>
  );
}