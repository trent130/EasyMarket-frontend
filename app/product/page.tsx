"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import ProductList from "@/components/Product/ProductList";
import { ProductGridSkeleton } from "@/components/ui/skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
import { ClientSafeIcon } from "@/components/ClientSafeIcon";

function ProductListFallback() {
  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <div className="w-full lg:w-1/4">
        {/* ProductFilter is a 48px icon button below 900px, a full panel until
            lg, then the sidebar. Match each so the fallback does not shift. */}
        <Skeleton className="h-12 w-12 rounded-full min-[900px]:h-96 min-[900px]:w-full min-[900px]:rounded-3xl" />
      </div>
      <div className="w-full lg:w-3/4">
        <Skeleton className="mb-6 h-8 w-1/3 rounded-full" />
        <ProductGridSkeleton count={9} />
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <div className="min-h-[100dvh] bg-background">
      <section className="bg-mesh">
        <div className="container mx-auto px-4 py-14 sm:px-6 lg:px-16">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Marketplace
              </div>
              <h1 className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl font-display">
                Browse the campus marketplace
              </h1>
              <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                Discover verified listings, compare prices, and grab the best student deals.
              </p>
            </div>
            <Button variant="outline" className="border-border" asChild>
              <Link href="/category">
                Explore Categories <ClientSafeIcon icon={ArrowUpRight} className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
        <Suspense fallback={<ProductListFallback />}>
          <ProductList />
        </Suspense>
      </div>
    </div>
  );
}
