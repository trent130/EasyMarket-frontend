import { Box, FormControlLabel, Switch } from '@mui/material';
import type { UserSettings } from '@/types/common';
import type { PreferenceKey } from '../_hooks/useAccountSettings';
import { PreferencesFooter } from './PreferencesFooter';

interface NotificationsTabProps {
  settings: UserSettings;
  onPreferenceChange: (setting: PreferenceKey, value: boolean) => void;
  saveError: string | null;
  saving: boolean;
  hasChanges: boolean;
  onSave: () => void;
}

export function NotificationsTab({
  settings,
  onPreferenceChange,
  saveError,
  saving,
  hasChanges,
  onSave,
}: NotificationsTabProps) {
  return (
    <>
      <Box>
        <FormControlLabel
          control={
            <Switch
              checked={settings.email_notifications}
              onChange={(e) => onPreferenceChange('email_notifications', e.target.checked)}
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
              onChange={(e) => onPreferenceChange('push_notifications', e.target.checked)}
            />
          }
          label="Push notifications"
        />
      </Box>
      <PreferencesFooter
        saveError={saveError}
        saving={saving}
        hasChanges={hasChanges}
        onSave={onSave}
      />
    </>
  );
}
