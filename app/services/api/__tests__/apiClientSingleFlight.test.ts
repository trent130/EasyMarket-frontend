import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  const requestHandlers: Array<(config: unknown) => unknown> = [];
  const responseHandlers: Array<{
    fulfilled: (response: unknown) => unknown;
    rejected: (error: unknown) => Promise<unknown>;
  }> = [];
  const mockFn = vi.fn(async (config: unknown) => config);
  const instance = Object.assign(mockFn, {
    interceptors: {
      request: {
        use: (handler: (config: unknown) => unknown) => requestHandlers.push(handler),
      },
      response: {
        use: (
          fulfilled: (response: unknown) => unknown,
          rejected: (error: unknown) => Promise<unknown>
        ) => responseHandlers.push({ fulfilled, rejected }),
      },
    },
    defaults: { headers: { common: {} as Record<string, string> } },
  });
  return {
    instance,
    responseHandlers,
    post: vi.fn(),
    create: vi.fn(() => instance),
    isAxiosError: (error: unknown) =>
      Boolean((error as { isAxiosError?: boolean } | null)?.isAxiosError),
  };
});

vi.mock('axios', () => ({
  default: {
    create: mocks.create,
    post: mocks.post,
    isAxiosError: mocks.isAxiosError,
  },
}));

import {
  STORAGE_KEYS,
  setAuthToken,
  setRefreshToken,
} from '@/services/api-client';

// The response interceptor installed by api-client on import.
const onResponseError = (error: unknown) => {
  const handler = mocks.responseHandlers[0];
  if (!handler) throw new Error('api-client did not install a response interceptor');
  return handler.rejected(error);
};

const unauthorized = (url: string) => ({
  isAxiosError: true,
  message: 'Request failed with status code 401',
  response: { status: 401 },
  config: {
    url,
    method: 'get',
    headers: {},
    authTokenAtRequest: 'old-access',
  },
});

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  setAuthToken('old-access');
  setRefreshToken('refresh-1');
});

describe('single-flight token refresh', () => {
  it('shares one refresh request between concurrent 401s', async () => {
    let resolveRefresh!: (value: unknown) => void;
    mocks.post.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRefresh = resolve;
        })
    );

    const first = onResponseError(unauthorized('/a'));
    const second = onResponseError(unauthorized('/b'));

    expect(mocks.post).toHaveBeenCalledTimes(1);

    resolveRefresh({ data: { access: 'new-access' } });
    await Promise.all([first, second]);

    expect(mocks.post).toHaveBeenCalledTimes(1);
    // Both failed requests were replayed with the refreshed token.
    expect(mocks.instance).toHaveBeenCalledTimes(2);
  });

  it('clears the session and emits one event when the refresh is rejected', async () => {
    mocks.post.mockRejectedValue({ isAxiosError: true, response: { status: 401 } });
    const events: Event[] = [];
    const listener = (event: Event) => events.push(event);
    window.addEventListener('authUnauthorized', listener);

    const first = onResponseError(unauthorized('/a'));
    const second = onResponseError(unauthorized('/b'));

    await expect(first).rejects.toBeTruthy();
    await expect(second).rejects.toBeTruthy();

    expect(localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)).toBeNull();
    expect(events).toHaveLength(1);
    window.removeEventListener('authUnauthorized', listener);
  });

  it('keeps the session when the refresh fails transiently', async () => {
    mocks.post.mockRejectedValue(new Error('network down'));

    await expect(onResponseError(unauthorized('/a'))).rejects.toThrow(
      'Unable to refresh the authentication token'
    );

    expect(localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)).toBe('refresh-1');
  });

  it('retries with a token rotated by another tab instead of logging out', async () => {
    let resolveFirst!: (value: unknown) => void;
    mocks.post
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveFirst = resolve;
          })
      )
      .mockResolvedValueOnce({ data: { access: 'new-access' } });

    const pending = onResponseError(unauthorized('/a'));

    // Another tab rotates the refresh token while our refresh is in flight.
    setRefreshToken('refresh-2');
    resolveFirst({ data: { access: 'stale-access' } });

    await pending;

    expect(mocks.post).toHaveBeenCalledTimes(2);
    expect(mocks.post).toHaveBeenLastCalledWith(
      expect.stringContaining('/users/auth/token/refresh/'),
      { refresh: 'refresh-2' },
      expect.anything()
    );
  });

  it('does not refresh pre-session auth endpoints', async () => {
    const result = onResponseError(unauthorized('/users/auth/signin/'));

    await expect(result).rejects.toBeTruthy();
    expect(mocks.post).not.toHaveBeenCalled();
  });
});
