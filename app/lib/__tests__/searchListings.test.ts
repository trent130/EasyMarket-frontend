import { beforeEach, describe, expect, it, vi } from 'vitest';

const { marketplaceSearch, productsSearch } = vi.hoisted(() => ({
  marketplaceSearch: vi.fn(),
  productsSearch: vi.fn(),
}));

vi.mock('@/services/api/marketplace', () => ({
  marketplaceApiService: {
    search: marketplaceSearch,
    searchProducts: productsSearch,
  },
}));

import { searchListings, toPublicSearchParams } from '../searchListings';

describe('searchListings', () => {
  beforeEach(() => {
    marketplaceSearch.mockResolvedValue([]);
    productsSearch.mockResolvedValue([]);
  });

  it('uses the public products search for guests', async () => {
    await searchListings(
      { q: 'probe', min_price: 0, sort_by: 'relevance', page: 1 },
      false
    );

    expect(productsSearch).toHaveBeenCalledTimes(1);
    expect(productsSearch).toHaveBeenCalledWith({
      q: 'probe',
      category: undefined,
      min_price: undefined,
      max_price: undefined,
      sort_by: undefined,
      page: 1,
    });
    expect(marketplaceSearch).not.toHaveBeenCalled();
  });

  it('keeps the marketplace search for signed-in users', async () => {
    await searchListings({ q: 'probe', sort_by: 'price_asc' }, true);

    expect(marketplaceSearch).toHaveBeenCalledWith({ q: 'probe', sort_by: 'price_asc' });
    expect(productsSearch).not.toHaveBeenCalled();
  });
});

describe('toPublicSearchParams', () => {
  it('keeps a real price floor and supported sort', () => {
    expect(
      toPublicSearchParams({ q: 'book', category: 3, min_price: 100, max_price: 500, sort_by: 'newest' })
    ).toEqual({
      q: 'book',
      category: 3,
      min_price: 100,
      max_price: 500,
      sort_by: 'newest',
      page: undefined,
    });
  });

  it('omits a zero max price (the slider can reach 0)', () => {
    expect(toPublicSearchParams({ q: 'x', max_price: 0 })).toMatchObject({
      min_price: undefined,
      max_price: undefined,
    });
  });

  it('drops the cap when the range is inverted', () => {
    expect(toPublicSearchParams({ q: 'x', min_price: 20000, max_price: 10000 })).toMatchObject({
      min_price: 20000,
      max_price: undefined,
    });
  });
});
