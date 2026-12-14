'use client';

import { ShoppingCart, Home } from "lucide-react";
import Link from "next/link";
import { ClientSafeIcon } from '@/components/ClientSafeIcon';
import { buttonVariants } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-background">
      {/* Background Image with a subtle gradient effect */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-t from-background to-card" />
        <div className="absolute inset-0 opacity-50">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="absolute inset-0 transform"
              style={{
                opacity: 0.08,
              }}
            >
              <div className="h-full w-full bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-2xl" />
            </div>
          ))}
        </div>
      </div>

      {/* Content Section */}
      <div className="relative z-10 text-center px-4">
        {/* Icon for shopping cart */}
        <div className="mb-8 flex justify-center">
          <ClientSafeIcon icon={ShoppingCart} className="h-24 w-24 text-primary" aria-hidden="true" />
        </div>
        {/* Main Title */}
        <h1 className="text-7xl font-bold text-foreground mb-4 font-display">404</h1>
        {/* Subheading */}
        <h2 className="text-3xl font-semibold text-foreground/80 mb-6 font-display">Oops! Lost in the Store</h2>
        {/* Description Text */}
        <p className="text-muted-foreground max-w-md mx-auto mb-8">
        It seems the page you&apos;re looking for is out of stock. Let&apos;s help you continue shopping.
        </p>

        {/* Navigation Button: Go Home */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className={`${buttonVariants({ size: 'lg' })} group`}
          >
            <ClientSafeIcon icon={Home} className="mr-2 h-5 w-5 transition-transform group-hover:scale-110 motion-reduce:transition-none" aria-hidden="true" />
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
