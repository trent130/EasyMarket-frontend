import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  pathname: '/dashboard',
  replace: vi.fn(),
  push: vi.fn(),
  auth: {
    loading: false,
    isAuthenticated: false,
    refreshUserData: vi.fn(),
    user: null as null | Record<string, unknown>,
  },
  refreshToken: null as string | null,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => mocks.pathname,
  useRouter: () => ({ replace: mocks.replace, push: mocks.push }),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mocks.auth,
}));

vi.mock('@/services/api-client', () => ({
  AUTH_UNAUTHORIZED_EVENT: 'authUnauthorized',
  getRefreshToken: () => mocks.refreshToken,
}));

import { RoleGuard } from '../RoleGuard';
import { RouteGuard } from '../RouteGuard';

// vitest globals are disabled, so RTL cannot auto-register cleanup.
afterEach(cleanup);

beforeEach(() => {
  vi.clearAllMocks();
  window.history.replaceState({}, '', '/');
  mocks.pathname = '/dashboard';
  mocks.refreshToken = null;
  mocks.auth.loading = false;
  mocks.auth.isAuthenticated = false;
  mocks.auth.user = null;
});

describe('RouteGuard', () => {
  it('redirects unauthenticated visitors away from a protected route', async () => {
    render(
      <RouteGuard>
        <div>secret dashboard</div>
      </RouteGuard>
    );

    await waitFor(() =>
      expect(mocks.replace).toHaveBeenCalledWith(
        '/auth/signin?next=%2Fdashboard'
      )
    );
    expect(screen.queryByText('secret dashboard')).toBeNull();
  });

  it('shows a spinner instead of children while restoring the session', () => {
    mocks.auth.loading = true;

    render(
      <RouteGuard>
        <div>secret dashboard</div>
      </RouteGuard>
    );

    expect(screen.queryByText('secret dashboard')).toBeNull();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it('renders a public route without redirecting', () => {
    mocks.pathname = '/about';

    render(
      <RouteGuard>
        <div>public page</div>
      </RouteGuard>
    );

    expect(screen.getByText('public page')).not.toBeNull();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it('renders protected children for an authenticated user', () => {
    mocks.auth.isAuthenticated = true;

    render(
      <RouteGuard>
        <div>secret dashboard</div>
      </RouteGuard>
    );

    expect(screen.getByText('secret dashboard')).not.toBeNull();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it('keeps a protected page when only the /me call failed transiently', () => {
    mocks.refreshToken = 'refresh-1';

    render(
      <RouteGuard>
        <div>secret dashboard</div>
      </RouteGuard>
    );

    expect(mocks.replace).not.toHaveBeenCalled();
    expect(screen.queryByText('secret dashboard')).toBeNull();
  });

  it('redirects when the API client reports an unrecoverable 401', () => {
    mocks.pathname = '/wishlist';
    window.history.replaceState({}, '', '/wishlist');
    mocks.auth.isAuthenticated = true;

    render(
      <RouteGuard>
        <div>wishlist</div>
      </RouteGuard>
    );
    act(() => {
      window.dispatchEvent(new Event('authUnauthorized'));
    });

    expect(mocks.replace).toHaveBeenCalledWith('/auth/signin?next=%2Fwishlist');
  });
});

describe('RoleGuard', () => {
  const renderGuard = (allowedRoles: Array<'admin' | 'customer' | 'student'>) =>
    render(
      <RoleGuard allowedRoles={allowedRoles}>
        <div>role content</div>
      </RoleGuard>
    );

  it('sends signed-out visitors to sign-in with a return path', async () => {
    renderGuard(['admin']);

    await waitFor(() =>
      expect(mocks.replace).toHaveBeenCalledWith(
        expect.stringContaining('/auth/signin?next=')
      )
    );
    expect(screen.queryByText('role content')).toBeNull();
  });

  it('renders children for an allowed role', () => {
    mocks.auth.user = { user_type: 'admin' };

    renderGuard(['admin']);

    expect(screen.getByText('role content')).not.toBeNull();
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it('redirects a disallowed role and renders nothing', async () => {
    mocks.auth.user = { user_type: 'customer' };

    renderGuard(['admin']);

    expect(screen.queryByText('role content')).toBeNull();
    await waitFor(() =>
      expect(mocks.push).toHaveBeenCalledWith('/dashboard')
    );
  });

  it('honours a custom redirect target', async () => {
    mocks.auth.user = { user_type: 'customer' };

    render(
      <RoleGuard allowedRoles={['admin']} redirectTo="/">
        <div>role content</div>
      </RoleGuard>
    );

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/'));
  });

  it('treats staff accounts as admins', () => {
    mocks.auth.user = { user_type: 'student', is_staff: true };

    renderGuard(['admin']);

    expect(screen.getByText('role content')).not.toBeNull();
  });

  it('shows a spinner while auth is loading', () => {
    mocks.auth.loading = true;

    renderGuard(['admin']);

    expect(screen.queryByText('role content')).toBeNull();
  });
});
