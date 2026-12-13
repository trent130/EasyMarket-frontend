import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/services/api-client', () => ({
  default: { get },
  getRefreshToken: vi.fn(),
}));

import { productsApiService } from '../products';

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
  average_rating: 4.5,
  is_wishlisted: false,
  available_stock: 1,
  condition: 'good',
  created_at: '2026-01-01T00:00:00Z',
  is_active: true,
  is_draft: false,
  status: 'active',
};

describe('productsApiService.getMyProducts', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('forwards the my-product filters as query params', async () => {
    get.mockResolvedValue({ data: { count: 1, next: null, previous: null, results: [apiProduct] } });

    await productsApiService.getMyProducts({
      status: 'active',
      search: 'calc',
      category: 2,
      page: 3,
      page_size: 10,
    });

    expect(get).toHaveBeenCalledWith('/products/products/my-products/', {
      params: { status: 'active', search: 'calc', category: 2, page: 3, page_size: 10 },
    });
  });

  it('returns count and next so the page can decide whether to enable Next', async () => {
    get.mockResolvedValue({
      data: {
        count: 11,
        next: 'http://api.example/products/my-products/?page=2',
        previous: null,
        results: [apiProduct],
      },
    });

    const page = await productsApiService.getMyProducts({ page: 1 });

    expect(page.count).toBe(11);
    expect(page.next).toBe('http://api.example/products/my-products/?page=2');
    expect(page.results).toHaveLength(1);
    expect(page.results[0]?.status).toBe('active');
  });

  it('falls back to the plain list shape when the backend is not paginated', async () => {
    get.mockResolvedValue({ data: [apiProduct] });

    const page = await productsApiService.getMyProducts();

    expect(page).toEqual({ results: expect.any(Array), count: 1, next: null, previous: null });
  });
});
