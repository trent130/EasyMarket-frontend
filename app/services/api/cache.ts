interface CacheItem<T> {
  data: T;
  timestamp: number;
}

interface CacheOptions {
  ttl?: number; // Time to live in milliseconds
  maxSize?: number; // Maximum number of items to store
}

export class ApiCache {
  private cache: Map<string, CacheItem<unknown>> = new Map();
  // Identical requests that are still in flight, so concurrent callers (the
  // app shell and a dashboard, or a double-invoked effect) share one request.
  private inFlight: Map<string, Promise<unknown>> = new Map();
  // Bumped by clear(): a response started before an invalidation must not
  // repopulate the cache with the data that was just invalidated.
  private generation = 0;
  private readonly defaultTTL: number = 5 * 60 * 1000; // 5 minutes
  private readonly maxSize: number = 100;

  constructor(private options: CacheOptions = {}) {
    this.options.ttl = options.ttl || this.defaultTTL;
    this.options.maxSize = options.maxSize || this.maxSize;
  }

  set<T>(key: string, data: T): void {
    // Remove oldest item if cache is full
    if (this.cache.size >= this.options.maxSize!) {
      const oldestKey = this.getOldestKey();
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;

    // Check if item has expired
    if (Date.now() - item.timestamp > this.options.ttl!) {
      this.cache.delete(key);
      return null;
    }

    return item.data as T;
  }

  /**
   * Return the cached value, join an identical request that is already in
   * flight, or run `loader` once and cache its result.
   */
  async getOrLoad<T>(key: string, loader: () => Promise<T>): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== null) return cached;

    const pending = this.inFlight.get(key) as Promise<T> | undefined;
    if (pending) return pending;

    const generation = this.generation;
    const request = loader()
      .then((data) => {
        if (generation === this.generation) this.set(key, data);
        return data;
      })
      .finally(() => {
        // Only remove our own entry: a clear()/newer request may have replaced it.
        if (this.inFlight.get(key) === request) {
          this.inFlight.delete(key);
        }
      });

    this.inFlight.set(key, request);
    return request;
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
    this.inFlight.clear();
    this.generation += 1;
  }

  private getOldestKey(): string | null {
    let oldestKey: string | null = null;
    let oldestTimestamp = Infinity;

    for (const [key, item] of this.cache.entries()) {
      if (item.timestamp < oldestTimestamp) {
        oldestTimestamp = item.timestamp;
        oldestKey = key;
      }
    }

    return oldestKey;
  }
}

// Create cache instances for different types of data
export const productCache = new ApiCache({ ttl: 5 * 60 * 1000 }); // 5 minutes
export const categoryCache = new ApiCache({ ttl: 30 * 60 * 1000 }); // 30 minutes
export const cartCache = new ApiCache({ ttl: 1 * 60 * 1000 }); // 1 minute
export const wishlistCache = new ApiCache({ ttl: 1 * 60 * 1000 }); // 1 minute
export const sellerCache = new ApiCache({ ttl: 10 * 60 * 1000 }); // 10 minutes

// Cache keys are versioned so an in-flight response from an earlier auth
// session cannot repopulate a cache that a later user will read.
let privateCacheVersion = 0;

/**
 * Clear caches that may contain user-specific data on every auth transition.
 */
export const clearPrivateCaches = (): void => {
  productCache.clear();
  cartCache.clear();
  wishlistCache.clear();
  sellerCache.clear();
  privateCacheVersion += 1;
};

// Helper function to generate cache keys
export const generateCacheKey = (prefix: string, params?: Record<string, unknown>): string => {
  const versionedPrefix = `${prefix}:auth-${privateCacheVersion}`;
  if (!params) return versionedPrefix;
  const sortedParams = Object.keys(params)
    .sort()
    .reduce((acc, key) => {
      acc[key] = params[key];
      return acc;
    }, {} as Record<string, unknown>);
  return `${versionedPrefix}:${JSON.stringify(sortedParams)}`;
};
