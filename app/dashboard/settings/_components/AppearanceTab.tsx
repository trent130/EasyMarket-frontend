import { Box, FormControlLabel, Switch, Typography } from '@mui/material';
import type { PreferenceKey } from '../_hooks/useAccountSettings';
import { PreferencesFooter } from './PreferencesFooter';

interface AppearanceTabProps {
  isDarkMode: boolean;
  onPreferenceChange: (setting: PreferenceKey, value: boolean) => void;
  saveError: string | null;
  saving: boolean;
  hasChanges: boolean;
  onSave: () => void;
}

export function AppearanceTab({
  isDarkMode,
  onPreferenceChange,
  saveError,
  saving,
  hasChanges,
  onSave,
}: AppearanceTabProps) {
  return (
    <>
      <Box>
        <FormControlLabel
          control={
            <Switch
              checked={isDarkMode}
              onChange={(e) => onPreferenceChange('dark_mode', e.target.checked)}
            />
          }
          label="Dark mode"
        />
        <Typography variant="caption" color="text.secondary" display="block">
          Applies immediately and is saved to your account.
        </Typography>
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
