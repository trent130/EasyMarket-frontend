import { describe, expect, it } from 'vitest';
import { pickChangedSettings } from '@/utils/settings';
import type { UserSettings } from '@/types/common';

const base: UserSettings = {
  username: 'student',
  email: 'student@example.com',
  email_notifications: true,
  push_notifications: false,
  dark_mode: false,
  language: 'en',
  currency: 'KES',
  timezone: 'Africa/Nairobi',
  avatar: null,
};

describe('pickChangedSettings', () => {
  it('returns an empty payload when nothing changed', () => {
    expect(pickChangedSettings(base, { ...base })).toEqual({});
  });

  it('returns only the fields that changed', () => {
    expect(
      pickChangedSettings(base, {
        ...base,
        push_notifications: true,
        dark_mode: true,
      })
    ).toEqual({ push_notifications: true, dark_mode: true });
  });

  it('never sends language, currency or timezone', () => {
    expect(
      pickChangedSettings(base, {
        ...base,
        language: 'fr',
        currency: 'USD',
        timezone: 'UTC',
      })
    ).toEqual({});
  });
});
