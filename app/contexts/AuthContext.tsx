"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthContextType, User, RegisterData } from '@/types/api';
import { STORAGE_KEYS, setAuthToken, clearAuthData } from '@/services/api-client';
import { authApiService } from '@/services/api/auth';

// Create context with default values
const AuthContext = createContext<AuthContextType | undefined>(undefined);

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
        console.log('AuthContext: Initializing auth, token exists:', !!token);

        if (token) {
          // Set the token in the API client
          setAuthToken(token);

          // Try to get user data to validate the token
          try {
            const response = await authApiService.getCurrentUser();
            console.log('AuthContext: Raw response from API:', response);
            // Extract user data from response.user if it exists, otherwise use response directly
            const userData = (response as any).user || response;
            console.log('AuthContext: Extracted user data:', userData);
            setUser(userData);
            setIsAuthenticated(true);
            // Store user data in localStorage for persistence
            localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
            console.log('AuthContext: Auth initialized with fresh user data', { userType: userData?.user_type, username: userData?.username });

            // Broadcast auth state change
            window.dispatchEvent(new Event('authChange'));
          } catch (profileError) {
            console.error('AuthContext: Failed to fetch profile, checking token validity:', profileError);

            // If we can't get the profile, check if the token is still valid
            try {
              const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
              if (storedUser) {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                setIsAuthenticated(true);
                console.log('AuthContext: Using stored user data');
              } else {
                // If no stored user, try to fetch profile with token
                try {
                  const userResponse = await authApiService.getCurrentUser();
                  const userData = (userResponse as any).user || userResponse;
                  setUser(userData);
                  setIsAuthenticated(true);
                  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
                  console.log('AuthContext: Fetched user profile with existing token');
                } catch {
                  console.log('AuthContext: Failed to fetch profile, token may be invalid');
                  throw new Error('Invalid token');
                }
              }
            } catch (tokenError) {
              console.error('AuthContext: Token validation failed:', tokenError);
              clearAuthData();
              setIsAuthenticated(false);
              setUser(null);
            }
          }
        } else {
          console.log('AuthContext: No token found, user is not authenticated');
          clearAuthData();
          setIsAuthenticated(false);
          setUser(null);
        }
      } catch (err) {
        console.error('AuthContext: Failed to initialize auth:', err);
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
          setIsAuthenticated(false);
          setUser(null);
        } else if (e.newValue !== e.oldValue) {
          // Token was changed, refresh user data
          refreshUserData();
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const login = async (username_or_email: string, password: string) => {
    setLoading(true);
    setError(null);

    try {
      console.log('AuthContext: Attempting login with:', username_or_email);

      const credentials = {
        username_or_email,
        password
      };

      const response = await authApiService.login(credentials);
      console.log('AuthContext: Login successful, fetching user profile');

      // If login successful, get user profile
      try {
        const userResponse = await authApiService.getCurrentUser();
        console.log('AuthContext: User profile fetched:', userResponse);
        // Extract user data from response.user if it exists, otherwise use response directly
        const userData = (userResponse as any).user || userResponse;
        console.log('AuthContext: Extracted user data from login:', userData);
        setUser(userData);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
        window.dispatchEvent(new Event('authChange'));
        return response;
      } catch (profileError: unknown) {
        console.error('AuthContext: Failed to fetch profile:', profileError);
        // If we can't get the profile but have a token, create a minimal user object
        const minimalUser: User = {
          id: response.user_id || '',
          username: response.email || 'user',
          email: response.email || '',
          user_type: 'customer',
          first_name: '',
          last_name: '',
          token: response.access || response.token || '',
          phone: 0,
          address: ''
        };
        setUser(minimalUser);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(minimalUser));
        return response;
      }
    } catch (err: unknown) {
      console.error('AuthContext: Login failed:', err);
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
    } catch (err) {
      console.error('Logout API error:', err);
    } finally {
      // Clear auth data regardless of API success
      clearAuthData();
      setUser(null);
      setIsAuthenticated(false);
      setLoading(false);

      // Broadcast auth state change
      window.dispatchEvent(new Event('authChange'));
    }
  };

  const register = async (userData: RegisterData) => {
    setLoading(true);
    setError(null);

    try {
      console.log('AuthContext register - calling API with:', userData);
      const response = await authApiService.register(userData);
      console.log('AuthContext register - received response:', response);
      return response;
    } catch (err: unknown) {
      console.error('AuthContext register - error:', err);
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
      console.log('AuthContext: Refreshing user data...', { forceRefresh });
      
      // If force refresh, clear stored user data first
      if (forceRefresh) {
        localStorage.removeItem(STORAGE_KEYS.USER);
        console.log('AuthContext: Cleared stored user data for force refresh');
      }
      
      // Check if we have a token in localStorage
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);

      if (!token) {
        console.log('AuthContext: No token found during refresh');
        clearAuthData();
        setIsAuthenticated(false);
        setUser(null);
        return;
      }

      // Set the token in the API client
      setAuthToken(token);

          // Try to get user profile
          const response = await authApiService.getCurrentUser();
          console.log('AuthContext: Raw response from refreshUserData:', response);
          // Extract user data from response.user if it exists, otherwise use response directly
          const userData = (response as any).user || response;
          console.log('AuthContext: Extracted user data from refreshUserData:', userData);
          setUser(userData);
          setIsAuthenticated(true);
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
          console.log('AuthContext: User data refreshed successfully', { userType: userData?.user_type, username: userData?.username });

      // Broadcast auth state change
      window.dispatchEvent(new Event('authChange'));
      return userData;
    } catch (err: unknown) {
      console.error('AuthContext: Failed to refresh user data:', err);

      // Only try to use stored user data if not forcing refresh
      if (!forceRefresh) {
        try {
          const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
          if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            setIsAuthenticated(true);
            console.log('AuthContext: Using stored user data during refresh');
            return parsedUser;
          }
        } catch (storageErr) {
          console.error('AuthContext: Failed to parse stored user data:', storageErr);
        }
      }

      // If we get here, authentication has failed
      if (err && typeof err === 'object' && 'status' in err && err.status === 401) {
        // Token is invalid, clear auth data
        clearAuthData();
        setUser(null);
        setIsAuthenticated(false);
      }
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