'use client';

import { usePathname } from 'next/navigation';
import { Providers } from '../providers';
import Layout from './Layout';
import Navbar from './Navbar';

export default function ClientWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith('/dashboard');
  const isAuth = pathname.startsWith('/auth');

  return (
    <Providers>
      {!isDashboard && !isAuth && <Navbar />}
      <main id="main-content" className={isDashboard ? 'min-h-0' : undefined}>
        {isDashboard ? children : <Layout>{children}</Layout>}
      </main>
    </Providers>
  );
}
