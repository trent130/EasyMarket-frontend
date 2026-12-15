"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { marketplaceApiService } from "@/services/api/marketplace";
import { productsApiService } from "@/services/api/products";
import { Category, Product, ProductSearchFilters } from "@/types/product";
import { Button } from "@/components/ui/button";
import { ClientSafeIcon } from "@/components/ClientSafeIcon";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Filter, Heart, Search, ShoppingCart } from "lucide-react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useAppContext } from "@/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { searchListings } from "@/lib/searchListings";
import { isViewerSeller } from "@/utils/cardActions";
import { canBuyProduct } from "@/utils/cart";

function SearchPageContent() {
  const searchParams = useSearchParams();
  const { user, isAuthenticated, getCartQuantity } = useAppContext();
  const { loading: authLoading } = useAuth();
  const query = searchParams.get("q");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filters, setFilters] = useState<ProductSearchFilters>({
    query: query || "",
    category: undefined,
    min_price: 0,
    // Unset means "no cap": sending the slider's display maximum would hide
    // every listing above it.
    max_price: undefined,
    page: 1,
    page_size: 12,
    sort_by: "popularity",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const debouncedQuery = useDebouncedValue(filters.query, 350);
  // Incremented per request so a slow response for an old query cannot
  // overwrite the results of a newer one.
  const requestIdRef = useRef(0);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categoriesData = await productsApiService.getCategories();
        if (Array.isArray(categoriesData)) {
          setCategories(categoriesData);
        } else {
          setCategories([]);
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
        setCategories([]);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const requestId = ++requestIdRef.current;

    // Wait for the session restore before picking an endpoint: the access token
    // lives in memory, so `isAuthenticated` is briefly false on every reload.
    if (authLoading) return;

    const performSearch = async () => {
      if (!debouncedQuery && !filters.category) {
        if (requestId === requestIdRef.current) {
          setProducts([]);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      try {
        const mapSortOption = (sortBy?: string) => {
          switch (sortBy) {
            case "priceAsc":
              return "price_asc";
            case "priceDesc":
              return "price_desc";
            case "newest":
              return "newest";
            case "rating":
            case "popularity":
            default:
              return "relevance";
          }
        };

        const searchResults = await searchListings(
          {
            q: debouncedQuery || "",
            category: filters.category,
            min_price: filters.min_price,
            max_price: filters.max_price,
            sort_by: mapSortOption(filters.sort_by),
            page: filters.page,
          },
          isAuthenticated
        );
        if (requestId !== requestIdRef.current) return;
        setProducts(searchResults);
      } catch (e: unknown) {
        if (requestId !== requestIdRef.current) return;
        console.error("Failed to fetch search results:", e);
        setProducts([]);
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    };

    performSearch();
  }, [authLoading, isAuthenticated, debouncedQuery, filters.category, filters.min_price, filters.max_price, filters.sort_by, filters.page]);

  const handleFilterChange = (field: keyof ProductSearchFilters, value: string | number | boolean | undefined) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const handleAddToCart = async (product: Product) => {
    setPendingAction(`cart-${product.id}`);
    try {
      await marketplaceApiService.addToCart({ product: product.id, quantity: 1 });
      toast.success("Product added to cart successfully.");
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to add to cart";
      toast.error("Uh oh! Something went wrong.", { description: errorMessage });
    } finally {
      setPendingAction(null);
    }
  };

  const handleAddToWishlist = async (product: Product) => {
    setPendingAction(`wishlist-${product.id}`);
    try {
      await marketplaceApiService.addToWishlist(product.id);
      toast.success("Product added to wishlist successfully.");
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to add to wishlist";
      toast.error("Uh oh! Something went wrong.", { description: errorMessage });
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      <section className="bg-mesh">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-[-0.01em] text-foreground sm:text-4xl">
                Search results {query && `for "${query}"`}
              </h1>
              <p className="mt-2 text-muted-foreground">
                Find verified listings from students across your campus.
              </p>
            </div>
            <Button
              variant="outline"
              className="border-border"
              onClick={() => setShowFilters(!showFilters)}
              aria-expanded={showFilters}
              aria-controls="search-filters"
            >
              <ClientSafeIcon icon={Filter} className="mr-2 h-4 w-4" />
              {showFilters ? "Hide Filters" : "Show Filters"}
            </Button>
          </div>
          <form onSubmit={handleSearch} className="mt-8">
            <div className="relative">
              <label htmlFor="marketplace-search" className="sr-only">Search products</label>
              <ClientSafeIcon icon={Search} className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="marketplace-search"
                type="text"
                placeholder="Search products..."
                value={filters.query}
                onChange={(e) => handleFilterChange("query", e.target.value)}
                className="w-full rounded-2xl border border-input bg-background/80 py-3 pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </form>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {showFilters && (
          <div id="search-filters" className="rounded-2xl border border-border bg-card p-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label htmlFor="search-category" className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  Category
                </label>
                <select
                  id="search-category"
                  className="mt-2 w-full rounded-xl border border-input bg-background/80 px-4 py-3 text-sm text-foreground"
                  value={filters.category || ""}
                  onChange={(e) => handleFilterChange("category", e.target.value ? Number(e.target.value) : undefined)}
                >
                  <option value="">All Categories</option>
                  {categories.map((category: Category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="search-sort" className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  Sort by
                </label>
                <select
                  id="search-sort"
                  className="mt-2 w-full rounded-xl border border-input bg-background/80 px-4 py-3 text-sm text-foreground"
                  value={filters.sort_by || "popularity"}
                  onChange={(e) => handleFilterChange("sort_by", e.target.value)}
                >
                  <option value="priceAsc">Price: Low to High</option>
                  <option value="priceDesc">Price: High to Low</option>
                  <option value="newest">Newest First</option>
                  <option value="rating">Highest Rated</option>
                  <option value="popularity">Most Popular</option>
                </select>
              </div>

              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  Price range
                </span>
                <div className="mt-3 grid gap-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-mono">Ksh {filters.min_price ?? 0}</span>
                    <span className="font-mono">Ksh {filters.max_price ?? 50000}</span>
                  </div>
                  <div className="grid gap-2">
                    <input
                      type="range"
                      min={0}
                      max={50000}
                      step={100}
                      value={filters.min_price ?? 0}
                      onChange={(e) => handleFilterChange("min_price", Number(e.target.value))}
                      aria-label="Minimum price"
                      className="w-full"
                    />
                    <input
                      type="range"
                      min={0}
                      max={50000}
                      step={100}
                      value={filters.max_price ?? 50000}
                      onChange={(e) => handleFilterChange("max_price", Number(e.target.value))}
                      aria-label="Maximum price"
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-10">
          {loading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-live="polite">
              <span className="sr-only">Loading products…</span>
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-64 rounded-2xl" />
              ))}
            </div>
          )}

          {!loading && products.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-10">
              <EmptyState
                icon={Search}
                title="No results found"
                description="Try different keywords or adjust your filters"
              />
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product: Product) => {
                const viewerIsSeller = isViewerSeller(user?.id, product.sellerUserId);
                const canAdd = canBuyProduct(
                  user?.id,
                  product.sellerUserId,
                  product.availableStock,
                  getCartQuantity(product.id)
                );
                const outOfStock = (product.availableStock ?? 0) <= 0;
                const productName = product.title || 'this product';
                const cartActionLabel = viewerIsSeller
                  ? `This is your own listing, so you cannot add ${productName} to your cart`
                  : outOfStock
                    ? `${productName} is out of stock`
                    : !canAdd
                      ? `Maximum quantity of ${productName} already in cart`
                      : `Add ${productName} to cart`;
                return (
                <div key={product.id} className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card">
                  <div className="h-48 w-full overflow-hidden relative">
                    <Image
                      src={product.imageUrl || "/placeholder.jpg"}
                      alt={product.title || 'Product image'}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      loading="lazy"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-semibold text-foreground line-clamp-2">{product.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                      {product.description
                        ? `${product.description.slice(0, 100)}${product.description.length > 100 ? "…" : ""}`
                        : "No description available"}
                    </p>
                    <p className="mt-4 font-mono text-xl font-semibold text-primary">
                      Ksh {product.price.toLocaleString()}
                    </p>
                    <div className="mt-auto grid gap-2 pt-5">
                      <Button
                        onClick={() => handleAddToCart(product)}
                        disabled={pendingAction !== null || !canAdd}
                        aria-busy={pendingAction === `cart-${product.id}`}
                        title={viewerIsSeller ? 'This is your own listing' : undefined}
                        aria-label={cartActionLabel}
                      >
                        <ClientSafeIcon icon={ShoppingCart} className="mr-2 h-4 w-4" />
                        {viewerIsSeller
                          ? "Your listing"
                          : outOfStock
                            ? "Out of Stock"
                            : !canAdd
                              ? "Max in cart"
                              : pendingAction === `cart-${product.id}`
                                ? "Adding…"
                                : "Add to Cart"}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleAddToWishlist(product)}
                        disabled={pendingAction !== null}
                        aria-busy={pendingAction === `wishlist-${product.id}`}
                      >
                        <ClientSafeIcon icon={Heart} className="mr-2 h-4 w-4" />
                        {pendingAction === `wishlist-${product.id}` ? "Saving…" : "Wishlist"}
                      </Button>
                      <Button variant="ghost" asChild>
                        <Link href={`/product/${product.slug}`}>
                          View details
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SearchPageFallback() {
  return (
    <div className="min-h-[100dvh] bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <Skeleton className="h-8 w-1/3 rounded" />
          <Skeleton className="h-12 rounded" />
          <Skeleton className="h-8 w-1/4 rounded" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchPageFallback />}>
      <SearchPageContent />
    </Suspense>
  );
}
