import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";

/**
 * Landing page for /payment. A payment always belongs to an order, so this
 * route points at the order list instead of 404ing.
 */
export default function PaymentIndexPage() {
  return (
    <div className="min-h-[calc(100dvh-80px)] bg-background">
      <section className="bg-mesh">
        <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="card-surface rounded-3xl p-8">
            <h1 className="font-display text-3xl font-semibold tracking-[-0.01em] text-foreground sm:text-4xl">
              Payments
            </h1>
            <p className="mt-3 text-muted-foreground">
              Payments are started from an order. Open your orders, choose the
              one you want to settle and complete checkout from there.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/dashboard/orders" className={buttonVariants()}>
                View my orders
              </Link>
              <Link href="/product" className={buttonVariants({ variant: "outline" })}>
                Continue shopping
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
