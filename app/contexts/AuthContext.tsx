"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthContextType, User, RegisterData } from '@/types/api';
import {
  AUTH_CHANGE_EVENT,
  STORAGE_KEYS,
  setAuthToken,
  clearAuthData,
} from '@/services/api-client';
import { authApiService } from '@/services/api/auth';

// Create context with default values
const AuthContext = createContext<AuthContextType | undefined>(undefined);

const isUserData = (value: unknown): value is User => {
  if (!value || typeof value !== 'object') return false;

  const candidate = value as Partial<User>;
  return (
    (typeof candidate.id === 'string' || typeof candidate.id === 'number') &&
    typeof candidate.username === 'string' &&
    typeof candidate.email === 'string' &&
    ['admin', 'customer', 'student'].includes(candidate.user_type || '')
  );
};

const getVerifiedCurrentUser = async (): Promise<User> => {
  const userData = await authApiService.getCurrentUser();
  if (!isUserData(userData)) {
    throw new Error('Unable to verify user profile');
  }
  return userData;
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

  // Initialize auth state from localStorage on mount
  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);
      try {
        // Check if we have a token in localStorage
        const token = localStorage.getItem(STORAGE_KEYS.TOKEN);

        if (token) {
          // Set the token in the API client
          setAuthToken(token);

          try {
            const userData = await getVerifiedCurrentUser();
            setUser(userData);
            setIsAuthenticated(true);
            // Store user data in localStorage for persistence
            localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));

            // Broadcast auth state change
            window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
          } catch {
            // A token is not sufficient to establish an authenticated state.
            clearAuthData();
            setIsAuthenticated(false);
            setUser(null);
          }
        } else {
          clearAuthData();
          setIsAuthenticated(false);
          setUser(null);
        }
      } catch {
        // Clear invalid auth data
        clearAuthData();
        setIsAuthenticated(false);
        setUser(null);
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
      if (e.key === STORAGE_KEYS.TOKEN) {
        if (!e.newValue) {
          // Token was removed
          clearAuthData();
          setIsAuthenticated(false);
          setUser(null);
        } else if (e.newValue !== e.oldValue) {
          // Token was changed, refresh user data
          void refreshUserData().catch(() => undefined);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Keep context state synchronized with auth changes raised by the API client.
  useEffect(() => {
    const handleAuthChange = () => {
      if (!localStorage.getItem(STORAGE_KEYS.TOKEN)) {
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

      // If login successful, get user profile
      try {
        const userData = await getVerifiedCurrentUser();
        setUser(userData);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
        window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
        return response;
      } catch (profileError: unknown) {
        clearAuthData();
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

  const refreshUserData = async (forceRefresh = false) => {
    setLoading(true);
    try {
      // If force refresh, clear stored user data first
      if (forceRefresh) {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
      
      // Check if we have a token in localStorage
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);

      if (!token) {
        clearAuthData();
        setIsAuthenticated(false);
        setUser(null);
        return;
      }

      // Set the token in the API client
      setAuthToken(token);

      const userData = await getVerifiedCurrentUser();
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));

      // Broadcast auth state change
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
      return userData;
    } catch (err: unknown) {
      // Never use local user data when /me cannot be verified.
      clearAuthData();
      setUser(null);
      setIsAuthenticated(false);
      throw err;
    } finally {
      setLoading(false);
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
    requires2FA: false, // Default value for requires2FA
    verify2FA: async () => {} // Empty implementation for verify2FA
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
