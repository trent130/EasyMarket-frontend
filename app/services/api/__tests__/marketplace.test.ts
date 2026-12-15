import { beforeEach, describe, expect, it, vi } from 'vitest';

const { productsList, getCart, getWishlist } = vi.hoisted(() => ({
    productsList: vi.fn(),
    getCart: vi.fn(),
    getWishlist: vi.fn(),
}));

vi.mock('@/services/api/unified', () => ({
    marketplaceApi: { getCart, getWishlist },
    categoriesApi: {},
    productsApi: { list: productsList },
}));

import { marketplaceApiService } from '../marketplace';
import { cartCache, wishlistCache } from '../cache';

beforeEach(() => {
    cartCache.clear();
    wishlistCache.clear();
});

describe('marketplaceApiService cart and wishlist deduplication', () => {
    it('shares one cart request between concurrent callers', async () => {
        let resolveCart!: (value: unknown) => void;
        getCart.mockReturnValueOnce(new Promise((resolve) => {
            resolveCart = resolve;
        }));

        const first = marketplaceApiService.getCart();
        const second = marketplaceApiService.getCart();
        resolveCart({ items: [] });

        await expect(Promise.all([first, second])).resolves.toEqual([[], []]);
        expect(getCart).toHaveBeenCalledTimes(1);
    });

    it('shares one wishlist request between concurrent callers', async () => {
        let resolveWishlist!: (value: unknown) => void;
        getWishlist.mockReturnValueOnce(new Promise((resolve) => {
            resolveWishlist = resolve;
        }));

        const first = marketplaceApiService.getWishlist();
        const second = marketplaceApiService.getWishlist();
        resolveWishlist({ products: [] });

        await expect(Promise.all([first, second])).resolves.toEqual([[], []]);
        expect(getWishlist).toHaveBeenCalledTimes(1);
    });
});

describe('marketplaceApiService.getProducts', () => {
    it('does not invent statistics, variants, reviews or dates the API omitted', async () => {
        productsList.mockResolvedValueOnce({
            results: [
                {
                    id: 1,
                    title: 'Used textbook',
                    slug: 'used-textbook',
                    price: '10.00',
                    category: 2,
                    student: 7,
                    average_rating: 4.5,
                },
            ],
        });

        const [product] = await marketplaceApiService.getProducts();
        if (!product) throw new Error('expected a product');

        expect(product.statistics).toBeUndefined();
        expect(product.variants).toBeUndefined();
        expect(product.reviews).toBeUndefined();
        expect(product.updatedAt).toBeUndefined();
        // The list serializer always sends created_at; '' means "not provided"
        // rather than a made-up timestamp.
        expect(product.createdAt).toBe('');
        // No seller name is available in this payload, so none is invented.
        expect(product.student.username).toBe('');
    });

    it('uses the category id when the detail serializer embeds a category object', async () => {
        productsList.mockResolvedValueOnce({
            results: [
                {
                    id: 3,
                    title: 'Detailed',
                    slug: 'detailed',
                    price: '5.00',
                    category: { id: 9, name: 'Textbooks', slug: 'textbooks' },
                    student: 7,
                },
            ],
        });

        const [product] = await marketplaceApiService.getProducts();
        if (!product) throw new Error('expected a product');

        expect(product.categoryId).toBe(9);
    });

    it('passes through the statistics the detail endpoint returns', async () => {
        productsList.mockResolvedValueOnce({
            results: [
                {
                    id: 2,
                    title: 'Detailed',
                    slug: 'detailed',
                    price: '5.00',
                    category: 2,
                    student: 7,
                    created_at: '2026-01-01T10:00:00Z',
                    statistics: {
                        total_sales: 3,
                        total_revenue: 42.5,
                        last_sale_date: '2026-01-02T10:00:00Z',
                        average_rating: 4,
                        review_count: 2,
                        views_count: 11,
                    },
                },
            ],
        });

        const [product] = await marketplaceApiService.getProducts();
        if (!product) throw new Error('expected a product');

        expect(product.statistics).toEqual({
            totalSales: 3,
            totalRevenue: 42.5,
            lastSaleDate: '2026-01-02T10:00:00Z',
            averageRating: 4,
            reviewCount: 2,
            viewsCount: 11,
        });
    });
});
