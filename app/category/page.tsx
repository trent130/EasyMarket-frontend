"use client";

import React, { Suspense, useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { productsApiService } from "@/services/api/products";
import { Category } from "@/types/product";
import { EmptyState } from "@/components/ui/empty-state";
import { Folder, Package, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ClientSafeIcon } from "@/components/ClientSafeIcon";

const CategoryPageContent = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  // Seeded footer links use /category?name=...; older deep links use
  // ?category= or ?q=.
  const filter =
    searchParams.get("category") ??
    searchParams.get("name") ??
    searchParams.get("q") ??
    "";

  // Deep links such as /category?category=3 (or ?q=books) filter the grid
  // instead of being silently ignored.
  const visibleCategories = useMemo(() => {
    if (!filter) return categories;
    const needle = filter.toLowerCase();
    return categories.filter(
      (category) =>
        String(category.id) === filter ||
        category.slug?.toLowerCase() === needle ||
        category.name.toLowerCase().includes(needle)
    );
  }, [categories, filter]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await productsApiService.getCategories();
        setCategories(data);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-background">
        <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-3xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="min-h-[100dvh] bg-background">
        <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
          <EmptyState
            icon={Folder}
            title="No categories found"
            description="Categories will appear here once they are added."
            actionLabel="Browse Products"
            actionHref="/product"
          />
        </div>
      </div>
    );
  }

  if (visibleCategories.length === 0) {
    return (
      <div className="min-h-[100dvh] bg-background">
        <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
          <EmptyState
            icon={Folder}
            title="No matching categories"
            description={`Nothing matches “${filter}”. Try another filter or browse them all.`}
            actionLabel="View all categories"
            actionHref="/category"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background">
      <section className="bg-mesh">
        <div className="container mx-auto px-4 py-14 sm:px-6 lg:px-16">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Categories
              </div>
              <h1 className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl font-display">
                Browse by category
              </h1>
              <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                Jump straight to the gear you need for this semester.
              </p>
              {filter && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Showing categories matching “{filter}”.{" "}
                  <Link href="/category" className="font-semibold text-primary hover:text-primary/80">
                    Clear filter
                  </Link>
                </p>
              )}
            </div>
            <Button variant="outline" className="border-border" asChild>
              <Link href="/product">
                View all products <ClientSafeIcon icon={ArrowUpRight} className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {visibleCategories.map((category) => (
            <Link key={category.id} href={`/product?category=${category.id}`}>
              <div className="card-surface group h-full rounded-3xl p-6 transition-transform duration-slow ease-standard hover:-translate-y-1 active:scale-[0.99]">
                <div className="flex flex-col items-center text-center">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      width={80}
                      height={80}
                      className="rounded-full mb-4 object-cover"
                    />
                  ) : (
                    <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                      <Package className="h-10 w-10 text-primary" />
                    </div>
                  )}
                  <h3 className="text-lg font-semibold text-foreground mb-2">{category.name}</h3>
                  {category.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {category.description}
                    </p>
                  )}
                  {category.productCount !== undefined && (
                    <p className="mt-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      {category.productCount} products
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default function CategoryPage() {
  return (
    <Suspense fallback={null}>
      <CategoryPageContent />
    </Suspense>
  );
}
