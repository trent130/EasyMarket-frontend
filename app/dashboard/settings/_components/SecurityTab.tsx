import Link from 'next/link';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ui/error-state';
import { formatDateTime } from '../_lib/settings';
import type { SecuritySettings } from '../_hooks/useSecuritySettings';

interface SecurityTabProps {
  security: SecuritySettings;
}

export function SecurityTab({ security }: SecurityTabProps) {
  const {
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
  } = security;

  return (
    <>
      <Box>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          Two-factor authentication
        </Typography>
        {twoFactorLoading ? (
          <LoadingState size="sm" className="justify-start" />
        ) : twoFactorError ? (
          <ErrorState message={twoFactorError} onRetry={() => void loadTwoFactorStatus()} />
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
          <Box sx={{ mb: 2 }}>
            <ErrorState message={sessionsError} onRetry={() => void loadSessions()} />
          </Box>
        )}
        {sessions === null ? (
          !sessionsError && <LoadingState size="sm" className="justify-start" />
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
  );
}
