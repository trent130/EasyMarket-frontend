import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  user: { id: '1', user_type: 'admin', first_name: 'Ada', last_name: 'Admin' },
  refreshUserData: vi.fn(),
  getSettings: vi.fn(),
  getSessions: vi.fn(),
  getStatus: vi.fn(),
  disable2fa: vi.fn(),
  getTransactions: vi.fn(),
  setAuthToken: vi.fn(),
  setRefreshToken: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock('next-themes', () => ({
  useTheme: () => ({ resolvedTheme: 'light', setTheme: vi.fn() }),
}));

vi.mock('sonner', () => ({
  toast: { success: mocks.toastSuccess, error: mocks.toastError },
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: mocks.user, refreshUserData: mocks.refreshUserData }),
}));

vi.mock('@/services/api-client', () => ({
  setAuthToken: mocks.setAuthToken,
  setRefreshToken: mocks.setRefreshToken,
}));

vi.mock('@/services/api/auth', () => ({
  authApiService: {
    getSettings: mocks.getSettings,
    getSessions: mocks.getSessions,
    changePassword: vi.fn(),
  },
  twoFactorApi: {
    getStatus: mocks.getStatus,
    disable: mocks.disable2fa,
  },
}));

vi.mock('@/services/api/payment', () => ({
  default: { getTransactions: mocks.getTransactions },
}));

import SettingsPage from '../page';

const settings = {
  email_notifications: true,
  push_notifications: false,
  dark_mode: false,
  language: 'en',
  currency: 'KES',
  timezone: 'Africa/Nairobi',
};

// vitest globals are disabled, so RTL cannot auto-register cleanup.
afterEach(cleanup);

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getSettings.mockResolvedValue(settings);
  mocks.getSessions.mockResolvedValue([]);
  mocks.getTransactions.mockResolvedValue([]);
});

describe.each(['admin', 'customer', 'student'])('role %s', (role) => {
  beforeEach(() => {
    mocks.user = { id: '1', user_type: role, first_name: 'Ada', last_name: 'User' };
  });

  it('shows an enabled 2FA status from the API', async () => {
    mocks.getStatus.mockResolvedValue({ two_factor_enabled: true });

    render(<SettingsPage />);
    fireEvent.click(await screen.findByRole('tab', { name: 'Security' }));

    expect(
      await screen.findByText('Two-factor authentication is enabled.')
    ).toBeTruthy();
    expect(mocks.getStatus).toHaveBeenCalledTimes(1);
  });

  it('offers the enable link when 2FA is disabled', async () => {
    mocks.getStatus.mockResolvedValue({ two_factor_enabled: false });

    render(<SettingsPage />);
    fireEvent.click(await screen.findByRole('tab', { name: 'Security' }));

    expect(
      await screen.findByText('Two-factor authentication is not enabled.')
    ).toBeTruthy();
    const link = screen.getByRole('link', { name: 'Enable 2FA' });
    expect(link.getAttribute('href')).toBe('/auth/enable-2fa');
  });

  it('does not show a role error when the status endpoint answers', async () => {
    mocks.getStatus.mockResolvedValue({ two_factor_enabled: false });

    render(<SettingsPage />);
    fireEvent.click(await screen.findByRole('tab', { name: 'Security' }));

    await waitFor(() => expect(mocks.getStatus).toHaveBeenCalled());
    expect(
      screen.queryByText('Two-factor authentication is not available for this account.')
    ).toBeNull();
  });
});
