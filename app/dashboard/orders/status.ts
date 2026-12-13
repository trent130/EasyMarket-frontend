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
    pending: 'bg-warning/15 text-warning border border-warning/30',
    processing: 'bg-info/15 text-info border border-info/30',
    shipped: 'bg-primary/15 text-primary border border-primary/30',
    delivered: 'bg-success/15 text-success border border-success/30',
    canceled: 'bg-destructive/15 text-destructive border border-destructive/30',
    refunded: 'bg-warning/15 text-warning border border-warning/30',
    returned: 'bg-muted text-muted-foreground border border-border',
};
