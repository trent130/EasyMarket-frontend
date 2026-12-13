'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { AUTH_UNAUTHORIZED_EVENT, getRefreshToken } from '@/services/api-client';
import { Button } from '@/components/ui/button';

// Pages that require an authenticated session. The real enforcement is the API
// itself; this guard only keeps the UI from rendering private screens.
const PROTECTED_ROUTES = ['/dashboard', '/wishlist', '/cart', '/payment'];

// Backoff for restoring a session when /me fails transiently. After the last
// attempt the guard offers a manual retry instead of spinning forever.
const RECOVERY_DELAYS_MS = [500, 1500, 3000];

const isProtectedRoute = (pathname: string): boolean =>
  PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

const signinUrl = (next: string): string =>
  `/auth/signin?next=${encodeURIComponent(next)}`;

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, isAuthenticated, refreshUserData } = useAuth();
  // Token storage is client-only; wait for mount so SSR and hydration agree.
  const [mounted, setMounted] = useState(false);
  // Session recovery: bounded automatic retries, then a manual retry action.
  const [recoveryAttempt, setRecoveryAttempt] = useState(0);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const protectedRoute = isProtectedRoute(pathname);
  // A stored refresh token means a transient /me failure must not log out.
  const canRecoverSession = mounted && Boolean(getRefreshToken());
  const needsRecovery =
    protectedRoute && mounted && !loading && !isAuthenticated && canRecoverSession;
  const recoveryExhausted = !recovering && recoveryAttempt >= RECOVERY_DELAYS_MS.length;

  // Retry the session restore with backoff while a refresh token is available.
  useEffect(() => {
    // Reset the budget only once the session is restored or the route no
    // longer needs one; a retry in progress flips needsRecovery via loading.
    if (!protectedRoute || isAuthenticated) {
      if (recoveryAttempt !== 0) setRecoveryAttempt(0);
      return;
    }
    if (!needsRecovery) return;
    if (recovering || recoveryAttempt >= RECOVERY_DELAYS_MS.length) return;

    const timer = setTimeout(() => {
      setRecovering(true);
      setRecoveryAttempt((attempt) => attempt + 1);
      refreshUserData()
        .catch(() => undefined)
        .finally(() => setRecovering(false));
    }, RECOVERY_DELAYS_MS[recoveryAttempt]);

    return () => clearTimeout(timer);
  }, [protectedRoute, isAuthenticated, needsRecovery, recovering, recoveryAttempt, refreshUserData]);

  const retryRecovery = () => {
    if (recovering) return;
    setRecoveryAttempt(0);
    setRecovering(true);
    refreshUserData()
      .catch(() => undefined)
      .finally(() => setRecovering(false));
  };

  // Redirect unauthenticated visitors away from protected pages, unless a
  // refresh token is still stored (a transient /me failure must not log out).
  useEffect(() => {
    if (!protectedRoute || loading || isAuthenticated) return;
    if (getRefreshToken()) return;

    const next = `${pathname}${window.location.search}`;
    router.replace(signinUrl(next));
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

  if (protectedRoute && (!mounted || loading || (!isAuthenticated && !canRecoverSession))) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </div>
    );
  }

  // A refresh token exists but the session could not be restored yet: keep the
  // spinner during automatic retries and offer a retry action afterwards.
  if (needsRecovery && !recoveryExhausted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </div>
    );
  }

  if (needsRecovery) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="max-w-sm text-sm text-muted-foreground">
          We couldn&apos;t restore your session. Check your connection and try again.
        </p>
        <Button type="button" onClick={retryRecovery}>
          Retry
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
