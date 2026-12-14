import { describe, expect, it } from 'vitest';
import { fetchAllPages, isDrfPaginated, toList, toPaginated } from '../pagination';

const drfPage = {
  count: 3,
  next: 'https://api.example/items?page=2',
  previous: null,
  results: ['a', 'b'],
};

describe('isDrfPaginated', () => {
  it('detects a DRF paginated payload', () => {
    expect(isDrfPaginated(drfPage)).toBe(true);
  });

  it('rejects payloads without a numeric count', () => {
    expect(isDrfPaginated({ results: [] })).toBe(false);
    expect(isDrfPaginated({ count: '3', results: [] })).toBe(false);
  });

  it('rejects arrays and malformed payloads', () => {
    expect(isDrfPaginated(['a'])).toBe(false);
    expect(isDrfPaginated(null)).toBe(false);
    expect(isDrfPaginated(undefined)).toBe(false);
    expect(isDrfPaginated('results')).toBe(false);
    expect(isDrfPaginated({ results: 'nope' })).toBe(false);
    expect(isDrfPaginated({})).toBe(false);
  });
});

describe('toList', () => {
  it('returns a plain array unchanged', () => {
    const items = [1, 2];
    expect(toList<number>(items)).toBe(items);
  });

  it('unwraps DRF results', () => {
    expect(toList<string>(drfPage)).toEqual(['a', 'b']);
  });

  it('returns an empty array for unknown shapes', () => {
    expect(toList(null)).toEqual([]);
    expect(toList({ nope: true })).toEqual([]);
  });
});

describe('toPaginated', () => {
  it('keeps DRF metadata and the requested page', () => {
    expect(toPaginated<string>(drfPage, 2)).toEqual({
      results: ['a', 'b'],
      count: 3,
      page: 2,
    });
  });

  it('falls back to total/page from custom paginated bodies', () => {
    expect(toPaginated<string>({ results: ['a'], total: 9, page: 2 }, 1)).toEqual({
      results: ['a'],
      count: 9,
      page: 2,
    });
    expect(toPaginated<string>({ results: ['a', 'b'] }, 1)).toEqual({
      results: ['a', 'b'],
      count: 2,
      page: 1,
    });
  });

  it('synthesizes metadata for plain arrays', () => {
    expect(toPaginated<number>([1, 2, 3])).toEqual({
      results: [1, 2, 3],
      count: 3,
      page: 1,
    });
  });

  it('falls back to results.length when count is missing', () => {
    expect(toPaginated<string>({ results: ['a', 'b'] })).toEqual({
      results: ['a', 'b'],
      count: 2,
      page: 1,
    });
  });

  it('defaults to an empty page for unknown shapes', () => {
    expect(toPaginated(null)).toEqual({ results: [], count: 0, page: 1 });
  });
});

describe('fetchAllPages', () => {
  it('follows next links until the last page', async () => {
    const pages: Record<string, unknown> = {
      'https://api.example/items?page=2': {
        count: 4,
        next: 'https://api.example/items?page=3',
        results: ['c'],
      },
      'https://api.example/items?page=3': {
        count: 4,
        next: null,
        results: ['d'],
      },
    };
    const requested: string[] = [];
    const fetchPage = async (url: string) => {
      requested.push(url);
      return pages[url];
    };

    const items = await fetchAllPages<string>(
      { count: 4, next: 'https://api.example/items?page=2', results: ['a', 'b'] },
      fetchPage
    );

    expect(items).toEqual(['a', 'b', 'c', 'd']);
    expect(requested).toEqual([
      'https://api.example/items?page=2',
      'https://api.example/items?page=3',
    ]);
  });

  it('returns the first page when there is no next link', async () => {
    const items = await fetchAllPages<number>([1, 2], async () => {
      throw new Error('should not be called');
    });
    expect(items).toEqual([1, 2]);
  });

  it('stops at maxPages even if the server keeps paginating', async () => {
    let calls = 0;
    const items = await fetchAllPages<number>(
      { next: 'https://api.example/items?page=2', results: [1] },
      async () => {
        calls += 1;
        return { next: 'https://api.example/items?page=3', results: [2] };
      },
      3
    );

    expect(items).toEqual([1, 2, 2]);
    expect(calls).toBe(2);
  });
});
