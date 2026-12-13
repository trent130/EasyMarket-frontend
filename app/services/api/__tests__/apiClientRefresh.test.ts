import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS, clearAuthDataIfRefreshTokenMatches } from '../../api-client';

describe('clearAuthDataIfRefreshTokenMatches', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, 'current-token');
  });

  it('keeps the session when another tab has rotated the refresh token', () => {
    expect(clearAuthDataIfRefreshTokenMatches('stale-token')).toBe(false);
    expect(localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)).toBe('current-token');
  });

  it('clears the session when the rejected token is still the stored one', () => {
    expect(clearAuthDataIfRefreshTokenMatches('current-token')).toBe(true);
    expect(localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)).toBeNull();
  });

  it('clears an already empty session', () => {
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    expect(clearAuthDataIfRefreshTokenMatches(null)).toBe(true);
  });
});
