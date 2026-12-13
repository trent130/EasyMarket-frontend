import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/services/api-client', () => ({
  default: { get },
  getRefreshToken: vi.fn(),
}));

import { API_CONFIG } from '../config';
import { productsApiService } from '../products';

const sellerUserId = '8a4c2f1e-0d3b-4a6f-9c1e-2b7d5e8f0a12';

const apiProduct = {
  id: 1,
  slug: 'calculus-101',
  title: 'Calculus 101',
  price: '1500.00',
  category: 2,
  category_name: 'Mathematics',
  image_url: null,
  student: 3,
  student_name: 'jane',
  seller_user_id: sellerUserId,
  average_rating: 4.5,
  is_wishlisted: false,
  available_stock: 1,
  condition: 'good',
  created_at: '2026-01-01T00:00:00Z',
  is_active: true,
  is_draft: false,
  status: 'active',
};

describe('productsApiService seller_user_id', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('keeps seller_user_id when mapping search results', async () => {
    get.mockResolvedValueOnce({
      data: { count: 1, next: null, previous: null, results: [apiProduct] },
    });

    const page = await productsApiService.searchProducts({});

    expect(get).toHaveBeenCalledWith(API_CONFIG.ENDPOINTS.PRODUCTS.SEARCH, { params: {} });
    expect(page.results[0]?.sellerUserId).toBe(sellerUserId);
  });

  it('keeps seller_user_id on a detail payload', async () => {
    get.mockResolvedValueOnce({ data: apiProduct });

    const product = await productsApiService.getProduct(1);

    expect(product.sellerUserId).toBe(sellerUserId);
  });

  it('leaves sellerUserId undefined when the API omits it', async () => {
    const withoutSellerUserId: Record<string, unknown> = { ...apiProduct };
    delete withoutSellerUserId.seller_user_id;
    get.mockResolvedValueOnce({ data: withoutSellerUserId });

    const product = await productsApiService.getProduct(1);

    expect(product.sellerUserId).toBeUndefined();
  });
});
