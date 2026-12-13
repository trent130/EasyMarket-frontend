import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Cache, generateCacheKey } from '../cache';

describe('Cache', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('stores and retrieves values', () => {
    const cache = new Cache<string>();
    cache.set('key', 'value');

    expect(cache.get<string>('key')).toBe('value');
    expect(cache.has('key')).toBe(true);
    expect(cache.get('missing')).toBeNull();
  });

  it('expires entries after their TTL', () => {
    const cache = new Cache<string>({ ttl: 1000 });
    cache.set('key', 'value');

    vi.advanceTimersByTime(999);
    expect(cache.get('key')).toBe('value');

    vi.advanceTimersByTime(2);
    expect(cache.get('key')).toBeNull();
    expect(cache.has('key')).toBe(false);
  });

  it('honours per-entry TTL overrides', () => {
    const cache = new Cache<string>({ ttl: 60_000 });
    cache.set('short', 'value', 10);

    vi.advanceTimersByTime(11);
    expect(cache.get('short')).toBeNull();
  });

  it('evicts the oldest entry when maxSize is reached', () => {
    const cache = new Cache<number>({ maxSize: 2 });
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);

    expect(cache.get('a')).toBeNull();
    expect(cache.get('b')).toBe(2);
    expect(cache.get('c')).toBe(3);
  });

  it('deletes and clears entries', () => {
    const cache = new Cache<number>();
    cache.set('a', 1);
    cache.set('b', 2);

    cache.delete('a');
    expect(cache.get('a')).toBeNull();

    cache.clear();
    expect(cache.get('b')).toBeNull();
  });
});

describe('generateCacheKey', () => {
  it('returns the prefix when there are no params', () => {
    expect(generateCacheKey('products')).toBe('products');
  });

  it('sorts params so key order does not matter', () => {
    expect(generateCacheKey('products', { page: 2, q: 'phone' })).toBe(
      generateCacheKey('products', { q: 'phone', page: 2 })
    );
  });

  it('drops undefined params', () => {
    expect(generateCacheKey('products', { q: 'phone', page: undefined })).toBe(
      'products:{"q":"phone"}'
    );
  });
});
