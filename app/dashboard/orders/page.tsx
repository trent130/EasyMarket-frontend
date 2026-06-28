"use client";

import { useState, useEffect, useCallback } from "react";
import { format } from "date-fns";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ordersApiService from "@/services/api/orders";
import { LoadingState as LoadingSpinner } from "@/components/LoadingState";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/utils";
import type { Order, OrderFilters, OrderStatus } from "@/types/orders";

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Processing' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'canceled', label: 'Canceled' },
    { value: 'refunded', label: 'Refunded' },
    { value: 'returned', label: 'Returned' },
];

const statusStyles: Record<OrderStatus, string> = {
    pending: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border border-yellow-500/30',
    processing: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30',
    shipped: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30',
    delivered: 'bg-green-500/15 text-green-700 dark:text-green-300 border border-green-500/30',
    canceled: 'bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30',
    refunded: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border border-orange-500/30',
    returned: 'bg-gray-500/15 text-gray-700 dark:text-gray-300 border border-gray-500/30',
};

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState<OrderFilters>({ page: 1, per_page: 10 });
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
    const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
    const [cancelReason, setCancelReason] = useState('');
    const [cancelling, setCancelling] = useState(false);
    const { toast } = useToast();

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const res = await ordersApiService.getOrders(filters);
            setOrders(res.data);
            setMeta(res.meta);
        } catch {
            toast({ variant: 'destructive', description: 'Failed to load orders.' });
        } finally {
            setLoading(false);
        }
    }, [filters, toast]);

    useEffect(() => { fetchOrders(); }, [fetchOrders]);

    const openCancelDialog = (order: Order) => {
        setCancelTarget(order);
        setCancelReason('');
        setCancelDialogOpen(true);
    };

    const handleCancel = async () => {
        if (!cancelTarget || cancelReason.trim().length < 5) return;
        setCancelling(true);
        try {
            await ordersApiService.cancelOrder(cancelTarget.id, cancelReason.trim());
            toast({ description: 'Order canceled.' });
            setCancelDialogOpen(false);
            fetchOrders();
        } catch {
            toast({ variant: 'destructive', description: 'Failed to cancel order.' });
        } finally {
            setCancelling(false);
        }
    };

    const handleConfirmDelivery = async (order: Order) => {
        try {
            await ordersApiService.confirmDelivery(order.id);
            toast({ description: 'Delivery confirmed.' });
            fetchOrders();
        } catch {
            toast({ variant: 'destructive', description: 'Failed to confirm delivery.' });
        }
    };

    return (
        <div className="space-y-6">
            <div className="card-surface rounded-3xl p-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Orders
                </div>
                <h1
                    className="mt-4 text-2xl font-semibold text-foreground"
                    style={{ fontFamily: 'var(--font-display)' }}
                >
                    Order management
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    Track, update, and manage every marketplace order.
                </p>
            </div>

            <Card className="card-surface">
                <CardContent className="p-6">
                    <div className="mb-4 flex flex-wrap items-center gap-3">
                        <Input
                            placeholder="Search by reference or customer…"
                            value={filters.search ?? ''}
                            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                            className="max-w-xs"
                        />
                        <Select
                            value={filters.status ?? 'all'}
                            onValueChange={(v) =>
                                setFilters({ ...filters, status: v === 'all' ? undefined : (v as OrderStatus), page: 1 })
                            }
                        >
                            <SelectTrigger className="w-44">
                                <SelectValue placeholder="All statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All statuses</SelectItem>
                                {STATUS_OPTIONS.map((s) => (
                                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <LoadingSpinner />
                        </div>
                    ) : (
                        <>
                            <div className="rounded-2xl border border-border overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Reference</TableHead>
                                            <TableHead>Customer</TableHead>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Payment</TableHead>
                                            <TableHead className="text-right">Amount</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {orders.map((order) => (
                                            <TableRow key={order.id}>
                                                <TableCell className="font-mono text-xs">
                                                    #{order.reference || order.id}
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <div className="font-medium text-sm">
                                                            {order.user?.first_name
                                                                ? `${order.user.first_name} ${order.user.last_name}`.trim()
                                                                : order.user?.username ?? '—'}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {order.user?.email}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-sm">
                                                    {format(new Date(order.created_at), 'MMM d, yyyy')}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className={statusStyles[order.status]}>
                                                        {order.status_display ?? order.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        className={
                                                            order.payment_status
                                                                ? 'bg-green-500/15 text-green-700 dark:text-green-300 border border-green-500/30'
                                                                : 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border border-yellow-500/30'
                                                        }
                                                    >
                                                        {order.payment_status ? 'Paid' : 'Unpaid'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right font-medium">
                                                    {formatPrice(Number(order.total_amount))}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1.5">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => (window.location.href = `/dashboard/orders/${order.id}`)}
                                                        >
                                                            View
                                                        </Button>
                                                        {order.status === 'shipped' && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handleConfirmDelivery(order)}
                                                            >
                                                                Delivered
                                                            </Button>
                                                        )}
                                                        {['pending', 'processing'].includes(order.status) && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30"
                                                                onClick={() => openCancelDialog(order)}
                                                            >
                                                                Cancel
                                                            </Button>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {orders.length === 0 && (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={7}
                                                    className="text-center py-12 text-muted-foreground"
                                                >
                                                    No orders found. Try adjusting your filters.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                <p className="text-sm text-muted-foreground">
                                    Showing {orders.length} of {meta.total} orders
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={filters.page === 1}
                                        onClick={() => setFilters({ ...filters, page: (filters.page ?? 1) - 1 })}
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={filters.page === meta.last_page}
                                        onClick={() => setFilters({ ...filters, page: (filters.page ?? 1) + 1 })}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>

            <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Cancel order #{cancelTarget?.reference || cancelTarget?.id}</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground">
                        Please provide a reason for canceling this order. The customer will be notified.
                    </p>
                    <textarea
                        className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 min-h-[80px] resize-none"
                        placeholder="Reason for cancellation (min. 5 characters)…"
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                    />
                    <DialogFooter className="mt-2">
                        <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>
                            Back
                        </Button>
                        <Button
                            variant="destructive"
                            disabled={cancelReason.trim().length < 5 || cancelling}
                            onClick={handleCancel}
                        >
                            {cancelling ? 'Canceling…' : 'Confirm cancel'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
