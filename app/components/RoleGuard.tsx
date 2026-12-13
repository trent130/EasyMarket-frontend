'use client';

import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/common';
import { effectiveRole } from '@/utils/roles';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { CircularProgress, Box } from '@mui/material';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  redirectTo?: string;
}

export function RoleGuard({ children, allowedRoles, redirectTo = '/dashboard' }: RoleGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    // Not signed in: send the visitor to the sign-in page and come back here.
    if (!user) {
      const next = encodeURIComponent(`${window.location.pathname}${window.location.search}`);
      router.replace(`/auth/signin?next=${next}`);
      return;
    }

    const userRole = effectiveRole(user);
    if (!allowedRoles.includes(userRole)) {
      router.push(redirectTo);
    }
  }, [user, loading, allowedRoles, redirectTo, router]);

  if (loading || !user) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  const userRole = effectiveRole(user);
  if (!allowedRoles.includes(userRole)) {
    return null;
  }

  return <>{children}</>;
}

// Convenience components for specific roles
export function AdminOnly({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['admin']}>{children}</RoleGuard>;
}

// Any signed-in account. Use for pages whose API only requires authentication
// (e.g. calendar events), instead of over-restricting them to one role.
export function AuthenticatedOnly({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['admin', 'customer', 'student']}>{children}</RoleGuard>;
}

export function StudentOnly({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['student']}>{children}</RoleGuard>;
}

export function SellerOnly({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['student']}>{children}</RoleGuard>;
}
