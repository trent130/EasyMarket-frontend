import type { AdminOrder, Order, OrderStatus } from '@/types/orders';

/**
 * Role-neutral row used by the orders table.
 *
 * The personal endpoint (/orders/orders/) returns OrderDetailSerializer data,
 * while the admin endpoint (/admin/orders/) returns a slimmer AdminOrder.
 * Normalising both here keeps the table markup single-sourced and makes the
 * backend-permitted actions explicit per role.
 */
export interface OrderRow {
    id: number;
    reference: string;
    customerName: string;
    customerEmail: string | null;
    createdAt: string;
    status: OrderStatus;
    statusLabel: string;
    paid: boolean;
    totalAmount: string;
    itemsCount: number | null;
    /** Per-order actions the backend permits for this role. */
    canView: boolean;
    canCancel: boolean;
    canConfirmDelivery: boolean;
}

const CANCELABLE_STATUSES: readonly OrderStatus[] = ['pending', 'processing'];

const customerName = (order: Order): string => {
    const user = order.user;
    if (user?.first_name) {
        return `${user.first_name} ${user.last_name ?? ''}`.trim();
    }
    return user?.username || 'Unknown customer';
};

export function toOrderRow(order: Order): OrderRow {
    return {
        id: order.id,
        reference: order.reference || String(order.id),
        customerName: customerName(order),
        customerEmail: order.user?.email || null,
        createdAt: order.created_at,
        status: order.status,
        statusLabel: order.status_display || order.status,
        paid: Boolean(order.payment_status),
        totalAmount: order.total_amount,
        itemsCount: Array.isArray(order.items) ? order.items.length : null,
        // OrderViewSet is scoped to request.user, so the owner can use every
        // detail/action endpoint for their own orders.
        canView: true,
        canCancel: CANCELABLE_STATUSES.includes(order.status),
        canConfirmDelivery: order.status === 'shipped',
    };
}

export function toAdminOrderRow(order: AdminOrder): OrderRow {
    return {
        id: order.id,
        reference: order.reference || String(order.id),
        customerName: order.user_name || 'Unknown customer',
        // AdminOrderSerializer does not include the buyer's email.
        customerEmail: null,
        createdAt: order.created_at,
        status: order.status,
        // AdminOrderSerializer does not include status_display.
        statusLabel: order.status,
        paid: Boolean(order.payment_status),
        totalAmount: order.total_amount,
        itemsCount: typeof order.items_count === 'number' ? order.items_count : null,
        // /admin/orders/ is read-only, and the owner-scoped OrderViewSet hides
        // other users' orders, so admins have no per-order actions here.
        canView: false,
        canCancel: false,
        canConfirmDelivery: false,
    };
}

export interface OrdersEmptyState {
    title: string;
    description: string;
}

export function ordersEmptyState({
    isAdmin,
    hasFilters,
}: {
    isAdmin: boolean;
    hasFilters: boolean;
}): OrdersEmptyState {
    if (hasFilters) {
        return {
            title: 'No orders match these filters',
            description: 'Try clearing the search or choosing a different status.',
        };
    }
    if (isAdmin) {
        return {
            title: 'No orders yet',
            description: 'Orders placed by customers across the marketplace will appear here.',
        };
    }
    return {
        title: 'No orders yet',
        description: 'Orders you place will appear here once you check out.',
    };
}
