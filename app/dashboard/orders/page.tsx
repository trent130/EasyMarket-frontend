"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ShoppingCart } from "lucide-react";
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
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import ordersApiService from "@/services/api/orders";
import { LoadingState } from "@/components/LoadingState";
import { toast } from "sonner";
import { formatDateShort, formatPrice } from "@/lib/utils";
import type { OrderFilters, OrderStatus } from "@/types/orders";
import { useAuth } from "@/contexts/AuthContext";
import { effectiveRole } from "@/utils/roles";
import { ordersEmptyState, toAdminOrderRow, toOrderRow, type OrderRow } from "./rows";
import { STATUS_OPTIONS, statusStyles } from "./status";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

export default function OrdersPage() {
    const { user, loading: authLoading } = useAuth();
    const isAdmin = effectiveRole(user) === 'admin';
    const [orders, setOrders] = useState<OrderRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filters, setFilters] = useState<OrderFilters>({ page: 1, per_page: 10 });
    const [searchInput, setSearchInput] = useState('');
    const debouncedSearch = useDebouncedValue(searchInput, 350);
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
    const [cancelTarget, setCancelTarget] = useState<OrderRow | null>(null);
    const [cancelReason, setCancelReason] = useState('');
    const [cancelling, setCancelling] = useState(false);
    // Incremented per request so a slow response for old filters cannot
    // overwrite the results of a newer one.
    const requestIdRef = useRef(0);

    useEffect(() => {
        setFilters((prev) =>
            (prev.search ?? '') === debouncedSearch
                ? prev
                : { ...prev, search: debouncedSearch, page: 1 }
        );
    }, [debouncedSearch]);

    const fetchOrders = useCallback(async () => {
        if (authLoading) return;
        const requestId = ++requestIdRef.current;
        setLoading(true);
        setError(null);
        try {
            if (isAdmin) {
                // Staff see every marketplace order through the admin endpoint;
                // /orders/orders/ only contains the admin's own purchases.
                const res = await ordersApiService.getAdminOrders(filters);
                if (requestId !== requestIdRef.current) return;
                setOrders(res.data.map(toAdminOrderRow));
                setMeta(res.meta);
            } else {
                const res = await ordersApiService.getOrders(filters);
                if (requestId !== requestIdRef.current) return;
                setOrders(res.data.map(toOrderRow));
                setMeta(res.meta);
            }
        } catch (err) {
            if (requestId !== requestIdRef.current) return;
            const message = err instanceof Error ? err.message : 'Failed to load orders.';
            setError(message);
            toast.error('Failed to load orders.');
        } finally {
            if (requestId === requestIdRef.current) {
                setLoading(false);
            }
        }
    }, [filters, isAdmin, authLoading]);

    useEffect(() => { fetchOrders(); }, [fetchOrders]);

    const openCancelDialog = (order: OrderRow) => {
        setCancelTarget(order);
        setCancelReason('');
        setCancelDialogOpen(true);
    };

    const handleCancel = async () => {
        if (!cancelTarget || cancelReason.trim().length < 5) return;
        setCancelling(true);
        try {
            await ordersApiService.cancelOrder(cancelTarget.id, cancelReason.trim());
            toast.success('Order canceled.');
            setCancelDialogOpen(false);
            fetchOrders();
        } catch {
            toast.error('Failed to cancel order.');
        } finally {
            setCancelling(false);
        }
    };

    const handleConfirmDelivery = async (order: OrderRow) => {
        try {
            await ordersApiService.confirmDelivery(order.id);
            toast.success('Delivery confirmed.');
            fetchOrders();
        } catch {
            toast.error('Failed to confirm delivery.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="card-surface rounded-3xl p-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Orders
                </div>
                <h2
                    className="mt-4 text-lg font-semibold text-foreground font-display"
                >
                    Order management
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    {isAdmin
                        ? 'Every order across the marketplace, newest first. Order actions stay with the customer who placed the order.'
                        : 'Track and manage the orders you have placed.'}
                </p>
            </div>

            <Card className="card-surface">
                <CardContent className="p-6">
                    <div className="mb-4 flex flex-wrap items-center gap-3">
                        {!isAdmin && (
                            <Input
                                placeholder="Search by reference or product…"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                className="max-w-xs"
                            />
                        )}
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
                        <LoadingState variant="skeleton" count={6} aria-label="Loading orders" />
                    ) : error ? (
                        <ErrorState
                            title="Could not load orders"
                            message={error}
                            onRetry={() => void fetchOrders()}
                        />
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
                                                    #{order.reference}
                                                    {order.itemsCount !== null && (
                                                        <div className="mt-0.5 font-sans text-[11px] text-muted-foreground">
                                                            {order.itemsCount} item{order.itemsCount === 1 ? '' : 's'}
                                                        </div>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <div className="font-medium text-sm">
                                                            {order.customerName}
                                                        </div>
                                                        {order.customerEmail && (
                                                            <div className="text-xs text-muted-foreground">
                                                                {order.customerEmail}
                                                            </div>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-sm">
                                                    {formatDateShort(order.createdAt)}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className={statusStyles[order.status]}>
                                                        {order.statusLabel}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        className={
                                                            order.paid
                                                                ? 'bg-success/15 text-success border border-success/30'
                                                                : 'bg-warning/15 text-warning border border-warning/30'
                                                        }
                                                    >
                                                        {order.paid ? 'Paid' : 'Unpaid'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right font-medium">
                                                    {formatPrice(Number(order.totalAmount))}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1.5">
                                                        {order.canView && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => (window.location.href = `/dashboard/orders/${order.id}`)}
                                                            >
                                                                View
                                                            </Button>
                                                        )}
                                                        {order.canConfirmDelivery && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handleConfirmDelivery(order)}
                                                            >
                                                                Delivered
                                                            </Button>
                                                        )}
                                                        {order.canCancel && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30"
                                                                onClick={() => openCancelDialog(order)}
                                                            >
                                                                Cancel
                                                            </Button>
                                                        )}
                                                        {!order.canView && !order.canConfirmDelivery && !order.canCancel && (
                                                            <span className="text-xs text-muted-foreground">Read-only</span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {orders.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={7} className="p-0">
                                                    <EmptyState
                                                        icon={ShoppingCart}
                                                        {...ordersEmptyState({
                                                            isAdmin,
                                                            hasFilters: Boolean(filters.search || filters.status),
                                                        })}
                                                    />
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
                                        disabled={meta.current_page <= 1}
                                        onClick={() => setFilters({ ...filters, page: meta.current_page - 1 })}
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={meta.current_page >= meta.last_page}
                                        onClick={() => setFilters({ ...filters, page: meta.current_page + 1 })}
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
