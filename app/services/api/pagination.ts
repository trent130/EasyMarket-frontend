/**
 * Helpers for normalizing DRF responses.
 *
 * Django REST Framework's default pagination returns
 * `{ count, next, previous, results }`, while a few custom actions return a
 * plain array. Callers should never have to care which one they received.
 */

export interface DrfPaginatedResponse<T> {
  count?: number;
  next?: string | null;
  previous?: string | null;
  results: T[];
  // Some custom actions return `{ results, total, page }` instead of the
  // standard DRF metadata.
  total?: number;
  page?: number;
}

const hasResults = <T>(data: unknown): data is { results: T[] } =>
  Boolean(data) &&
  typeof data === 'object' &&
  Array.isArray((data as { results?: unknown }).results);

export const isDrfPaginated = <T>(data: unknown): data is DrfPaginatedResponse<T> =>
  hasResults<T>(data) &&
  (typeof (data as { count?: unknown }).count === 'number' ||
    typeof (data as { total?: unknown }).total === 'number');

/** Returns the items from either a DRF paginated response or a plain array. */
export const toList = <T>(data: unknown): T[] => {
  if (Array.isArray(data)) return data as T[];
  if (hasResults<T>(data)) return data.results;
  return [];
};

/** Returns items plus pagination metadata from either DRF shape. */
export const toPaginated = <T>(
  data: unknown,
  page = 1
): { results: T[]; count: number; page: number } => {
  if (isDrfPaginated<T>(data)) {
    return {
      results: data.results,
      count: data.count ?? data.total ?? data.results.length,
      page: data.page ?? page,
    };
  }
  const results = toList<T>(data);
  return { results, count: results.length, page };
};

const nextPageUrl = (data: unknown): string | null => {
  if (!data || typeof data !== 'object') return null;
  const next = (data as { next?: unknown }).next;
  return typeof next === 'string' && next ? next : null;
};

/**
 * Collects every page of a DRF list by following `next`.
 *
 * `fetchPage` receives the absolute next URL, so callers keep their auth and
 * retry behaviour. `maxPages` bounds a misbehaving server.
 */
export const fetchAllPages = async <T>(
  first: unknown,
  fetchPage: (url: string) => Promise<unknown>,
  maxPages = 50
): Promise<T[]> => {
  const items = toList<T>(first);
  let next = nextPageUrl(first);
  let pages = 1;
  while (next && pages < maxPages) {
    const data = await fetchPage(next);
    items.push(...toList<T>(data));
    next = nextPageUrl(data);
    pages += 1;
  }
  return items;
};
