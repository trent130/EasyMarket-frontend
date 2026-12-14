import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
  verify2FA: vi.fn(),
  logout: vi.fn(),
  register: vi.fn(),
  updateProfile: vi.fn(),
  getRefreshToken: vi.fn(),
  clearAuthData: vi.fn(),
  beginAuthSession: vi.fn(),
}));

vi.mock('@/services/api/auth', () => ({
  authApiService: {
    getCurrentUser: mocks.getCurrentUser,
    login: mocks.login,
    verify2FA: mocks.verify2FA,
    logout: mocks.logout,
    register: mocks.register,
    updateProfile: mocks.updateProfile,
  },
}));

vi.mock('@/services/api-client', () => ({
  AUTH_CHANGE_EVENT: 'authChange',
  STORAGE_KEYS: { USER: 'user', REFRESH_TOKEN: 'refresh_token' },
  getRefreshToken: mocks.getRefreshToken,
  clearAuthData: mocks.clearAuthData,
  beginAuthSession: mocks.beginAuthSession,
}));

import { AuthProvider, useAuth } from '../AuthContext';

const profile = {
  id: '1',
  username: 'ada',
  email: 'ada@example.com',
  user_type: 'student',
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
);

const renderAuth = () => renderHook(() => useAuth(), { wrapper });

const settled = async () => {
  const rendered = renderAuth();
  await waitFor(() => expect(rendered.result.current.loading).toBe(false));
  return rendered;
};

// vitest globals are disabled, so RTL cannot auto-register cleanup.
afterEach(cleanup);

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  mocks.getRefreshToken.mockReturnValue(null);
});

describe('session restore', () => {
  it('restores the session from a stored refresh token', async () => {
    mocks.getRefreshToken.mockReturnValue('refresh-1');
    mocks.getCurrentUser.mockResolvedValue(profile);

    const { result } = await settled();

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user?.username).toBe('ada');
    expect(localStorage.getItem('user')).toContain('ada');
  });

  it('defaults a missing user_type to the least-privileged role', async () => {
    mocks.getRefreshToken.mockReturnValue('refresh-1');
    const { user_type: _omitted, ...withoutRole } = profile;
    mocks.getCurrentUser.mockResolvedValue(withoutRole);

    const { result } = await settled();

    expect(result.current.user?.user_type).toBe('customer');
  });

  it('clears auth when the backend rejects the session', async () => {
    mocks.getRefreshToken.mockReturnValue('refresh-1');
    mocks.getCurrentUser.mockRejectedValue({ response: { status: 401 } });

    const { result } = await settled();

    expect(result.current.isAuthenticated).toBe(false);
    expect(mocks.clearAuthData).toHaveBeenCalled();
  });

  it('keeps the refresh token on a transient failure', async () => {
    mocks.getRefreshToken.mockReturnValue('refresh-1');
    mocks.getCurrentUser.mockRejectedValue(new Error('network down'));

    const { result } = await settled();

    expect(result.current.isAuthenticated).toBe(false);
    expect(mocks.clearAuthData).not.toHaveBeenCalled();
  });

  it('rejects a malformed /me payload instead of trusting it', async () => {
    mocks.getRefreshToken.mockReturnValue('refresh-1');
    mocks.getCurrentUser.mockResolvedValue({ id: '1' });

    const { result } = await settled();

    expect(result.current.isAuthenticated).toBe(false);
    expect(mocks.clearAuthData).not.toHaveBeenCalled();
  });

  it('clears auth when no refresh token is stored', async () => {
    const { result } = await settled();

    expect(result.current.isAuthenticated).toBe(false);
    expect(mocks.clearAuthData).toHaveBeenCalled();
    expect(mocks.getCurrentUser).not.toHaveBeenCalled();
  });
});

describe('two-factor login', () => {
  it('holds the challenge instead of starting a session', async () => {
    mocks.login.mockResolvedValue({
      requires_2fa: true,
      challenge_token: 'challenge-1',
    });

    const { result } = await settled();
    await act(async () => {
      await result.current.login('ada', 'secret');
    });

    expect(result.current.requires2FA).toBe(true);
    expect(result.current.isAuthenticated).toBe(false);
    expect(mocks.getCurrentUser).not.toHaveBeenCalled();
  });

  it('rejects a 2FA response without a challenge token', async () => {
    mocks.login.mockResolvedValue({ requires_2fa: true });

    const { result } = await settled();

    await expect(
      act(async () => {
        await result.current.login('ada', 'secret');
      })
    ).rejects.toThrow('Two-factor challenge token missing');
    expect(result.current.requires2FA).toBe(false);
  });

  it('completes the session only after verify2FA succeeds', async () => {
    mocks.login.mockResolvedValue({
      requires_2fa: true,
      challenge_token: 'challenge-1',
    });
    mocks.verify2FA.mockResolvedValue({});
    mocks.getCurrentUser.mockResolvedValue(profile);

    const { result } = await settled();
    await act(async () => {
      await result.current.login('ada', 'secret');
    });
    // The API client stores the rotated refresh token before the challenge
    // completes; without it the authChange broadcast would log us out.
    mocks.getRefreshToken.mockReturnValue('refresh-1');
    await act(async () => {
      await result.current.verify2FA('123456');
    });

    expect(mocks.verify2FA).toHaveBeenCalledWith('challenge-1', '123456');
    expect(result.current.requires2FA).toBe(false);
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user?.username).toBe('ada');
  });

  it('keeps the challenge open when the code is rejected', async () => {
    mocks.login.mockResolvedValue({
      requires_2fa: true,
      challenge_token: 'challenge-1',
    });
    mocks.verify2FA.mockRejectedValue({ response: { status: 401 } });

    const { result } = await settled();
    await act(async () => {
      await result.current.login('ada', 'secret');
    });

    await expect(
      act(async () => {
        await result.current.verify2FA('000000');
      })
    ).rejects.toThrow(/invalid or expired code/i);
    expect(result.current.requires2FA).toBe(true);
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('cancel2FA abandons the challenge', async () => {
    mocks.login.mockResolvedValue({
      requires_2fa: true,
      challenge_token: 'challenge-1',
    });

    const { result } = await settled();
    await act(async () => {
      await result.current.login('ada', 'secret');
    });
    act(() => {
      result.current.cancel2FA();
    });

    expect(result.current.requires2FA).toBe(false);
    await expect(result.current.verify2FA('123456')).rejects.toThrow(
      'No two-factor challenge in progress'
    );
  });
});

describe('logout', () => {
  it('clears local auth even when the server call fails', async () => {
    mocks.logout.mockRejectedValue(new Error('offline'));

    const { result } = await settled();
    await act(async () => {
      await result.current.logout();
    });

    expect(mocks.clearAuthData).toHaveBeenCalled();
    expect(result.current.isAuthenticated).toBe(false);
  });
});
