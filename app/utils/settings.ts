import type { UpdateSettingsData, UserSettings } from '@/types/common';

/**
 * Builds the PATCH payload for the settings endpoint from the fields the
 * settings page actually edits.
 *
 * Only fields that differ from the last saved response are included: a failed
 * GET leaves the page without any settings to save, and untouched fields must
 * never be written back with a guessed value (the old UTC timezone fallback
 * could overwrite the stored timezone). `language`, `currency` and `timezone`
 * are intentionally never sent - the page has no controls for them.
 */
export const pickChangedSettings = (
  saved: UserSettings,
  next: UserSettings
): UpdateSettingsData => {
  const changes: UpdateSettingsData = {};

  if (saved.email_notifications !== next.email_notifications) {
    changes.email_notifications = next.email_notifications;
  }
  if (saved.push_notifications !== next.push_notifications) {
    changes.push_notifications = next.push_notifications;
  }
  if (saved.dark_mode !== next.dark_mode) {
    changes.dark_mode = next.dark_mode;
  }

  return changes;
};
