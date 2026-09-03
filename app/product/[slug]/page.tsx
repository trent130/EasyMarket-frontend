"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  BadgeCheck,
  Calendar,
  ChevronRight,
  Package,
  Star,
  User,
} from "lucide-react";
import {
  formatPrice,
  formatDate,
  formatNumber,
  getConditionInfo,
  getStockStatus,
} from "../../../lib/utils";
import type { Product } from "@/types/product";
import { isValidSlug } from "@/utils/validation";
import { productsApiService } from "@/services/api/products";
import { ResponsiveProductImage } from "@/components/Product/ResponsiveProductImage";
import { Button } from "@/components/ui/button";
import { ClientSafeIcon } from "@/components/ClientSafeIcon";

interface ProductDetailParams {
  [key: string]: string;
  slug: string;
}

const RatingStars = ({ value, count = 5 }: { value: number; count?: number }) => {
  const rounded = Math.round(value);
  return (
      <div className="flex items-center gap-2" role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
        <div className="flex items-center gap-1">
          {Array.from({ length: count }).map((_, index) => (
            <Star
              key={index}
              aria-hidden="true"
            className={`h-4 w-4 ${
              index < rounded ? "text-accent fill-current" : "text-muted-foreground/40"
            }`}
          />
        ))}
      </div>
      <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
        {value.toFixed(1)} / 5
      </span>
    </div>
  );
};

export default function ProductDetail() {
  const params = useParams<ProductDetailParams>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      setError(null);

      try {
        const slug = params.slug;
        if (!slug || typeof slug !== "string") {
          throw new Error("Invalid slug");
        }
        if (!isValidSlug(slug)) {
          throw new Error("Invalid slug format");
        }

        const data = await productsApiService.getProductBySlug(slug);
        if (!data) {
          throw new Error("No product data found");
        }

        setProduct(data);
      } catch (error) {
        console.error("Failed to fetch product details:", error);
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError("Failed to load product details");
        }
      } finally {
        setLoading(false);
      }
    };

    if (params.slug) {
      loadProduct();
    }
  }, [params.slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <section className="bg-mesh">
          <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
            <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr,0.9fr]">
              <div className="animate-pulse bg-muted rounded-2xl aspect-square w-full" />
              <div className="animate-pulse flex flex-col gap-4 p-8">
                <div className="bg-muted rounded-2xl h-4 w-24" />
                <div className="bg-muted rounded-2xl h-10 w-3/4" />
                <div className="bg-muted rounded-2xl h-6 w-1/3" />
                <div className="bg-muted rounded-2xl h-8 w-1/4 mt-2" />
                <div className="bg-muted rounded-2xl h-20 w-full mt-4" />
                <div className="bg-muted rounded-2xl h-24 w-full mt-4" />
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-16 sm:px-6 lg:px-16">
          <div className="card-surface rounded-3xl p-8 text-center">
            <p className="text-sm text-destructive">{error || "Unable to load product details"}</p>
            <Button variant="outline" className="mt-6 border-border" asChild>
              <Link href="/product">
                Back to products
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const { label: conditionLabel } = getConditionInfo(product.condition);
  const stockStatus = getStockStatus(product.availableStock);
  const stockBadgeClass =
    stockStatus.color === "error"
      ? "text-destructive bg-destructive/10"
      : "text-foreground bg-secondary";

  return (
    <div className="min-h-screen bg-background">
      <section className="bg-mesh">
        <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/product" className="hover:text-primary">
              Products
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span aria-current="page">{product.title || "Product"}</span>
          </div>
          <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr,0.9fr]">
            <div className="card-surface rounded-3xl p-6">
              <ResponsiveProductImage
                src={product.imageUrl || "/placeholder.jpg"}
                alt={product.title || "Product image"}
                priority={true}
              />
            </div>
            <div className="card-surface rounded-3xl p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Listing details
              </div>
              <h1 className="mt-5 text-3xl font-semibold text-foreground sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
                {product.title}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  {conditionLabel}
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${stockBadgeClass}`}>
                  {stockStatus.message}
                </span>
              </div>
              {product.reviews && (
                <div className="mt-4">
                  <RatingStars value={product.reviews.average || 0} />
                  <p className="text-xs text-muted-foreground mt-1">
                    ({product.reviews.count || 0} reviews)
                  </p>
                </div>
              )}
              <p className="mt-6 text-3xl font-semibold text-primary">
                {formatPrice(product.price)}
              </p>
              <p className="mt-4 text-sm text-muted-foreground">
                {product.description}
              </p>

              {product.student && (
                <div className="mt-8 rounded-2xl border border-border bg-background/70 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <ClientSafeIcon icon={User} className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">Seller information</p>
                      <p className="text-xs text-muted-foreground">
                        {product.student.username || "Unknown"}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center justify-between">
                      <span>Rating</span>
                      <RatingStars value={product.student.rating || 0} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Products</span>
                      <span className="text-foreground">{product.student.products_count || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Member since</span>
                      <span className="text-foreground">
                        {product.student.joined_date ? formatDate(product.student.joined_date) : "Unknown"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
        <div className="grid gap-8 lg:grid-cols-[1.2fr,0.8fr]">
          {product.variants && (
            <div className="card-surface rounded-3xl p-6">
              <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                <ClientSafeIcon icon={Package} className="h-4 w-4 text-primary" />
                Available options
              </div>
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      <th className="pb-3">Option</th>
                      <th className="pb-3">SKU</th>
                      <th className="pb-3 text-right">Adjustment</th>
                      <th className="pb-3 text-right">Final price</th>
                      <th className="pb-3 text-right">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="text-foreground">
                    <tr className="border-t border-border">
                      <td className="py-3">
                        <div className="font-semibold">{product.variants.name}</div>
                      </td>
                      <td className="py-3 text-muted-foreground">{product.variants.sku}</td>
                      <td className="py-3 text-right text-muted-foreground">
                        {formatPrice(product.variants.priceAdjustment)}
                      </td>
                      <td className="py-3 text-right font-semibold">
                        {formatPrice(product.variants.finalPrice)}
                      </td>
                      <td className="py-3 text-right">{product.variants.availableStock}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {product.statistics && (
            <div className="card-surface rounded-3xl p-6">
              <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                <ClientSafeIcon icon={BadgeCheck} className="h-4 w-4 text-primary" />
                Product statistics
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-background/70 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Total sales</p>
                  <p className="mt-2 text-lg font-semibold text-foreground">
                    {formatNumber(product.statistics.totalSales || 0)}
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-background/70 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Revenue</p>
                  <p className="mt-2 text-lg font-semibold text-foreground">
                    {formatPrice(product.statistics.totalRevenue || 0)}
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-background/70 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Views</p>
                  <p className="mt-2 text-lg font-semibold text-foreground">
                    {formatNumber(product.statistics.viewsCount || 0)}
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-background/70 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Rating</p>
                  <p className="mt-2 text-lg font-semibold text-foreground">
                    {(product.statistics.averageRating || 0).toFixed(1)}
                  </p>
                </div>
              </div>
              {product.statistics.lastSaleDate && (
                <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
                  <ClientSafeIcon icon={Calendar} className="h-4 w-4" />
                  Last sale on {formatDate(product.statistics.lastSaleDate)}
                </div>
              )}
            </div>
          )}
        </div>

        {product.reviews && product.reviews.recent && product.reviews.recent.length > 0 && (
          <div className="mt-10">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              <ClientSafeIcon icon={Star} className="h-4 w-4 text-accent" />
              Recent reviews
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {product.reviews.recent.map((review) => (
                <div key={review.id} className="card-surface rounded-3xl p-5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">{review.reviewer_name}</span>
                    <span>{formatDate(review.created_at)}</span>
                  </div>
                  <div className="mt-3">
                    <RatingStars value={review.rating} />
                  </div>
                  <p className="mt-4 text-sm text-muted-foreground">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
