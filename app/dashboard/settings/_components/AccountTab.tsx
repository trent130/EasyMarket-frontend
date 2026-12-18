import { Alert, Avatar, Box, Button, CircularProgress, TextField, Typography } from '@mui/material';
import type { AccountSettings } from '../_hooks/useAccountSettings';

interface AccountTabProps {
  account: AccountSettings;
  avatarUrl?: string;
  avatarInitials: string;
  username: string;
  email: string;
}

export function AccountTab({
  account,
  avatarUrl,
  avatarInitials,
  username,
  email,
}: AccountTabProps) {
  const {
    firstName,
    lastName,
    avatarFile,
    profileSaving,
    profileError,
    profileDirty,
    setFirstName,
    setLastName,
    handleAvatarChange,
    handleProfileSave,
  } = account;

  return (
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
            value={username}
            disabled
            helperText="Usernames are read-only here."
          />
        </Box>
        <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
          <TextField
            fullWidth
            label="Email"
            value={email}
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
  );
}
