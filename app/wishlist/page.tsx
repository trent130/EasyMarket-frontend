"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { marketplaceApiService } from "@/services/api/marketplace";
import { WishlistItem } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Heart, ShoppingCart, Trash2, ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { LoadingState } from "@/components/LoadingState";
import { ensureArray } from "@/utils/arrayUtils";
import { ClientSafeIcon } from "@/components/ClientSafeIcon";
import { useAppContext } from "@/AppContext";
import { isViewerSeller } from "@/utils/cardActions";
import { canBuyProduct } from "@/utils/cart";

export default function WishlistPage() {
  const { removeFromWishlist, user, getCartQuantity } = useAppContext();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingItem, setPendingItem] = useState<number | null>(null);

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoading(true);
        const wishlist = await marketplaceApiService.getWishlist();
        setWishlistItems(ensureArray(wishlist));
      } catch (e: unknown) {
        console.error("Failed to fetch wishlist:", e);
        setWishlistItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  const handleRemoveFromWishlist = async (item: WishlistItem) => {
    if (pendingItem !== null) return;
    setPendingItem(item.id);
    try {
      // Update AppContext as well so hearts elsewhere clear immediately.
      await removeFromWishlist(item.product.id);
      setWishlistItems((prevItems) => prevItems.filter((entry) => entry.id !== item.id));
      toast.success("Product removed from wishlist.");
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to remove product from wishlist";
      toast.error("Error", { description: errorMessage });
    } finally {
      setPendingItem(null);
    }
  };

  const handleAddToCart = async (productId: number) => {
    if (pendingItem !== null) return;
    setPendingItem(productId);
    try {
      await marketplaceApiService.addToCart({ product: productId, quantity: 1 });
      toast.success("Product added to cart.");
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to add product to cart";
      toast.error("Error", { description: errorMessage });
    } finally {
      setPendingItem(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-background">
        <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
          <LoadingState variant="skeleton" count={6} className="h-[280px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background">
      <section className="bg-mesh">
        <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
          <Link href="/product" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="mr-2 h-4 w-4" /> Continue Shopping
          </Link>
          <div className="mt-6 flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Wishlist
            </div>
            <h1 className="text-3xl font-semibold text-foreground sm:text-4xl font-display">My wishlist</h1>
            <p className="text-sm text-muted-foreground">
              {wishlistItems.length} {wishlistItems.length === 1 ? "item" : "items"} saved
            </p>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
        {wishlistItems.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Save items you love to your wishlist and shop them later."
            actionLabel="Browse Products"
            actionHref="/product"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlistItems.map((item: WishlistItem) => {
              const viewerIsSeller = isViewerSeller(user?.id, item.product.sellerUserId);
              const canAdd = canBuyProduct(
                user?.id,
                item.product.sellerUserId,
                item.product.availableStock,
                getCartQuantity(item.product.id)
              );
              const outOfStock = (item.product.availableStock ?? 0) <= 0;
              const productName = item.product.title || 'this product';
              const cartActionLabel = viewerIsSeller
                ? `This is your own listing, so you cannot add ${productName} to your cart`
                : outOfStock
                  ? `${productName} is sold out`
                  : !canAdd
                    ? `Maximum quantity of ${productName} already in cart`
                    : `Add ${productName} to cart`;
              return (
              <div key={item.id} className="card-surface group flex h-full flex-col rounded-3xl overflow-hidden">
                <div className="relative">
                  <Image
                    src={item.product.image || item.product.imageUrl || "/placeholder.jpg"}
                    alt={item.product.title || "Product image"}
                    width={300}
                    height={200}
                    className="w-full h-48 object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <Link href={`/product/${item.product.slug || item.product.id}`} className="hover:underline">
                    <h3 className="text-lg font-semibold text-foreground mb-2 line-clamp-2">
                      {item.product.title}
                    </h3>
                  </Link>
                  <div className="flex items-center gap-2 mb-2">
                    {item.product.condition && (
                      <Badge variant="secondary" className="text-xs">
                        {item.product.condition}
                      </Badge>
                    )}
                    {item.product.categoryName && (
                      <Badge variant="outline" className="text-xs">
                        {item.product.categoryName}
                      </Badge>
                    )}
                  </div>
                  <p className="text-2xl font-semibold text-primary mb-2">
                    Ksh {item.product.price?.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Seller: {item.product.student?.username || "Unknown"}
                  </p>
                  <div className="mt-auto flex gap-2">
                    <Button
                      onClick={() => handleAddToCart(item.product.id)}
                      disabled={pendingItem !== null || !canAdd}
                      aria-busy={pendingItem === item.product.id}
                      title={viewerIsSeller ? 'This is your own listing' : undefined}
                      aria-label={cartActionLabel}
                      className="flex-1"
                    >
                      <ClientSafeIcon icon={ShoppingCart} className="mr-2 h-4 w-4" />
                      {viewerIsSeller
                        ? "Your listing"
                        : outOfStock
                          ? "Sold out"
                          : !canAdd
                            ? "Max in cart"
                            : "Add to Cart"}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`Remove ${item.product.title || 'item'} from wishlist`}
                      onClick={() => handleRemoveFromWishlist(item)}
                      disabled={pendingItem !== null}
                      aria-busy={pendingItem === item.id}
                      className="text-destructive hover:text-destructive/80 hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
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
  );
}
