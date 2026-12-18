'use client';

import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { setAuthToken, setRefreshToken } from '@/services/api-client';
import { authApiService, twoFactorApi } from '@/services/api/auth';
import { ApplicationError } from '@/utils/errorHandling';
import { getErrorMessage, type SessionInfo } from '../_lib/settings';

export type SecuritySettings = ReturnType<typeof useSecuritySettings>;

const applyAuthTokens = (payload: { access?: string; refresh?: string } | undefined) => {
  if (payload?.access) setAuthToken(payload.access);
  if (payload?.refresh) setRefreshToken(payload.refresh);
};

export function useSecuritySettings() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState<boolean | null>(null);
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);
  const [twoFactorError, setTwoFactorError] = useState<string | null>(null);
  const [disableCode, setDisableCode] = useState('');
  const [disabling2FA, setDisabling2FA] = useState(false);
  const [disableError, setDisableError] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [sessions, setSessions] = useState<SessionInfo[] | null>(null);
  const [sessionsError, setSessionsError] = useState<string | null>(null);
  const [terminatingSessionId, setTerminatingSessionId] = useState<string | null>(null);

  const loadTwoFactorStatus = useCallback(async () => {
    setTwoFactorLoading(true);
    setTwoFactorError(null);
    try {
      const status = await twoFactorApi.getStatus();
      setTwoFactorEnabled(Boolean(status?.two_factor_enabled));
    } catch (error) {
      setTwoFactorEnabled(null);
      setTwoFactorError(
        error instanceof ApplicationError && error.status === 404
          ? 'Two-factor authentication is not available for this account.'
          : getErrorMessage(error, 'Failed to load two-factor status.')
      );
    } finally {
      setTwoFactorLoading(false);
    }
  }, []);

  const loadSessions = useCallback(async () => {
    setSessionsError(null);
    try {
      setSessions(await authApiService.getSessions());
    } catch (error) {
      setSessions(null);
      setSessionsError(getErrorMessage(error, 'Failed to load active sessions.'));
    }
  }, []);

  const handleDisable2FA = async () => {
    const token = disableCode.trim();
    if (!/^\d{6}$/.test(token)) {
      setDisableError('Enter the 6-digit code from your authenticator app.');
      return;
    }
    setDisabling2FA(true);
    setDisableError(null);
    try {
      const response = await twoFactorApi.disable(token);
      applyAuthTokens(response);
      setTwoFactorEnabled(false);
      setDisableCode('');
      toast.success('Two-factor authentication disabled');
      void loadSessions();
    } catch (error) {
      setDisableError(getErrorMessage(error, 'Failed to disable two-factor authentication.'));
    } finally {
      setDisabling2FA(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      setPasswordError('The new passwords do not match.');
      return;
    }
    setChangingPassword(true);
    setPasswordError(null);
    try {
      const response = await authApiService.changePassword(
        currentPassword,
        newPassword,
        confirmPassword
      );
      applyAuthTokens(response);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password changed');
      void loadSessions();
    } catch (error) {
      setPasswordError(getErrorMessage(error, 'Failed to change password.'));
    } finally {
      setChangingPassword(false);
    }
  };

  const handleTerminateSession = async (sessionId: string) => {
    setTerminatingSessionId(sessionId);
    setSessionsError(null);
    try {
      await authApiService.terminateSession(sessionId);
      toast.success('Session terminated');
      await loadSessions();
    } catch (error) {
      setSessionsError(getErrorMessage(error, 'Failed to terminate session.'));
    } finally {
      setTerminatingSessionId(null);
    }
  };

  return {
    twoFactorEnabled,
    twoFactorLoading,
    twoFactorError,
    disableCode,
    setDisableCode,
    disabling2FA,
    disableError,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    changingPassword,
    passwordError,
    sessions,
    sessionsError,
    terminatingSessionId,
    loadTwoFactorStatus,
    loadSessions,
    handleDisable2FA,
    handleChangePassword,
    handleTerminateSession,
  };
}
