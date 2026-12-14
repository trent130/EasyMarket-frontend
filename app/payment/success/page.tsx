"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { paymentApiService } from "@/services/api/payment";
import type { PaymentReceipt } from "@/types/payment";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [error, setError] = useState<string | null>(null);

  const transactionId = searchParams?.get("transactionId");
  const orderId = searchParams?.get("orderId");

  useEffect(() => {
    if (!transactionId || !orderId) {
      setError("Invalid payment information");
      return;
    }

    const fetchReceipt = async () => {
      try {
        const receiptData = await paymentApiService.getPaymentReceipt(transactionId);
        setReceipt(receiptData);
      } catch {
        setError("Failed to load payment receipt");
      }
    };

    fetchReceipt();
  }, [transactionId, orderId]);

  if (error) {
    return (
      <div className="min-h-[calc(100dvh-80px)] bg-background flex items-center justify-center px-4">
        <div className="card-surface w-full max-w-md rounded-2xl p-8 text-center">
          <h1 className="text-xl font-semibold text-destructive font-display">Payment error</h1>
          <p className="mt-3 text-sm text-muted-foreground">{error}</p>
          <Button onClick={() => router.push("/")} className="mt-6 w-full">
            Return to Home
          </Button>
        </div>
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="min-h-[calc(100dvh-80px)] bg-background flex items-center justify-center" role="status">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-muted border-t-primary" />
        <span className="sr-only">Loading payment receipt</span>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100dvh-80px)] bg-background">
      <section className="bg-mesh">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="card-surface rounded-3xl p-8">
            <div className="border-b border-border pb-6">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
                <CheckCircle2 className="h-8 w-8 text-success" />
              </div>
              <h1 className="font-display text-3xl font-semibold tracking-[-0.01em] text-foreground sm:text-4xl">Payment successful</h1>
              <p className="mt-2 text-muted-foreground">
                Thank you for your payment. Your transaction has been completed.
              </p>
            </div>

            <div className="mt-4">
              <h2 className="text-lg font-semibold text-foreground mb-4 font-display">Payment receipt</h2>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>M-Pesa Reference</span>
                  <span className="font-mono font-medium text-foreground">{receipt.transaction_id}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Order ID</span>
                  <span className="font-mono font-medium text-foreground">#{orderId}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Amount paid</span>
                  <span className="font-mono font-medium text-foreground">
                    {formatPrice(receipt.amount)}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Payment method</span>
                  <span className="font-medium text-foreground">{receipt.payment_method}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Date</span>
                  <span className="font-mono font-medium text-foreground">
                    {new Date(receipt.timestamp).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Button onClick={() => router.push("/dashboard/orders")}>View Orders</Button>
              <Button variant="outline" onClick={() => router.push("/product")}>
                Continue Shopping
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="min-h-[calc(100dvh-80px)] bg-background flex items-center justify-center" role="status">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-muted border-t-primary" />
      <span className="sr-only">Loading payment details</span>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
