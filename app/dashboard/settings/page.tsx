"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';
import { setAuthToken, setRefreshToken } from '@/services/api-client';
import { authApiService, twoFactorApi } from '@/services/api/auth';
import paymentApiService from '@/services/api/payment';
import { ApplicationError } from '@/utils/errorHandling';
import { formatPrice } from '@/lib/utils';
import { pickChangedSettings } from '@/utils/settings';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/dashboards/ErrorState';
import type { UserSettings } from '@/types/common';
import type { Transaction } from '@/types/payment';

interface SessionInfo {
  id: string;
  ip_address: string;
  device: string;
  last_active: string;
  created_at: string;
  is_current: boolean;
}

const ACCOUNT_TAB = 0;
const NOTIFICATIONS_TAB = 1;
const SECURITY_TAB = 2;
const PAYMENT_TAB = 3;
const APPEARANCE_TAB = 4;

const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message ? error.message : fallback;

const formatDateTime = (value: string | undefined | null): string => {
  if (!value) return 'Unknown';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Unknown' : date.toLocaleString();
};

export default function SettingsPage() {
  const { user, refreshUserData } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState(ACCOUNT_TAB);

  // Preferences (notifications + appearance) come from /users/auth/settings/.
  // They stay null until the request succeeds: rendering invented defaults as
  // if they were the user's data is exactly what a failed GET must not do.
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [savedSettings, setSavedSettings] = useState<UserSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Account tab
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Security tab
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

  // Payment tab
  const [transactions, setTransactions] = useState<Transaction[] | null>(null);
  const [transactionsError, setTransactionsError] = useState<string | null>(null);

  const loadedTabs = useRef<Set<number>>(new Set());

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name ?? '');
      setLastName(user.last_name ?? '');
    }
  }, [user]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(null);
      return;
    }
    const url = URL.createObjectURL(avatarFile);
    setAvatarPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await authApiService.getSettings();
      setSettings(data);
      setSavedSettings(data);
    } catch (error) {
      setSettings(null);
      setSavedSettings(null);
      setLoadError(getErrorMessage(error, 'Failed to load settings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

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

  const loadTransactions = useCallback(async () => {
    setTransactionsError(null);
    try {
      setTransactions(await paymentApiService.getTransactions());
    } catch (error) {
      setTransactions(null);
      setTransactionsError(getErrorMessage(error, 'Failed to load transactions.'));
    }
  }, []);

  useEffect(() => {
    if (loadedTabs.current.has(activeTab)) return;
    if (activeTab === SECURITY_TAB) {
      loadedTabs.current.add(activeTab);
      void loadTwoFactorStatus();
      void loadSessions();
    } else if (activeTab === PAYMENT_TAB) {
      loadedTabs.current.add(activeTab);
      void loadTransactions();
    }
  }, [activeTab, loadTwoFactorStatus, loadSessions, loadTransactions]);

  const changedSettings = useMemo(
    () => (settings && savedSettings ? pickChangedSettings(savedSettings, settings) : {}),
    [settings, savedSettings]
  );
  const hasPreferenceChanges = Object.keys(changedSettings).length > 0;

  const isDarkMode = mounted ? resolvedTheme === 'dark' : Boolean(settings?.dark_mode);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    setSaveError(null);
  };

  const handlePreferenceChange = (
    setting: 'email_notifications' | 'push_notifications' | 'dark_mode',
    value: boolean
  ) => {
    setSettings((prev) => (prev ? { ...prev, [setting]: value } : prev));
    if (setting === 'dark_mode') {
      setTheme(value ? 'dark' : 'light');
    }
  };

  const applyAuthTokens = (payload: { access?: string; refresh?: string } | undefined) => {
    if (payload?.access) setAuthToken(payload.access);
    if (payload?.refresh) setRefreshToken(payload.refresh);
  };

  const handleSavePreferences = async () => {
    if (!hasPreferenceChanges) return;
    setSaving(true);
    setSaveError(null);
    try {
      const updated = await authApiService.updateSettings(changedSettings);
      setSettings(updated);
      setSavedSettings(updated);
      toast.success('Settings saved');
    } catch (error) {
      setSaveError(getErrorMessage(error, 'Failed to save settings.'));
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) setAvatarFile(file);
    // Allow picking the same file again after a failed save.
    event.target.value = '';
  };

  const profileDirty =
    Boolean(avatarFile) ||
    firstName !== (user?.first_name ?? '') ||
    lastName !== (user?.last_name ?? '');

  const handleProfileSave = async () => {
    setProfileSaving(true);
    setProfileError(null);
    try {
      if (
        firstName !== (user?.first_name ?? '') ||
        lastName !== (user?.last_name ?? '')
      ) {
        await authApiService.updateProfile({ first_name: firstName, last_name: lastName });
      }
      if (avatarFile) {
        const updated = await authApiService.updateSettings({ avatar: avatarFile });
        // Keep unsaved preference edits in the draft; only the avatar changed.
        setSettings((prev) => (prev ? { ...prev, avatar: updated.avatar } : updated));
        setSavedSettings((prev) => (prev ? { ...prev, avatar: updated.avatar } : updated));
        setAvatarFile(null);
      }
      // Keep the header/avatar in the auth context in sync with the server.
      await refreshUserData();
      toast.success('Profile updated');
    } catch (error) {
      setProfileError(getErrorMessage(error, 'Failed to update profile.'));
    } finally {
      setProfileSaving(false);
    }
  };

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

  if (loading) {
    return (
      <Box className="card-surface" sx={{ p: 3 }}>
        <LoadingState
          variant="skeleton"
          count={6}
          className="flex-col"
          aria-label="Loading settings"
        />
      </Box>
    );
  }

  if (loadError || !settings) {
    return (
      <Box className="card-surface" sx={{ p: 3 }}>
        <ErrorState
          title="Could not load your settings"
          message={loadError ?? 'Please try again.'}
          onRetry={() => void loadSettings()}
        />
      </Box>
    );
  }

  const avatarUrl = avatarPreview ?? settings.avatar ?? user?.avatar ?? undefined;
  const avatarInitials = `${firstName.charAt(0)}${lastName.charAt(0)}`.trim() ||
    (user?.username?.charAt(0).toUpperCase() ?? '?');

  const preferencesFooter = (
    <Box>
      <Divider sx={{ my: 2 }} />
      {saveError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {saveError}
        </Alert>
      )}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="contained"
          onClick={() => void handleSavePreferences()}
          disabled={saving || !hasPreferenceChanges}
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box className="card-surface" sx={{ p: 3 }}>
        <Typography variant="overline" color="text.secondary">
          Preferences
        </Typography>
        <Typography variant="h6" component="h2" sx={{ fontWeight: 600, mt: 1 }}>
          Settings
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Manage your profile, security, notifications and appearance.
        </Typography>
      </Box>

      <Card className="card-surface">
        <CardContent>
          <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }} variant="scrollable">
            <Tab label="Account" />
            <Tab label="Notifications" />
            <Tab label="Security" />
            <Tab label="Payment" />
            <Tab label="Appearance" />
          </Tabs>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {activeTab === ACCOUNT_TAB && (
              <>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar src={avatarUrl} sx={{ width: 64, height: 64 }}>
                    {avatarInitials}
                  </Avatar>
                  <Box>
                    <Button variant="outlined" component="label" disabled={profileSaving}>
                      Upload photo
                      <input hidden type="file" accept="image/*" onChange={handleAvatarChange} />
                    </Button>
                    {avatarFile && (
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                        {avatarFile.name}
                      </Typography>
                    )}
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                  <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
                    <TextField
                      fullWidth
                      label="First name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      disabled={profileSaving}
                    />
                  </Box>
                  <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
                    <TextField
                      fullWidth
                      label="Last name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      disabled={profileSaving}
                    />
                  </Box>
                  <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
                    <TextField
                      fullWidth
                      label="Username"
                      value={user?.username ?? settings.username}
                      disabled
                      helperText="Usernames are read-only here."
                    />
                  </Box>
                  <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
                    <TextField
                      fullWidth
                      label="Email"
                      value={user?.email ?? settings.email}
                      disabled
                      helperText="Contact support to change your email."
                    />
                  </Box>
                </Box>

                {profileError && <Alert severity="error">{profileError}</Alert>}

                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant="contained"
                    onClick={() => void handleProfileSave()}
                    disabled={profileSaving || !profileDirty}
                    startIcon={profileSaving ? <CircularProgress size={16} color="inherit" /> : undefined}
                  >
                    {profileSaving ? 'Saving…' : 'Save profile'}
                  </Button>
                </Box>
              </>
            )}

            {activeTab === NOTIFICATIONS_TAB && (
              <>
                <Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.email_notifications}
                        onChange={(e) => handlePreferenceChange('email_notifications', e.target.checked)}
                      />
                    }
                    label="Email notifications"
                  />
                </Box>
                <Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.push_notifications}
                        onChange={(e) => handlePreferenceChange('push_notifications', e.target.checked)}
                      />
                    }
                    label="Push notifications"
                  />
                </Box>
                {preferencesFooter}
              </>
            )}

            {activeTab === SECURITY_TAB && (
              <>
                <Box>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Two-factor authentication
                  </Typography>
                  {twoFactorLoading ? (
                    <CircularProgress size={20} />
                  ) : twoFactorError ? (
                    <Alert
                      severity="error"
                      action={
                        <Button color="inherit" size="small" onClick={() => void loadTwoFactorStatus()}>
                          Retry
                        </Button>
                      }
                    >
                      {twoFactorError}
                    </Alert>
                  ) : twoFactorEnabled ? (
                    <Stack spacing={2}>
                      <Alert severity="success">Two-factor authentication is enabled.</Alert>
                      <Typography variant="body2" color="text.secondary">
                        Enter a code from your authenticator app to disable it.
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <TextField
                          label="6-digit code"
                          value={disableCode}
                          onChange={(e) => setDisableCode(e.target.value)}
                          disabled={disabling2FA}
                          inputProps={{ inputMode: 'numeric', maxLength: 6 }}
                          sx={{ maxWidth: 200 }}
                        />
                        <Button
                          variant="outlined"
                          color="error"
                          onClick={() => void handleDisable2FA()}
                          disabled={disabling2FA}
                          startIcon={disabling2FA ? <CircularProgress size={16} color="inherit" /> : undefined}
                        >
                          {disabling2FA ? 'Disabling…' : 'Disable 2FA'}
                        </Button>
                      </Box>
                      {disableError && <Alert severity="error">{disableError}</Alert>}
                    </Stack>
                  ) : (
                    <Stack spacing={2} alignItems="flex-start">
                      <Alert severity="info">Two-factor authentication is not enabled.</Alert>
                      <Button variant="contained" component={Link} href="/auth/enable-2fa">
                        Enable 2FA
                      </Button>
                    </Stack>
                  )}
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Change password
                  </Typography>
                  <Stack spacing={2} sx={{ maxWidth: 420 }}>
                    <TextField
                      type="password"
                      label="Current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      disabled={changingPassword}
                      autoComplete="current-password"
                    />
                    <TextField
                      type="password"
                      label="New password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      disabled={changingPassword}
                      autoComplete="new-password"
                    />
                    <TextField
                      type="password"
                      label="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={changingPassword}
                      autoComplete="new-password"
                    />
                    {passwordError && <Alert severity="error">{passwordError}</Alert>}
                    <Box>
                      <Button
                        variant="contained"
                        onClick={() => void handleChangePassword()}
                        disabled={
                          changingPassword ||
                          !currentPassword ||
                          !newPassword ||
                          !confirmPassword
                        }
                        startIcon={changingPassword ? <CircularProgress size={16} color="inherit" /> : undefined}
                      >
                        {changingPassword ? 'Changing…' : 'Change password'}
                      </Button>
                    </Box>
                  </Stack>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Active sessions
                  </Typography>
                  {sessionsError && (
                    <Alert
                      severity="error"
                      sx={{ mb: 2 }}
                      action={
                        <Button color="inherit" size="small" onClick={() => void loadSessions()}>
                          Retry
                        </Button>
                      }
                    >
                      {sessionsError}
                    </Alert>
                  )}
                  {sessions === null ? (
                    !sessionsError && <CircularProgress size={20} />
                  ) : sessions.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No active sessions.
                    </Typography>
                  ) : (
                    <Stack spacing={1.5}>
                      {sessions.map((session) => (
                        <Box
                          key={session.id}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            p: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 2,
                          }}
                        >
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body2" noWrap title={session.device}>
                              {session.device}
                              {session.is_current ? ' · Current session' : ''}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              {session.ip_address} · Last active {formatDateTime(session.last_active)}
                            </Typography>
                          </Box>
                          {!session.is_current && (
                            <Button
                              size="small"
                              color="error"
                              onClick={() => void handleTerminateSession(session.id)}
                              disabled={terminatingSessionId === session.id}
                            >
                              {terminatingSessionId === session.id ? 'Ending…' : 'Terminate'}
                            </Button>
                          )}
                        </Box>
                      ))}
                    </Stack>
                  )}
                </Box>
              </>
            )}

            {activeTab === PAYMENT_TAB && (
              <>
                <Box>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Payment methods
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    No saved payment methods. Checkout payments are made with M-Pesa.
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Recent transactions
                  </Typography>
                  {transactionsError && (
                    <Alert
                      severity="error"
                      sx={{ mb: 2 }}
                      action={
                        <Button color="inherit" size="small" onClick={() => void loadTransactions()}>
                          Retry
                        </Button>
                      }
                    >
                      {transactionsError}
                    </Alert>
                  )}
                  {transactions === null ? (
                    !transactionsError && <CircularProgress size={20} />
                  ) : transactions.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No transactions yet.
                    </Typography>
                  ) : (
                    <Stack spacing={1.5}>
                      {transactions.slice(0, 5).map((transaction) => (
                        <Box
                          key={transaction.id}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            p: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 2,
                          }}
                        >
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body2" noWrap title={transaction.transaction_id}>
                              {transaction.description || transaction.transaction_id}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              {formatDateTime(transaction.timestamp)} ·{' '}
                              {transaction.status_display ?? transaction.status}
                            </Typography>
                          </Box>
                          <Typography variant="body2" fontWeight={600}>
                            {formatPrice(Number(transaction.amount))}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  )}
                </Box>
              </>
            )}

            {activeTab === APPEARANCE_TAB && (
              <>
                <Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={isDarkMode}
                        onChange={(e) => handlePreferenceChange('dark_mode', e.target.checked)}
                      />
                    }
                    label="Dark mode"
                  />
                  <Typography variant="caption" color="text.secondary" display="block">
                    Applies immediately and is saved to your account.
                  </Typography>
                </Box>
                {preferencesFooter}
              </>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
