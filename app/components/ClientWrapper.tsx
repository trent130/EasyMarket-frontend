'use client';

import { usePathname } from 'next/navigation';
import { Providers } from '../providers';
import Layout from './Layout';
import { SessionProvider } from 'next-auth/react';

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