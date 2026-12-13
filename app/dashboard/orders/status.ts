import type { OrderStatus } from '@/types/orders';

export const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Processing' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'canceled', label: 'Canceled' },
    { value: 'refunded', label: 'Refunded' },
    { value: 'returned', label: 'Returned' },
];

export const statusStyles: Record<OrderStatus, string> = {
    pending: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border border-yellow-500/30',
    processing: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30',
    shipped: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30',
    delivered: 'bg-green-500/15 text-green-700 dark:text-green-300 border border-green-500/30',
    canceled: 'bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30',
    refunded: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border border-orange-500/30',
    returned: 'bg-gray-500/15 text-gray-700 dark:text-gray-300 border border-gray-500/30',
};
