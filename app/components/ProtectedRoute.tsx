"use client";

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';

export default function ProtectedRoute({
  children,
  redirectTo = '/auth/signin'
}: {
  children: React.ReactNode,
  redirectTo?: string
}) {
  const { isAuthenticated, loading, refreshUserData } = useAuth();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Function to check auth state
    const checkAuthState = async () => {
      setIsChecking(true);
      console.log('ProtectedRoute: Checking auth state', { isAuthenticated, loading });

      // If we're still loading, wait for it to complete
      if (loading) {
        return;
      }

      // If not authenticated, try to refresh user data once
      if (!isAuthenticated) {
        try {
          // Try to refresh user data from token in localStorage
          await refreshUserData();
        } catch (error) {
          console.error('Failed to refresh user data:', error);
          // Redirect to login if refresh fails
          router.replace(redirectTo);
          return;
        }
      }

      // After refresh attempt, check authentication again
      if (!isAuthenticated && !loading) {
        console.log('ProtectedRoute: Not authenticated, redirecting to', redirectTo);
        router.replace(redirectTo);
      }

      setIsChecking(false);
    };

    checkAuthState();
  }, [isAuthenticated, loading, refreshUserData, router, redirectTo]);

  // Listen for auth changes
  const checkAuthState = useCallback(async () => {
    setIsChecking(true);

    if (!isAuthenticated && !loading) {
      // Redirect to login if not authenticated
      router.push(redirectTo);
    }

    setIsChecking(false);
  }, [isAuthenticated, loading, router, redirectTo]);

  useEffect(() => {
    const handleAuthChange = () => {
      checkAuthState();
    };

    window.addEventListener("authChange", handleAuthChange);
    return () => window.removeEventListener("authChange", handleAuthChange);
  }, [checkAuthState]);

  if (loading || isChecking) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : null;
}