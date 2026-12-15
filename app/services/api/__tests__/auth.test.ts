import axios, { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';

import apiClient, {
  clearAuthData,
  getAccessToken,
  getRefreshToken,
  setAuthToken,
  setRefreshToken,
} from '@/services/api-client';
import { authApiService } from '../auth';

const profile = { id: 1, username: 'ada', email: 'ada@example.com' };

type RequestConfig = InternalAxiosRequestConfig;

const ok = (config: RequestConfig, data: unknown) => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
  config,
});

const unauthorized = (config: RequestConfig) =>
  new AxiosError(
    'Request failed with status code 401',
    'ERR_BAD_REQUEST',
    config,
    undefined,
    {
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
      config,
      data: { detail: 'Authentication credentials were not provided.' },
    } as never
  );

const originalAdapter = apiClient.defaults.adapter;

afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
  vi.restoreAllMocks();
  clearAuthData();
  localStorage.clear();
});

describe('authApiService.getCurrentUser', () => {
  it('exchanges the stored refresh token before calling /me', async () => {
    setRefreshToken('refresh-0');
    apiClient.defaults.adapter = async (config) => {
      const headers = AxiosHeaders.from(config.headers as never);
      if (config.url === '/users/auth/me/' && headers.get('Authorization')) {
        return ok(config, profile);
      }
      throw unauthorized(config);
    };
    const post = vi.spyOn(axios, 'post').mockResolvedValue({
      data: { access: 'access-1', refresh: 'refresh-1' },
    } as never);

    await expect(authApiService.getCurrentUser()).resolves.toEqual(profile);

    expect(post).toHaveBeenCalledWith(
      expect.stringContaining('/users/auth/token/refresh/'),
      { refresh: 'refresh-0' },
      expect.anything()
    );
    expect(getAccessToken()).toBe('access-1');
    expect(getRefreshToken()).toBe('refresh-1');
  });

  it('does not refresh when an access token is already in memory', async () => {
    setAuthToken('access-0');
    apiClient.defaults.adapter = async (config) => {
      const headers = AxiosHeaders.from(config.headers as never);
      if (config.url === '/users/auth/me/' && headers.get('Authorization') === 'Bearer access-0') {
        return ok(config, profile);
      }
      throw unauthorized(config);
    };
    const post = vi.spyOn(axios, 'post');

    await expect(authApiService.getCurrentUser()).resolves.toEqual(profile);
    expect(post).not.toHaveBeenCalled();
  });

  it('does not call /me when the refresh token is rejected', async () => {
    setRefreshToken('expired-refresh');
    const adapter = vi.fn(async (config: RequestConfig) => {
      throw unauthorized(config);
    });
    apiClient.defaults.adapter = adapter;
    vi.spyOn(axios, 'post').mockRejectedValue(
      Object.assign(new Error('401'), { isAxiosError: true, response: { status: 401 } }) as never
    );

    await expect(authApiService.getCurrentUser()).rejects.toThrow(
      'Unable to refresh the authentication token'
    );
    expect(adapter).not.toHaveBeenCalled();
    expect(getAccessToken()).toBeNull();
  });

  it('keeps the session when the refresh fails transiently', async () => {
    setRefreshToken('refresh-0');
    const adapter = vi.fn(async (config: RequestConfig) => {
      throw unauthorized(config);
    });
    apiClient.defaults.adapter = adapter;
    vi.spyOn(axios, 'post').mockRejectedValue(new Error('network down') as never);

    const error = await authApiService
      .getCurrentUser()
      .catch((reason: { status?: number }) => reason);

    expect((error as { status?: number }).status).not.toBe(401);
    expect(adapter).not.toHaveBeenCalled();
    expect(getRefreshToken()).toBe('refresh-0');
  });

  it('shares one refresh between session restore and a concurrent 401', async () => {
    setRefreshToken('refresh-0');
    let access = 'access-0';

    apiClient.defaults.adapter = async (config) => {
      const headers = AxiosHeaders.from(config.headers as never);
      const authorized = headers.get('Authorization') === `Bearer ${access}`;
      if (config.url === '/users/auth/me/' && authorized) return ok(config, profile);
      if (config.url === '/private/' && authorized) return ok(config, { ok: true });
      throw unauthorized(config);
    };

    let resolveRefresh!: (tokens: { access: string; refresh: string }) => void;
    const refreshBodies: string[] = [];
    vi.spyOn(axios, 'post').mockImplementation(((url: string, body: { refresh: string }) => {
      refreshBodies.push(body.refresh);
      return new Promise((resolve) => {
        resolveRefresh = (tokens) => {
          access = tokens.access;
          resolve({ data: tokens });
        };
      });
    }) as never);

    const me = authApiService.getCurrentUser();
    const privateCall = apiClient.get('/private/');
    // The test fails with an assertion, not an unhandled rejection, if the fix
    // regresses and one of these rejects.
    me.catch(() => undefined);
    privateCall.catch(() => undefined);

    // Flush the 401 chain so the interceptor joins the restore refresh.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(refreshBodies).toEqual(['refresh-0']);

    resolveRefresh({ access: 'access-1', refresh: 'refresh-1' });

    await expect(me).resolves.toEqual(profile);
    await expect(privateCall).resolves.toMatchObject({ data: { ok: true } });
    // The rotating token was redeemed exactly once; the session survived.
    expect(refreshBodies).toEqual(['refresh-0']);
    expect(getAccessToken()).toBe('access-1');
    expect(getRefreshToken()).toBe('refresh-1');
  });
});
