import axios, {
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig
} from 'axios';
import { Cache } from '@/utils/cache';
import { clearPrivateCaches } from '@/services/api/cache';

// Storage keys for consistency
export const STORAGE_KEYS = {
  // Legacy key. Access tokens now live in memory only, but the key is kept so
  // stale tokens written by older builds can be purged.
  TOKEN: 'token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user'
};

export const AUTH_CHANGE_EVENT = 'authChange';
export const AUTH_UNAUTHORIZED_EVENT = 'authUnauthorized';

/**
 * Token storage tradeoff
 * ----------------------
 * The access token is kept in memory (module scope) so it is never readable
 * from persistent storage and disappears when the tab closes. The refresh token
 * has to survive reloads to keep the session alive, so it is persisted in
 * localStorage; that makes it readable by JavaScript and therefore exposed to
 * XSS. Moving the refresh token to an httpOnly cookie set by the backend is the
 * planned follow-up.
 */
let accessToken: string | null = null;
let refreshToken: string | null = null;
// Single-flight promise: concurrent 401s share one refresh request. It is
// tagged with the auth generation it was started in so a cross-tab rotation
// cannot hand a stale result to waiting 401s.
let refreshPromise: Promise<RefreshResult> | null = null;
let refreshPromiseGeneration = 0;
// Bumped whenever auth is cleared so an in-flight refresh cannot resurrect a
// session that was logged out in the meantime.
let authGeneration = 0;

// Extend AxiosRequestConfig to include retry property
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  retried?: boolean;
  authRetried?: boolean;
  authTokenAtRequest?: string | null;
}

// Interface for extended error with cache/pending flags
interface ExtendedError {
  config: AxiosRequestConfig;
  response: AxiosResponse;
  isCache?: boolean;
  isPending?: boolean;
}

// Cache instance for API responses
const apiCache = new Cache<AxiosResponse>({
  maxSize: 100,
  ttl: 5 * 60 * 1000, // 5 minutes
});

// Request deduplication map
const pendingRequests = new Map<string, Promise<AxiosResponse>>();

const RETRYABLE_METHODS = new Set(['get', 'head', 'options']);

// Generate a cache key from request config
const getCacheKey = (config: AxiosRequestConfig): string => {
  const { method = 'get', url = '', params = {}, data = {} } = config;
  return `${method}:${url}:${JSON.stringify(params)}:${JSON.stringify(data)}`;
};

const readStoredRefreshToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
};

if (typeof window !== 'undefined') {
  refreshToken = readStoredRefreshToken();
  // Purge access tokens persisted by older builds: they must not outlive the tab.
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
}

export const getAccessToken = (): string | null => accessToken;

export const getRefreshToken = (): string | null => readStoredRefreshToken() ?? refreshToken;

const isPrivateRequest = (config: AxiosRequestConfig): boolean => {
  const headers = config.headers;
  return Boolean(
    accessToken ||
    headers?.Authorization ||
    headers?.authorization
  );
};

const isRetryableMethod = (method?: string): boolean =>
  RETRYABLE_METHODS.has((method || '').toLowerCase());

const clearRequestCaches = (): void => {
  apiCache.clear();
  pendingRequests.clear();
  clearPrivateCaches();
};

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api';

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
});

// Pre-session endpoints that must never carry a bearer token.
const ANONYMOUS_REQUEST_PATHS = [
  '/users/auth/signin/',
  '/users/auth/token/refresh/',
  '/users/auth/2fa/challenge/',
];

const isAnonymousRequest = (url?: string): boolean =>
  Boolean(url && ANONYMOUS_REQUEST_PATHS.some((path) => url.includes(path)));

// Request interceptor for caching and deduplication
apiClient.interceptors.request.use(async (config) => {
  // Always inject the latest in-memory token first, regardless of cache path
  const token = accessToken;
  const extendedConfig = config as ExtendedAxiosRequestConfig;
  if (extendedConfig.authTokenAtRequest === undefined) {
    extendedConfig.authTokenAtRequest = token;
  }

  if (token && !isAnonymousRequest(config.url)) {
    config.headers['Authorization'] = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
  } else {
    delete config.headers['Authorization'];
    delete config.headers['authorization'];
  }

  // Never share authenticated responses between users.
  if (config.method?.toLowerCase() !== 'get' || isPrivateRequest(config)) {
    return config;
  }

  const cacheKey = getCacheKey(config);

  // Check cache first
  const cachedResponse = apiCache.get<AxiosResponse>(cacheKey);
  if (cachedResponse) {
    return Promise.reject({
      config,
      response: cachedResponse,
      isCache: true,
    });
  }

  // Check for pending requests
  const pendingRequest = pendingRequests.get(cacheKey);
  if (pendingRequest) {
    return Promise.reject({
      config,
      response: await pendingRequest,
      isPending: true,
    });
  }

  return config;
});

// Requests whose 401 must not trigger a refresh (pre-session flows and logout).
const isAuthRequest = (url?: string): boolean =>
  isAnonymousRequest(url) || Boolean(url?.includes('/users/auth/logout/'));

const notifyUnauthorized = (): void => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
};

const refreshBaseUrl = baseURL.replace(/\/$/, '');
const REFRESH_TIMEOUT_MS = 10_000;

export interface RefreshResult {
  accessToken: string | null;
  // True only when the server definitively rejected the session (or there is no
  // refresh token left). Network failures leave the session intact for a retry.
  sessionInvalid: boolean;
  // The refresh token this result is about, so the session is only cleared when
  // that exact token is still the stored one.
  attemptedToken?: string | null;
}

const refreshAccessToken = async (): Promise<RefreshResult> => {
  const token = getRefreshToken();
  if (!token) return { accessToken: null, sessionInvalid: true, attemptedToken: null };

  const generation = authGeneration;
  try {
    // Use a bare axios call so the response interceptor cannot recurse.
    const response = await axios.post<{ access?: string; refresh?: string }>(
      `${refreshBaseUrl}/users/auth/token/refresh/`,
      { refresh: token },
      {
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        timeout: REFRESH_TIMEOUT_MS,
      }
    );

    // Discard the result if a newer login/rotation happened while in flight;
    // the caller retries with the newer token instead of failing the session.
    if (generation !== authGeneration || getRefreshToken() !== token) {
      return { accessToken: null, sessionInvalid: false, attemptedToken: token };
    }

    const nextAccessToken = response.data?.access;
    if (!nextAccessToken) {
      return { accessToken: null, sessionInvalid: true, attemptedToken: token };
    }

    setAuthToken(nextAccessToken);
    if (response.data.refresh) {
      setRefreshToken(response.data.refresh);
    }
    return { accessToken: nextAccessToken, sessionInvalid: false, attemptedToken: token };
  } catch (error) {
    // Another tab may have rotated the refresh token while this request was in
    // flight; in that case the session is still valid and must not be cleared.
    if (generation !== authGeneration || getRefreshToken() !== token) {
      return { accessToken: null, sessionInvalid: false, attemptedToken: token };
    }
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    return {
      accessToken: null,
      sessionInvalid: status === 401 || status === 403,
      attemptedToken: token,
    };
  }
};

// Concurrent 401s await the same refresh request; auth is cleared exactly once
// when the refresh definitively fails. The single-flight promise is scoped to
// an auth generation: if another tab rotates the session while a refresh is in
// flight, waiting 401s retry with the current token instead of failing with a
// generic error.
export const ensureRefreshedAccessToken = async (): Promise<RefreshResult> => {
  let result: RefreshResult = { accessToken: null, sessionInvalid: false };

  // At most two refreshes: one for the current generation and one retry after
  // a mid-flight rotation.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const generation = authGeneration;
    const tokenBefore = getRefreshToken();

    if (!refreshPromise || refreshPromiseGeneration !== generation) {
      refreshPromiseGeneration = generation;
      refreshPromise = refreshAccessToken()
        .then((refreshResult) => {
          // Compare-and-delete: a 401 for a token another tab has already
          // rotated must not log every tab out.
          if (
            !refreshResult.accessToken &&
            refreshResult.sessionInvalid &&
            clearAuthDataIfRefreshTokenMatches(refreshResult.attemptedToken ?? null)
          ) {
            notifyUnauthorized();
          }
          return refreshResult;
        })
        .finally(() => {
          if (refreshPromiseGeneration === generation) {
            refreshPromise = null;
            refreshPromiseGeneration = 0;
          }
        });
    }

    result = await refreshPromise;

    if (result.accessToken) {
      return result;
    }
    // The refresh token changed while the request was in flight (another tab
    // rotated it, or a new login happened): retry with the newer token rather
    // than treating this tab's stale 401 as a logout.
    const tokenAfter = getRefreshToken();
    if (tokenAfter && tokenAfter !== tokenBefore) {
      continue;
    }
    return result;
  }

  return result;
};

// Add response interceptor for handling auth errors
apiClient.interceptors.response.use(
  (response) => {
    const cacheKey = getCacheKey(response.config);

    // Cache only unauthenticated GET responses.
    if (response.config.method?.toLowerCase() === 'get' && !isPrivateRequest(response.config)) {
      apiCache.set(cacheKey, response);
      pendingRequests.delete(cacheKey);
    }

    return response;
  },
  async (error: AxiosError) => {
    const failedConfig = error.config as ExtendedAxiosRequestConfig | undefined;

    if (error.response?.status === 401 && failedConfig && !isAuthRequest(failedConfig.url)) {
      // Only treat a 401 as an expired session when a token was actually sent.
      const hadAuth = Boolean(failedConfig.authTokenAtRequest || getRefreshToken());

      if (hadAuth && !failedConfig.authRetried) {
        failedConfig.authRetried = true;
        const refreshResult = await ensureRefreshedAccessToken();
        if (refreshResult.accessToken) {
          // Retry the original request once with the refreshed token.
          return apiClient(failedConfig);
        }
        if (!refreshResult.sessionInvalid) {
          // Transient refresh failure (network/5xx): keep the session and
          // surface a non-auth error so callers do not discard it.
          return Promise.reject(
            new Error('Unable to refresh the authentication token')
          );
        }
        return Promise.reject(error);
      }

      if (hadAuth && failedConfig.authRetried) {
        // A freshly refreshed token was rejected too: the session is invalid.
        clearAuthData();
        notifyUnauthorized();
        return Promise.reject(error);
      }
    }

    // Handle cached responses
    if (error.response && 'isCache' in error && (error as ExtendedError).isCache) {
      return error.response;
    }

    // Handle pending requests
    if (error.response && 'isPending' in error && (error as ExtendedError).isPending) {
      return error.response;
    }

    // Implement retry logic for failed requests. Client errors (4xx) are not
    // transient: retrying a bad request just doubles the load and hides the
    // real failure from the caller. Only network errors, timeouts, 408, 429
    // and 5xx are retried.
    const status = error.response?.status;
    const retryableStatus =
      status === undefined || status === 408 || status === 429 || status >= 500;
    const config = error.config as ExtendedAxiosRequestConfig;
    const authStateUnchanged = config?.authTokenAtRequest === getAccessToken();
    if (config && !config.retried && retryableStatus && isRetryableMethod(config.method) && authStateUnchanged) {
      config.retried = true;
      config.timeout = config.timeout ? config.timeout * 2 : 5000;

      try {
        return await apiClient(config);
      } catch (retryError) {
        return Promise.reject(retryError);
      }
    }

    return Promise.reject(error);
  }
);

// TODO(session): the backend session endpoints still read X-Refresh-Token
// (users/views.py). They must switch to a body/session-based jti before that
// header can be retired everywhere; the frontend no longer sends it by default.

/**
 * Clears all authentication data from localStorage and removes auth headers
 */
export const clearAuthData = () => {
  authGeneration += 1;
  accessToken = null;
  refreshToken = null;

  if (typeof window === 'undefined') return;

  // Clear storage
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);

  clearRequestCaches();

  // Clear auth headers
  delete apiClient.defaults.headers.common['Authorization'];

  // Dispatch auth change event
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
};

/**
 * Clears the session only when `usedToken` is still the stored refresh token.
 * A different tab may have rotated it while a refresh was in flight; in that
 * case the session is valid and must be left alone. Returns true when the
 * session was cleared.
 */
export const clearAuthDataIfRefreshTokenMatches = (usedToken: string | null): boolean => {
  if (getRefreshToken() !== usedToken) {
    return false;
  }
  clearAuthData();
  return true;
};

// Starts a new auth generation. Call this when a fresh login supersedes any
// refresh request that may still be in flight.
export const beginAuthSession = () => {
  authGeneration += 1;
};

// Export a function to set the access token programmatically. It is kept in
// memory only and never written to persistent storage.
export const setAuthToken = (token: string) => {
  accessToken = token;
  clearRequestCaches();
};

// Persist the refresh token so the session survives a reload.
export const setRefreshToken = (token: string | null) => {
  refreshToken = token;

  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
  } else {
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  }
};

export default apiClient;
