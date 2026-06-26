"use client";

import { useState, useEffect, useCallback } from "react";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ordersApiService } from "@/services/api/orders";
import { LoadingState as LoadingSpinner } from "@/components/LoadingState";
import { useToast } from "@/hooks/use-toast";
import { OrderFilters, Orders } from "@/types/orders";

const statusColors = {
  pending: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 border border-yellow-500/30",
  processing: "bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30",
  completed: "bg-green-500/20 text-green-700 dark:text-green-300 border border-green-500/30",
  cancelled: "bg-red-500/20 text-red-700 dark:text-red-300 border border-red-500/30",
};

const paymentStatusColors = {
  pending: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 border border-yellow-500/30",
  paid: "bg-green-500/20 text-green-700 dark:text-green-300 border border-green-500/30",
  failed: "bg-red-500/20 text-red-700 dark:text-red-300 border border-red-500/30",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Orders[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<OrderFilters>({
    page: 1,
    per_page: 10,
  });
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });
  const { toast } = useToast();

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await ordersApiService.getOrders(filters);
      setOrders(response.data);
      setMeta(response.meta);
    } catch (error: unknown) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (orderId: number, status: Orders["status"]) => {
    try {
      await ordersApiService.updateOrderStatus(orderId, status);
      await fetchOrders();
      toast({
        description: "Order status updated successfully",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update order status";
      toast({
        variant: "destructive",
        title: "Error updating order status",
        description: errorMessage,
      });
    }
  };

  const handlePaymentStatusChange = async (orderId: number, status: Orders["paymentStatus"]) => {
    try {
      await ordersApiService.updatePaymentStatus(orderId, status);
      await fetchOrders();
      toast({
        description: "Payment status updated successfully",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update payment status";
      toast({
        variant: "destructive",
        title: "Error updating payment status",
        description: errorMessage,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="card-surface rounded-3xl p-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Orders
        </div>
        <h1 className="mt-4 text-2xl font-semibold text-foreground">Order management</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Track, update, and manage every marketplace order.
        </p>
      </div>

      <Card className="card-surface">
        <CardContent className="p-6">
          <div className="mb-4 flex flex-wrap items-center gap-4">
            <Input
              placeholder="Search orders..."
              value={filters.search || ""}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="max-w-sm"
            />
            <Select
              value={filters.status}
              onValueChange={(value: Orders["status"]) =>
                setFilters({ ...filters, status: value, page: 1 })
              }
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={filters.payment_status}
              onValueChange={(value: Orders["paymentStatus"]) =>
                setFilters({ ...filters, payment_status: value, page: 1 })
              }
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by payment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payments</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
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
                      <TableHead>Order ID</TableHead>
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
                        <TableCell>{order.id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{order.user.username}</div>
                            <div className="text-sm text-muted-foreground">{order.user.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>{format(new Date(order.created_at), "MMM d, yyyy")}</TableCell>
                        <TableCell>
                          <Select
                            value={order.status}
                            onValueChange={(value: Orders["status"]) =>
                              handleStatusChange(order.id, value)
                            }
                          >
                            <SelectTrigger className="w-[130px]">
                              <SelectValue>
                                <Badge className={statusColors[order.status]}>{order.status}</Badge>
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="processing">Processing</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={order.paymentStatus}
                            onValueChange={(value: Orders["paymentStatus"]) =>
                              handlePaymentStatusChange(order.id, value)
                            }
                          >
                            <SelectTrigger className="w-[130px]">
                              <SelectValue>
                                <Badge className={paymentStatusColors[order.paymentStatus]}>
                                  {order.paymentStatus}
                                </Badge>
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="paid">Paid</SelectItem>
                              <SelectItem value="failed">Failed</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-right">
                          {`Ksh ${order.total_amount.toLocaleString()}`}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => (window.location.href = `/dashboard/orders/${order.id}`)}
                          >
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {orders.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                          No orders found. Try adjusting your filters.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-muted-foreground">
                  Showing {orders.length} of {meta.total} orders
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={filters.page === 1}
                    onClick={() => setFilters({ ...filters, page: filters.page! - 1 })}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={filters.page === meta.last_page}
                    onClick={() => setFilters({ ...filters, page: filters.page! + 1 })}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
