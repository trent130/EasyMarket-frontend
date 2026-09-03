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
  TOKEN: 'token',
  USER: 'user'
};

export const AUTH_CHANGE_EVENT = 'authChange';

// Extend AxiosRequestConfig to include retry property
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  retried?: boolean;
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

const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEYS.TOKEN);
};

const isPrivateRequest = (config: AxiosRequestConfig): boolean => {
  const headers = config.headers;
  return Boolean(
    getStoredToken() ||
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

// Initialize auth headers from localStorage on client side
if (typeof window !== 'undefined') {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
}

// Request interceptor for caching and deduplication
apiClient.interceptors.request.use(async (config) => {
  // Always inject the latest token first, regardless of cache path
  const token = getStoredToken();
  const extendedConfig = config as ExtendedAxiosRequestConfig;
  if (extendedConfig.authTokenAtRequest === undefined) {
    extendedConfig.authTokenAtRequest = token;
  }

  if (token) {
    config.headers['Authorization'] = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
  } else if (typeof window !== 'undefined') {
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
    if (error.response?.status === 401) {
      // Only clear auth data if a token existed (i.e. it was rejected, not just missing)
      if (typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEYS.TOKEN)) {
        clearAuthData();
      }
      return Promise.reject(error);
    }

    // Handle cached responses
    if (error.response && 'isCache' in error && (error as ExtendedError).isCache) {
      return error.response;
    }

    // Handle pending requests
    if (error.response && 'isPending' in error && (error as ExtendedError).isPending) {
      return error.response;
    }

    // Implement retry logic for failed requests
    const config = error.config as ExtendedAxiosRequestConfig;
    const authStateUnchanged = config?.authTokenAtRequest === getStoredToken();
    if (config && !config.retried && isRetryableMethod(config.method) && authStateUnchanged) {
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

/**
 * Clears all authentication data from localStorage and removes auth headers
 */
export const clearAuthData = () => {
  if (typeof window === 'undefined') return;

  // Clear storage
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);

  clearRequestCaches();

  // Clear auth headers
  delete apiClient.defaults.headers.common['Authorization'];
  delete apiClient.defaults.headers.common['X-Refresh-Token'];

  // Dispatch auth change event
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
};

// Export a function to set the auth token programmatically
export const setAuthToken = (token: string) => {
  if (typeof window !== 'undefined') {
    clearRequestCaches();
    localStorage.setItem(STORAGE_KEYS.TOKEN, token);
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
};

export default apiClient;
