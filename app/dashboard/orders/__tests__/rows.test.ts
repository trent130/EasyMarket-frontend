import { describe, expect, it } from 'vitest';
import type { AdminOrder, Order } from '@/types/orders';
import { ordersEmptyState, toAdminOrderRow, toOrderRow } from '../rows';

const order = (overrides: Partial<Order> = {}): Order => ({
    id: 7,
    reference: 'ORD-7',
    user: {
        id: 1,
        username: 'buyer',
        email: 'buyer@example.com',
        first_name: 'Ada',
        last_name: 'Lovelace',
    },
    items: [
        { id: 1, product_id: 1, product_name: 'Book', product_image: null, quantity: 1, price: '100.00', total: '100.00' },
    ],
    total_amount: '1500.00',
    status: 'pending',
    status_display: 'Pending',
    cancellation_reason: '',
    payment_method: 'MPESA',
    payment_status: false,
    payment_date: null,
    is_paid: false,
    can_request_refund: false,
    shipping_address: null,
    notes: '',
    created_at: '2026-01-02T10:00:00Z',
    updated_at: '2026-01-02T10:00:00Z',
    ...overrides,
});

const adminOrder = (overrides: Partial<AdminOrder> = {}): AdminOrder => ({
    id: 9,
    reference: 'ORD-9',
    user: '3f1c0000-0000-4000-8000-000000000000',
    user_name: 'grace',
    total_amount: '2000.00',
    status: 'shipped',
    payment_method: 'MPESA',
    payment_status: true,
    created_at: '2026-01-03T10:00:00Z',
    updated_at: '2026-01-03T10:00:00Z',
    items_count: 2,
    ...overrides,
});

describe('toOrderRow', () => {
    it('uses the customer profile and the owner-scoped actions', () => {
        const row = toOrderRow(order());

        expect(row.customerName).toBe('Ada Lovelace');
        expect(row.customerEmail).toBe('buyer@example.com');
        expect(row.statusLabel).toBe('Pending');
        expect(row.paid).toBe(false);
        expect(row.itemsCount).toBe(1);
        expect(row.canView).toBe(true);
        expect(row.canCancel).toBe(true);
        expect(row.canConfirmDelivery).toBe(false);
    });

    it('falls back to the username when there is no first name', () => {
        const row = toOrderRow(order({
            user: {
                id: 2,
                username: 'solo',
                email: '',
                first_name: '',
                last_name: '',
            },
        }));

        expect(row.customerName).toBe('solo');
        expect(row.customerEmail).toBeNull();
    });

    it('only offers delivery confirmation for shipped orders', () => {
        const row = toOrderRow(order({ status: 'shipped', status_display: 'Shipped' }));

        expect(row.canConfirmDelivery).toBe(true);
        expect(row.canCancel).toBe(false);
    });

    it('does not offer cancellation for completed orders', () => {
        const row = toOrderRow(order({ status: 'delivered' }));

        expect(row.canCancel).toBe(false);
    });
});

describe('toAdminOrderRow', () => {
    it('maps the admin serializer shape', () => {
        const row = toAdminOrderRow(adminOrder());

        expect(row.customerName).toBe('grace');
        expect(row.customerEmail).toBeNull();
        expect(row.statusLabel).toBe('shipped');
        expect(row.paid).toBe(true);
        expect(row.itemsCount).toBe(2);
    });

    it('stays read-only because the admin endpoint has no per-order actions', () => {
        const row = toAdminOrderRow(adminOrder({ status: 'pending' }));

        expect(row.canView).toBe(false);
        expect(row.canCancel).toBe(false);
        expect(row.canConfirmDelivery).toBe(false);
    });

    it('labels a missing buyer instead of rendering a blank cell', () => {
        const row = toAdminOrderRow(adminOrder({ user_name: null }));

        expect(row.customerName).toBe('Unknown customer');
    });
});

describe('ordersEmptyState', () => {
    it('prefers the filter message when filters are active', () => {
        expect(ordersEmptyState({ isAdmin: true, hasFilters: true }).title)
            .toBe('No orders match these filters');
    });

    it('explains the admin list when the marketplace has no orders', () => {
        expect(ordersEmptyState({ isAdmin: true, hasFilters: false })).toEqual({
            title: 'No orders yet',
            description: 'Orders placed by customers across the marketplace will appear here.',
        });
    });

    it('speaks to the shopper on the personal list', () => {
        expect(ordersEmptyState({ isAdmin: false, hasFilters: false })).toEqual({
            title: 'No orders yet',
            description: 'Orders you place will appear here once you check out.',
        });
    });
});
