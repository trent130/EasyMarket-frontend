import { Alert, Box, Button, CircularProgress, Divider } from '@mui/material';

interface PreferencesFooterProps {
  saveError: string | null;
  saving: boolean;
  hasChanges: boolean;
  onSave: () => void;
}

export function PreferencesFooter({
  saveError,
  saving,
  hasChanges,
  onSave,
}: PreferencesFooterProps) {
  return (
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
          onClick={onSave}
          disabled={saving || !hasChanges}
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </Box>
    </Box>
  );
}
