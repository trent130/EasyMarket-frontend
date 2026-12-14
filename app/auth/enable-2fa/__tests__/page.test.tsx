import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  auth: {
    loading: false,
    user: null as null | { id: string; user_type: string; email: string },
  },
  enable: vi.fn(),
  verify: vi.fn(),
  beginAuthSession: vi.fn(),
  setAuthToken: vi.fn(),
  setRefreshToken: vi.fn(),
  toDataURL: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));

vi.mock('qrcode', () => ({
  default: { toDataURL: mocks.toDataURL },
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mocks.auth,
}));

vi.mock('@/services/api/auth', () => ({
  twoFactorApi: {
    enable: mocks.enable,
    verify: mocks.verify,
  },
}));

vi.mock('@/services/api-client', () => ({
  beginAuthSession: mocks.beginAuthSession,
  setAuthToken: mocks.setAuthToken,
  setRefreshToken: mocks.setRefreshToken,
}));

import Enable2FA from '../page';

// vitest globals are disabled, so RTL cannot auto-register cleanup.
afterEach(cleanup);

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.loading = false;
  mocks.auth.user = null;
  mocks.toDataURL.mockResolvedValue('data:image/png;base64,qr');
});

describe.each(['admin', 'customer', 'student'])('role %s', (role) => {
  beforeEach(() => {
    mocks.auth.user = { id: '1', user_type: role, email: `${role}@example.com` };
  });

  it('can start 2FA setup', async () => {
    mocks.enable.mockResolvedValue({
      secret: 'JBSWY3DPEHPK3PXP',
      qr_code_url: 'otpauth://totp/EasyMarket:user?secret=JBSWY3DPEHPK3PXP',
    });

    render(<Enable2FA />);

    fireEvent.click(screen.getByRole('button', { name: 'Enable 2FA' }));

    await waitFor(() =>
      expect(screen.getAllByText(/JBSWY3DPEHPK3PXP/).length).toBeGreaterThan(0)
    );
    expect(mocks.enable).toHaveBeenCalledTimes(1);
    // No role-specific redirect: the page stays usable for every account.
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it('applies the fresh token pair and shows the backup codes', async () => {
    mocks.enable.mockResolvedValue({
      secret: 'JBSWY3DPEHPK3PXP',
      qr_code_url: 'otpauth://totp/EasyMarket:user?secret=JBSWY3DPEHPK3PXP',
    });
    mocks.verify.mockResolvedValue({
      success: true,
      backup_codes: ['AAAAAAAA', 'BBBBBBBB'],
      access: 'new-access',
      refresh: 'new-refresh',
    });

    render(<Enable2FA />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable 2FA' }));
    await waitFor(() =>
      expect(screen.getAllByText(/JBSWY3DPEHPK3PXP/).length).toBeGreaterThan(0)
    );

    fireEvent.change(screen.getByLabelText('Verification code'), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Verify and enable' }));

    await waitFor(() => expect(screen.getByText('AAAAAAAA')).toBeTruthy());
    expect(screen.getByText('BBBBBBBB')).toBeTruthy();
    expect(mocks.beginAuthSession).toHaveBeenCalledTimes(1);
    expect(mocks.setAuthToken).toHaveBeenCalledWith('new-access');
    expect(mocks.setRefreshToken).toHaveBeenCalledWith('new-refresh');
  });
});
