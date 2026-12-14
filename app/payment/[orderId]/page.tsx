"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PaymentForm } from "@/components/Payment/PaymentForm";
import ordersApiService from "@/services/api/orders";
import type { Order } from "@/types/orders";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

export default function PaymentPage({ params }: { params: Promise<{ orderId: string }> }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    const getParams = async () => {
      const resolvedParams = await params;
      setOrderId(resolvedParams.orderId);
    };
    getParams();
  }, [params]);

  useEffect(() => {
    if (!orderId) return;

    const fetchOrder = async () => {
      try {
        const data = await ordersApiService.getOrder(Number(orderId));
        setOrder(data);
      } catch {
        setError("Failed to load order details");
      }
    };

    fetchOrder();
  }, [orderId]);

  const handlePaymentSuccess = (transactionId: string) => {
    router.push(`/payment/success?transactionId=${transactionId}&orderId=${orderId}`);
  };

  const handlePaymentError = (error: string) => {
    setError(error);
  };

  if (error) {
    return (
      <div className="min-h-[calc(100dvh-80px)] bg-background flex items-center justify-center px-4">
        <div className="card-surface w-full max-w-md rounded-3xl p-8 text-center">
          <h1 className="text-xl font-semibold text-destructive font-display">Payment error</h1>
          <p className="mt-3 text-sm text-muted-foreground">{error}</p>
          <Button onClick={() => router.back()} className="mt-6 w-full">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[calc(100dvh-80px)] bg-background flex items-center justify-center" role="status">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-muted border-t-primary" />
        <span className="sr-only">Loading order details</span>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100dvh-80px)] bg-background">
      <section className="bg-mesh">
        <div className="container mx-auto px-4 py-14 sm:px-6 lg:px-16">
          <div className="card-surface rounded-3xl p-8">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Checkout
              </div>
              <h1 className="mt-4 text-2xl font-semibold text-foreground sm:text-3xl font-display">
                Complete your payment
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">Order #{orderId}</p>
            </div>

            <div className="border-t border-border pt-8">
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-foreground mb-2 font-display">Order summary</h2>
                <div className="rounded-2xl border border-border bg-background/70 p-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Order total</span>
                    <span className="font-semibold text-foreground">{formatPrice(Number(order.total_amount))}</span>
                  </div>
                </div>
              </div>

              <PaymentForm
                orderId={order.id}
                amount={Number(order.total_amount)}
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
