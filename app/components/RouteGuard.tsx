'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { AUTH_UNAUTHORIZED_EVENT } from '@/services/api-client';

// Pages that require an authenticated session. The real enforcement is the API
// itself; this guard only keeps the UI from rendering private screens.
const PROTECTED_ROUTES = ['/dashboard', '/wishlist', '/cart', '/payment'];

const isProtectedRoute = (pathname: string): boolean =>
  PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

const signinUrl = (next: string): string =>
  `/auth/signin?next=${encodeURIComponent(next)}`;

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, isAuthenticated } = useAuth();

  const protectedRoute = isProtectedRoute(pathname);

  // Redirect unauthenticated visitors away from protected pages.
  useEffect(() => {
    if (!protectedRoute || loading || isAuthenticated) return;
    router.replace(signinUrl(pathname));
  }, [protectedRoute, loading, isAuthenticated, pathname, router]);

  // The API client emits this when a 401 could not be recovered by refreshing.
  useEffect(() => {
    const handleUnauthorized = () => {
      if (window.location.pathname.startsWith('/auth/')) return;
      const next = `${window.location.pathname}${window.location.search}`;
      router.replace(signinUrl(next));
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [router]);

  if (protectedRoute && (loading || !isAuthenticated)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
