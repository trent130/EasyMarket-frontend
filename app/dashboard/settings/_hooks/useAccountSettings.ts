'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { authApiService } from '@/services/api/auth';
import { pickChangedSettings } from '@/utils/settings';
import type { UserSettings } from '@/types/common';
import { getErrorMessage } from '../_lib/settings';

export type PreferenceKey = 'email_notifications' | 'push_notifications' | 'dark_mode';

export type AccountSettings = ReturnType<typeof useAccountSettings>;

export function useAccountSettings() {
  const { user, refreshUserData } = useAuth();
  const { setTheme } = useTheme();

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

  // The stored account preference is the single source of truth for dark
  // mode; keep the applied next-themes value in sync with it instead of
  // reading the active theme back into the switch.
  const storedDarkMode = settings?.dark_mode;
  useEffect(() => {
    if (storedDarkMode === undefined) return;
    setTheme(storedDarkMode ? 'dark' : 'light');
  }, [storedDarkMode, setTheme]);

  const changedSettings = useMemo(
    () => (settings && savedSettings ? pickChangedSettings(savedSettings, settings) : {}),
    [settings, savedSettings]
  );
  const hasPreferenceChanges = Object.keys(changedSettings).length > 0;

  const isDarkMode = Boolean(settings?.dark_mode);

  const handlePreferenceChange = (setting: PreferenceKey, value: boolean) => {
    setSettings((prev) => (prev ? { ...prev, [setting]: value } : prev));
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

  const clearSaveError = useCallback(() => setSaveError(null), []);

  return {
    user,
    loading,
    loadError,
    settings,
    saving,
    saveError,
    clearSaveError,
    loadSettings,
    hasPreferenceChanges,
    isDarkMode,
    handlePreferenceChange,
    handleSavePreferences,
    firstName,
    lastName,
    setFirstName,
    setLastName,
    avatarFile,
    avatarPreview,
    profileSaving,
    profileError,
    profileDirty,
    handleAvatarChange,
    handleProfileSave,
  };
}
