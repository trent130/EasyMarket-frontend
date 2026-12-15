import { describe, expect, it, vi } from 'vitest';
import { ApiCache } from '../cache';

describe('ApiCache.getOrLoad', () => {
  it('runs one loader for concurrent callers and caches the result', async () => {
    const cache = new ApiCache({ ttl: 60_000 });
    let resolveLoad!: (value: string[]) => void;
    const loader = vi.fn(
      () => new Promise<string[]>((resolve) => {
        resolveLoad = resolve;
      })
    );

    const first = cache.getOrLoad('key', loader);
    const second = cache.getOrLoad('key', loader);

    resolveLoad(['item']);
    await expect(first).resolves.toEqual(['item']);
    await expect(second).resolves.toEqual(['item']);
    expect(loader).toHaveBeenCalledTimes(1);

    // The resolved value is cached: later callers never touch the loader.
    await expect(cache.getOrLoad('key', loader)).resolves.toEqual(['item']);
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('does not repopulate the cache from a request started before clear()', async () => {
    const cache = new ApiCache();
    let resolveStale!: (value: string[]) => void;
    const staleLoader = vi.fn(
      () => new Promise<string[]>((resolve) => {
        resolveStale = resolve;
      })
    );

    const stale = cache.getOrLoad('key', staleLoader);
    cache.clear();

    const freshLoader = vi.fn().mockResolvedValue(['fresh']);
    await expect(cache.getOrLoad('key', freshLoader)).resolves.toEqual(['fresh']);

    resolveStale(['stale']);
    await expect(stale).resolves.toEqual(['stale']);

    // The pre-clear response did not overwrite the fresh entry.
    await expect(cache.getOrLoad('key', freshLoader)).resolves.toEqual(['fresh']);
    expect(freshLoader).toHaveBeenCalledTimes(1);
  });

  it('keeps the post-clear in-flight entry when a pre-clear request settles', async () => {
    const cache = new ApiCache();
    let resolveStale!: (value: string[]) => void;
    const staleLoader = vi.fn(
      () => new Promise<string[]>((resolve) => {
        resolveStale = resolve;
      })
    );
    const stale = cache.getOrLoad('key', staleLoader);

    cache.clear();

    let resolveFresh!: (value: string[]) => void;
    const freshLoader = vi.fn(
      () => new Promise<string[]>((resolve) => {
        resolveFresh = resolve;
      })
    );
    const fresh = cache.getOrLoad('key', freshLoader);

    // The stale request settles and must not delete the fresh in-flight entry.
    resolveStale(['stale']);
    await expect(stale).resolves.toEqual(['stale']);

    const joinerLoader = vi.fn().mockResolvedValue(['joined']);
    const joiner = cache.getOrLoad('key', joinerLoader);
    expect(joinerLoader).not.toHaveBeenCalled();

    resolveFresh(['fresh']);
    await expect(fresh).resolves.toEqual(['fresh']);
    await expect(joiner).resolves.toEqual(['fresh']);
    expect(freshLoader).toHaveBeenCalledTimes(1);
  });

  it('does not cache a failed load', async () => {
    const cache = new ApiCache();
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce(['ok']);

    await expect(cache.getOrLoad('key', loader)).rejects.toThrow('boom');
    await expect(cache.getOrLoad('key', loader)).resolves.toEqual(['ok']);
    expect(loader).toHaveBeenCalledTimes(2);
  });
});
