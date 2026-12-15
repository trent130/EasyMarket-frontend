import { describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/services/api-client', () => ({
    default: { get },
    getAccessToken: () => null,
}));

import ordersApiService from '../orders';

describe('ordersApiService.getOrders', () => {
    it('propagates API failures instead of returning an empty page', async () => {
        get.mockRejectedValueOnce(new Error('network down'));

        await expect(ordersApiService.getOrders()).rejects.toThrow('network down');
    });

    it('shares one request between concurrent identical calls', async () => {
        let resolveGet!: (value: unknown) => void;
        get.mockReturnValueOnce(new Promise((resolve) => {
            resolveGet = resolve;
        }));
        const callsBefore = get.mock.calls.length;

        const first = ordersApiService.getOrders({ page: 1, per_page: 100 });
        const second = ordersApiService.getOrders({ page: 1, per_page: 100 });
        resolveGet({ data: { count: 1, results: [{ id: 1 }] } });

        const [a, b] = await Promise.all([first, second]);
        expect(get.mock.calls.length - callsBefore).toBe(1);
        expect(a.data).toEqual([{ id: 1 }]);
        expect(b.meta.total).toBe(1);
    });

    it('keeps the requested page and the real total in meta', async () => {
        get.mockResolvedValueOnce({
            data: {
                count: 25,
                next: 'https://api.example/orders/orders/?page=4',
                previous: 'https://api.example/orders/orders/?page=2',
                results: [{ id: 1 }],
            },
        });

        const result = await ordersApiService.getOrders({ page: 3, per_page: 10 });

        expect(result.data).toEqual([{ id: 1 }]);
        expect(result.meta).toEqual({
            current_page: 3,
            last_page: 3,
            per_page: 10,
            total: 25,
        });
    });
});

describe('ordersApiService.getAdminOrders', () => {
    it('maps the admin {results,total,page} envelope into pagination meta', async () => {
        get.mockResolvedValueOnce({
            data: { results: [{ id: 1 }], total: 25, page: 2 },
        });

        const result = await ordersApiService.getAdminOrders({ page: 2, per_page: 10 });

        expect(get).toHaveBeenLastCalledWith('/admin/orders/', {
            params: { page: 2, page_size: 10 },
        });
        expect(result.data).toEqual([{ id: 1 }]);
        expect(result.meta).toEqual({
            current_page: 2,
            last_page: 3,
            per_page: 10,
            total: 25,
        });
    });

    it('forwards the supported admin filters', async () => {
        get.mockResolvedValueOnce({ data: { results: [], total: 0, page: 1 } });

        await ordersApiService.getAdminOrders({
            page: 1,
            status: 'pending',
            payment_status: 'completed',
            start_date: '2026-01-01',
            end_date: '2026-01-31',
        });

        expect(get).toHaveBeenLastCalledWith('/admin/orders/', {
            params: {
                page: 1,
                status: 'pending',
                payment_status: 'completed',
                start_date: '2026-01-01',
                end_date: '2026-01-31',
            },
        });
    });

    it('propagates API failures instead of returning an empty page', async () => {
        get.mockRejectedValueOnce(new Error('forbidden'));

        await expect(ordersApiService.getAdminOrders()).rejects.toThrow('forbidden');
    });
});
