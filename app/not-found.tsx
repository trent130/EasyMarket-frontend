'use client';

import { ShoppingCart, Home } from "lucide-react";
import Link from "next/link";
import { ClientSafeIcon } from '@/components/ClientSafeIcon';
import { buttonVariants } from '@/components/ui/button-variants';

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center">
        {/* Icon for shopping cart */}
        <div className="mb-8 flex justify-center">
          <ClientSafeIcon icon={ShoppingCart} className="h-24 w-24 text-primary" aria-hidden="true" />
        </div>
        {/* Main Title */}
        <h1 className="mb-4 font-display text-7xl font-semibold tracking-[-0.01em] text-foreground">404</h1>
        {/* Subheading */}
        <h2 className="mb-6 font-display text-3xl font-semibold text-foreground/80">Oops! Lost in the store</h2>
        {/* Description Text */}
        <p className="mx-auto mb-8 max-w-md text-muted-foreground">
        It seems the page you&apos;re looking for is out of stock. Let&apos;s help you continue shopping.
        </p>

        {/* Navigation Button: Go Home */}
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            href="/"
            className={buttonVariants({ size: 'lg' })}
          >
            <ClientSafeIcon icon={Home} className="mr-2 h-5 w-5" aria-hidden="true" />
            Go to Homepage
          </Link>

          {/* Suggestion Button: Shop Now */}
          <Link
            href="/product"
            className={buttonVariants({ variant: 'outline', size: 'lg' })}
          >
            <ClientSafeIcon icon={ShoppingCart} className="mr-2 h-5 w-5" aria-hidden="true" />
            Start Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
