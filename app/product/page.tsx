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
        <Skeleton className="h-12 w-12 rounded-full min-[900px]:h-96 min-[900px]:w-full min-[900px]:rounded-2xl" />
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
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-[-0.01em] text-foreground sm:text-4xl">
                Browse the campus marketplace
              </h1>
              <p className="mt-2 text-muted-foreground">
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

      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Suspense fallback={<ProductListFallback />}>
          <ProductList />
        </Suspense>
      </div>
    </div>
  );
}
