import { marketplaceApiService } from '@/services/api/marketplace';
import type { Product } from '@/types/product';

export interface ListingSearchParams {
  q: string;
  category?: number;
  min_price?: number;
  max_price?: number;
  sort_by?: string;
  page?: number;
}

/**
 * Normalise the page filters for the public products search. Its validator
 * rejects non-positive prices, an inverted range and the marketplace-only
 * `relevance` sort, so those are omitted instead of being sent as invalid
 * values.
 */
export const toPublicSearchParams = (params: ListingSearchParams): Record<string, unknown> => {
  const minPrice = typeof params.min_price === 'number' && params.min_price > 0
    ? params.min_price
    : undefined;
  const maxPrice = typeof params.max_price === 'number' && params.max_price > 0
    ? params.max_price
    : undefined;

  return {
    q: params.q,
    category: params.category,
    min_price: minPrice,
    // An inverted range is rejected as a whole; keep the floor the user set
    // and drop the impossible cap.
    max_price: minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice
      ? undefined
      : maxPrice,
    sort_by: params.sort_by && params.sort_by !== 'relevance' ? params.sort_by : undefined,
    page: params.page,
  };
};

/**
 * The marketplace search endpoint requires a session (401 for guests), so
 * anonymous visitors are routed to the public products search instead. Both
 * endpoints accept the same filters and return listings.
 */
export const searchListings = async (
  params: ListingSearchParams,
  isAuthenticated: boolean
): Promise<Product[]> => {
  if (isAuthenticated) {
    return marketplaceApiService.search({ ...params });
  }
  return marketplaceApiService.searchProducts(toPublicSearchParams(params));
};
