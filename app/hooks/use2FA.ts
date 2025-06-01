import { useState } from 'react';
import { TwoFactorAuthResponse, TwoFactorStatusResponse, TwoFactorVerifyResponse } from '@/types/api';
import { useAuth } from '@/contexts/AuthContext';
import { twoFactorApi } from '@/services/api/auth';
// import { access } from 'fs';

/**
 * Custom hook for managing 2FA functionality
 */
export const use2FA = () => {
  const { refreshUserData } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);

  /**
   * Get current 2FA status
   */
  const getStatus = async (): Promise<TwoFactorStatusResponse> => {
    setLoading(true);
    setError(null);

    try {
      const response = await twoFactorApi.getStatus();
      setIs2FAEnabled(response.isEnabled);
      return response;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get 2FA status';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Enable 2FA for the current user
   */
  const enable2FA = async (): Promise<TwoFactorAuthResponse> => {
    setLoading(true);
    setError(null);

    try {
      const response = await twoFactorApi.enable();
      setQrCode(response.qrCodeUrl);
      setSecret(response.secret);
      return response;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to enable 2FA';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Verify 2FA setup with a token
   */
  const verifySetup = async (token: string, access: string): Promise<TwoFactorVerifyResponse> => {
    setLoading(true);
    setError(null);

    try {
      const response = await twoFactorApi.verify(token, access);
      if (response.success) {
        setIs2FAEnabled(true);
        // Refresh user data to update 2FA status
        await refreshUserData();
      }
      return response;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to verify 2FA setup';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Disable 2FA for the current user
   */
  const disable2FA = async (token: string): Promise<TwoFactorVerifyResponse> => {
    setLoading(true);
    setError(null);

    try {
      const response = await twoFactorApi.disable(token);
      if (response.success) {
        setIs2FAEnabled(false);
        setQrCode(null);
        setSecret(null);
        // Refresh user data to update 2FA status
        await refreshUserData();
      }
      return response;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to disable 2FA';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Validate a 2FA token during login
   */
  const validateToken = async (token: string): Promise<TwoFactorVerifyResponse> => {
    setLoading(true);
    setError(null);

    try {
      const response = await twoFactorApi.validateToken(token);
      return response;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Invalid 2FA token';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    qrCode,
    secret,
    is2FAEnabled,
    getStatus,
    enable2FA,
    verifySetup,
    disable2FA,
    validateToken
  };
};

export default use2FA;
