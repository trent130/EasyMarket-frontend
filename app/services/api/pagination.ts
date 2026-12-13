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
