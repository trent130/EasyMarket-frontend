"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthContextType, User, RegisterData } from '@/types/api';
import {
  AUTH_CHANGE_EVENT,
  STORAGE_KEYS,
  beginAuthSession,
  clearAuthData,
  getRefreshToken,
} from '@/services/api-client';
import { authApiService } from '@/services/api/auth';

// Create context with default values
const AuthContext = createContext<AuthContextType | undefined>(undefined);

type UserProfile = Omit<User, 'user_type'> & { user_type?: User['user_type'] };

const isUserData = (value: unknown): value is UserProfile => {
  if (!value || typeof value !== 'object') return false;

  const candidate = value as Partial<User>;
  const role = candidate.user_type;
  const hasValidRole =
    role === undefined || ['admin', 'customer', 'student'].includes(role);

  return (
    (typeof candidate.id === 'string' || typeof candidate.id === 'number') &&
    typeof candidate.username === 'string' &&
    typeof candidate.email === 'string' &&
    hasValidRole
  );
};

// The backend may omit user_type; default to the least-privileged role rather
// than rejecting an otherwise valid profile.
const getVerifiedCurrentUser = async (): Promise<User> => {
  const userData = await authApiService.getCurrentUser();
  if (!isUserData(userData)) {
    throw new Error('Unable to verify user profile');
  }
  return { ...userData, user_type: userData.user_type ?? 'customer' };
};

const getErrorStatus = (error: unknown): number | undefined => {
  if (!error || typeof error !== 'object') return undefined;

  const candidate = error as {
    status?: unknown;
    response?: { status?: unknown };
  };
  const status =
    typeof candidate.status === 'number'
      ? candidate.status
      : candidate.response?.status;

  return typeof status === 'number' ? status : undefined;
};

// Auth state may only be discarded when the backend rejected it, never because
// of a network or server error.
const isAuthError = (error: unknown): boolean => {
  const status = getErrorStatus(error);
  return status === 401 || status === 403;
};

/**
 * Authentication Provider Component
 * Manages authentication state and provides auth-related functionality
 */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [requires2FA, setRequires2FA] = useState<boolean>(false);
  const [challengeToken, setChallengeToken] = useState<string | null>(null);

  // Restore the session on mount. The access token is never persisted, so a
  // stored refresh token is exchanged for a new access token by the API client
  // interceptor when /me is called.
  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);
      try {
        if (!getRefreshToken()) {
          clearAuthData();
          setIsAuthenticated(false);
          setUser(null);
          return;
        }

        try {
          const userData = await getVerifiedCurrentUser();
          setUser(userData);
          setIsAuthenticated(true);
          // Store user data in localStorage for persistence
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));

          // Broadcast auth state change
          window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
        } catch (initError: unknown) {
          if (isAuthError(initError)) {
            clearAuthData();
            setIsAuthenticated(false);
            setUser(null);
          } else {
            // Network/server error: keep the refresh token so the session can
            // recover on the next request instead of forcing a logout.
            setIsAuthenticated(false);
            setUser(null);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    if (typeof window !== 'undefined') {
      initializeAuth();
    }
  }, []);

  // Listen for storage events (for multi-tab support)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.REFRESH_TOKEN) {
        if (!e.newValue) {
          // Session was cleared in another tab
          clearAuthData();
          setIsAuthenticated(false);
          setUser(null);
        } else if (e.newValue !== e.oldValue) {
          // Another tab has newer tokens: discard any refresh in flight here.
          beginAuthSession();
          // Background refresh: do not flip the global loading flag, which
          // would replace the whole page with a spinner for a no-op sync.
          void refreshUserData(false, { silent: true }).catch(() => undefined);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Keep context state synchronized with auth changes raised by the API client.
  useEffect(() => {
    const handleAuthChange = () => {
      if (!getRefreshToken()) {
        setIsAuthenticated(false);
        setUser(null);
        setError(null);
      }
    };

    window.addEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
  }, []);

  const login = async (username_or_email: string, password: string) => {
    setLoading(true);
    setError(null);

    try {
      const credentials = {
        username_or_email,
        password
      };

      const response = await authApiService.login(credentials);

      // 2FA enabled: no session yet, wait for the challenge to be completed.
      if (response.requires_2fa || response.requires2FA) {
        if (!response.challenge_token) {
          throw new Error('Two-factor challenge token missing');
        }
        setRequires2FA(true);
        setChallengeToken(response.challenge_token);
        return response;
      }

      setRequires2FA(false);
      setChallengeToken(null);

      // If login successful, get user profile
      try {
        const userData = await getVerifiedCurrentUser();
        setUser(userData);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
        window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
        return response;
      } catch (profileError: unknown) {
        // Keep the freshly issued tokens on a network error; discard them only
        // when the backend rejected the session.
        if (isAuthError(profileError)) {
          clearAuthData();
        }
        setUser(null);
        setIsAuthenticated(false);
        throw profileError;
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Complete the 2FA challenge started by login.
  const verify2FA = async (token: string) => {
    if (!challengeToken) {
      throw new Error('No two-factor challenge in progress');
    }

    setLoading(true);
    setError(null);

    try {
      await authApiService.verify2FA(challengeToken, token);

      const userData = await getVerifiedCurrentUser();
      setUser(userData);
      setIsAuthenticated(true);
      // Only leave the challenge form once the session is fully usable.
      setRequires2FA(false);
      setChallengeToken(null);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
    } catch (err: unknown) {
      const status = getErrorStatus(err);
      const errorMessage =
        status === 400 || status === 401 || status === 403
          ? 'Invalid or expired code. Please try again or use a backup code.'
          : err instanceof Error
            ? err.message
            : 'Two-factor verification failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Abandon a pending 2FA challenge and return to the credentials form.
  const cancel2FA = () => {
    setRequires2FA(false);
    setChallengeToken(null);
    setError(null);
  };

  const logout = async () => {
    setLoading(true);

    try {
      // Call logout API if available
      await authApiService.logout();
    } catch {
      // Auth state is cleared below even if the server logout fails.
    } finally {
      // Clear auth data regardless of API success
      clearAuthData();
      setUser(null);
      setIsAuthenticated(false);
      setLoading(false);
    }
  };

  const register = async (userData: RegisterData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await authApiService.register(userData);
      return response;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Registration failed';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const refreshUserData = async (
    forceRefresh = false,
    options: { silent?: boolean } = {}
  ) => {
    // Background callers (cross-tab sync) must not flash the global spinner.
    if (!options.silent) setLoading(true);
    try {
      // If force refresh, clear stored user data first
      if (forceRefresh) {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }

      if (!getRefreshToken()) {
        clearAuthData();
        setIsAuthenticated(false);
        setUser(null);
        return;
      }

      const userData = await getVerifiedCurrentUser();
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));

      // Broadcast auth state change
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
      return userData;
    } catch (err: unknown) {
      // Never use local user data when /me cannot be verified, but keep the
      // session on network errors so it can recover.
      if (isAuthError(err)) {
        clearAuthData();
        setUser(null);
        setIsAuthenticated(false);
      }
      throw err;
    } finally {
      if (!options.silent) setLoading(false);
    }
  };

  const updateUser = async (userData: Partial<User>) => {
    setLoading(true);
    try {
      const updatedUser = await authApiService.updateProfile(userData);
      setUser(updatedUser);
      return updatedUser;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update user';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    logout,
    register,
    refreshUserData,
    updateUser,
    requires2FA,
    verify2FA,
    cancel2FA
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook to use the auth context
 * Ensures the hook is used within an AuthProvider
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
