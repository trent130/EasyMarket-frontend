"use client";

import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/common';
import { hasAccessToPath } from '@/config/navigation';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface RoleBasedAccessProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  fallback?: React.ReactNode;
  redirectTo?: string;
}

/**
 * Component that provides role-based access control
 * Only renders children if user has one of the allowed roles
 */
export const RoleBasedAccess: React.FC<RoleBasedAccessProps> = ({
  children,
  allowedRoles,
  fallback = null,
  redirectTo
}) => {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  const userRole = user?.user_type as UserRole;
  const hasAccess = isAuthenticated && userRole && allowedRoles.includes(userRole);

  useEffect(() => {
    if (isAuthenticated && !hasAccess && redirectTo) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, hasAccess, redirectTo, router]);

  if (!isAuthenticated) {
    return fallback;
  }

  if (!hasAccess) {
    return fallback;
  }

  return <>{children}</>;
};

interface RouteGuardProps {
  children: React.ReactNode;
  path: string;
}

/**
 * Component that guards routes based on user role and navigation config
 */
export const RouteGuard: React.FC<RouteGuardProps> = ({ children, path }) => {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  const userRole = (user?.user_type as UserRole) || 'customer';
  const hasAccess = isAuthenticated && hasAccessToPath(userRole, path);

  useEffect(() => {
    if (isAuthenticated && !hasAccess) {
      // Redirect to appropriate dashboard based on role
      const dashboardPath = '/dashboard';
      if (path !== dashboardPath) {
        router.push(dashboardPath);
      }
    }
  }, [isAuthenticated, hasAccess, path, router]);

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">Please log in to access this page.</p>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">
            You don't have permission to access this page.
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

/**
 * Hook to check if current user has specific role
 */
export const useRole = () => {
  const { user } = useAuth();
  
  const hasRole = (role: UserRole): boolean => {
    return user?.user_type === role;
  };

  const hasAnyRole = (roles: UserRole[]): boolean => {
    return user?.user_type ? roles.includes(user.user_type as UserRole) : false;
  };

  const isAdmin = (): boolean => hasRole('admin');
  const isCustomer = (): boolean => hasRole('customer');
  const isStudent = (): boolean => hasRole('student');

  return {
    userRole: user?.user_type as UserRole,
    hasRole,
    hasAnyRole,
    isAdmin,
    isCustomer,
    isStudent
  };
};

/**
 * Component that shows content only for specific roles
 */
interface ShowForRolesProps {
  roles: UserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const ShowForRoles: React.FC<ShowForRolesProps> = ({
  roles,
  children,
  fallback = null
}) => {
  const { hasAnyRole } = useRole();

  if (hasAnyRole(roles)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};

/**
 * Component that hides content for specific roles
 */
interface HideForRolesProps {
  roles: UserRole[];
  children: React.ReactNode;
}

export const HideForRoles: React.FC<HideForRolesProps> = ({
  roles,
  children
}) => {
  const { hasAnyRole } = useRole();

  if (!hasAnyRole(roles)) {
    return <>{children}</>;
  }

  return null;
};
