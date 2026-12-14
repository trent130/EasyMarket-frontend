"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, MapPin, PackageOpen, RefreshCw, Truck } from "lucide-react";
import { toast } from "sonner";
import ordersApiService, { type OrderTracking } from "@/services/api/orders";
import type { Order } from "@/types/orders";
import { formatPrice } from "@/lib/utils";
import { LoadingState } from "@/components/LoadingState";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { statusStyles } from "../status";

const formatDate = (value?: string | null) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : format(date, "MMM d, yyyy HH:mm");
};

export default function OrderDetailPage() {
    const params = useParams<{ id: string }>();
    const orderId = Number(params?.id);

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [tracking, setTracking] = useState<OrderTracking | null>(null);
    const [trackingLoading, setTrackingLoading] = useState(false);
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
    const [cancelReason, setCancelReason] = useState("");
    const [cancelling, setCancelling] = useState(false);

    const loadOrder = useCallback(async () => {
        if (!Number.isInteger(orderId) || orderId <= 0) {
            setError("Invalid order id.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);
        try {
            setOrder(await ordersApiService.getOrder(orderId));
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load order.");
        } finally {
            setLoading(false);
        }
    }, [orderId]);

    useEffect(() => {
        void loadOrder();
    }, [loadOrder]);

    const handleTrack = async () => {
        setTrackingLoading(true);
        try {
            setTracking(await ordersApiService.trackOrder(orderId));
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to load tracking.");
        } finally {
            setTrackingLoading(false);
        }
    };

    const handleCancel = async () => {
        if (cancelReason.trim().length < 5) return;
        setCancelling(true);
        try {
            const canceled = await ordersApiService.cancelOrder(orderId, cancelReason.trim());
            setOrder(canceled);
            setCancelDialogOpen(false);
            setCancelReason("");
            toast.success("Order canceled.");
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to cancel order.");
        } finally {
            setCancelling(false);
        }
    };

    const handleConfirmDelivery = async () => {
        try {
            const delivered = await ordersApiService.confirmDelivery(orderId);
            setOrder(delivered);
            toast.success("Delivery confirmed.");
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to confirm delivery.");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 border-b border-border pb-6">
                <Button asChild variant="ghost" size="sm" className="-ml-2 self-start text-muted-foreground">
                    <Link href="/dashboard/orders">
                        <ArrowLeft className="mr-1.5 h-4 w-4" />
                        Back to orders
                    </Link>
                </Button>
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="font-display text-2xl font-semibold tracking-[-0.01em] md:text-3xl">
                            Order {order ? `#${order.reference || order.id}` : `#${params?.id}`}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Placed {formatDate(order?.created_at)}
                        </p>
                    </div>
                    {order && (
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge className={statusStyles[order.status]}>
                                {order.status_display ?? order.status}
                            </Badge>
                            <Badge
                                className={
                                    order.payment_status
                                        ? "bg-success/15 text-success border border-success/30"
                                        : "bg-warning/15 text-warning border border-warning/30"
                                }
                            >
                                {order.payment_status ? "Paid" : "Unpaid"}
                            </Badge>
                            <Button variant="outline" size="sm" onClick={() => void handleTrack()} disabled={trackingLoading}>
                                <RefreshCw className={`mr-1.5 h-4 w-4 ${trackingLoading ? "animate-spin" : ""}`} />
                                Track
                            </Button>
                            {order.status === "shipped" && (
                                <Button variant="outline" size="sm" onClick={() => void handleConfirmDelivery()}>
                                    <Truck className="mr-1.5 h-4 w-4" />
                                    Confirm delivery
                                </Button>
                            )}
                            {["pending", "processing"].includes(order.status) && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                    onClick={() => setCancelDialogOpen(true)}
                                >
                                    Cancel order
                                </Button>
                            )}
                        </div>
                    )}
                </div>
                {tracking && (
                    <p className="rounded-xl border border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                        Tracking: <span className="font-medium text-foreground">{tracking.status_display ?? tracking.status}</span>
                        {" · "}last update {formatDate(tracking.updated_at)}
                    </p>
                )}
            </div>

            {loading ? (
                <Card className="rounded-2xl border border-border bg-card shadow-none">
                    <CardContent className="p-6">
                        <LoadingState variant="skeleton" count={4} />
                    </CardContent>
                </Card>
            ) : error ? (
                <Card className="rounded-2xl border border-border bg-card shadow-none">
                    <CardContent className="p-6">
                        <ErrorState
                            title="Could not load order"
                            message={error}
                            onRetry={() => void loadOrder()}
                        />
                    </CardContent>
                </Card>
            ) : order ? (
                <div className="grid gap-6 lg:grid-cols-3">
                    <Card className="card-surface lg:col-span-2">
                        <CardHeader className="border-b border-border">
                            <CardTitle className="text-lg">Items</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Product</TableHead>
                                        <TableHead className="text-center">Qty</TableHead>
                                        <TableHead className="text-right">Price</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {order.items?.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium">{item.product_name}</TableCell>
                                            <TableCell className="text-center">{item.quantity}</TableCell>
                                            <TableCell className="text-right font-mono">{formatPrice(Number(item.price))}</TableCell>
                                            <TableCell className="text-right font-mono">{formatPrice(Number(item.total))}</TableCell>
                                        </TableRow>
                                    ))}
                                    {(!order.items || order.items.length === 0) && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="p-0">
                                                <EmptyState
                                                    icon={PackageOpen}
                                                    title="No items on this order"
                                                    description="This order has no line items."
                                                />
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    <div className="space-y-6">
                        <Card className="rounded-2xl border border-border bg-card shadow-none">
                            <CardHeader className="border-b border-border">
                                <CardTitle className="text-lg">Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 p-4 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Total</span>
                                    <span className="font-mono font-semibold">{formatPrice(Number(order.total_amount))}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Payment method</span>
                                    <span>{order.payment_method || "—"}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Payment date</span>
                                    <span>{formatDate(order.payment_date)}</span>
                                </div>
                                {order.cancellation_reason && (
                                    <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-2 text-destructive">
                                        {order.cancellation_reason}
                                    </div>
                                )}
                                {order.notes && (
                                    <div className="pt-2">
                                        <p className="text-muted-foreground">Notes</p>
                                        <p className="mt-1 whitespace-pre-wrap">{order.notes}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {order.shipping_address && (
                            <Card className="rounded-2xl border border-border bg-card shadow-none">
                                <CardHeader className="border-b border-border">
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <MapPin className="h-4 w-4" />
                                        Shipping address
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-1 p-4 text-sm">
                                    <p className="font-medium">
                                        {order.shipping_address.first_name} {order.shipping_address.last_name}
                                    </p>
                                    <p>{order.shipping_address.address}</p>
                                    <p>
                                        {order.shipping_address.city} {order.shipping_address.postal_code}
                                    </p>
                                    <p className="text-muted-foreground">{order.shipping_address.phone}</p>
                                    <p className="text-muted-foreground">{order.shipping_address.email}</p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            ) : null}

            <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Cancel order #{order?.reference || orderId}</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground">
                        Please provide a reason for canceling this order. The customer will be notified.
                    </p>
                    <textarea
                        className="mt-2 min-h-[80px] w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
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
                            onClick={() => void handleCancel()}
                        >
                            {cancelling ? "Canceling…" : "Confirm cancel"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
