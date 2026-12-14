"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CreditCard,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { marketplaceApiService } from "@/services/api/marketplace";
import ordersApiService from "@/services/api/orders";
import { useAppContext } from "@/AppContext";
import { CartItem } from "@/types/marketplace";
import Link from "next/link";
import Image from "next/image";
import { ClientSafeIcon } from "@/components/ClientSafeIcon";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { isViewerSeller } from "@/utils/cardActions";
import { canBuyProduct } from "@/utils/cart";

export default function CartPage() {
  const router = useRouter();
  const { refreshCart, user } = useAppContext();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  const [pendingItem, setPendingItem] = useState<number | string | null>(null);
  const checkoutInProgress = useRef(false);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    setLoading(true);
    setCartError(null);
    try {
      const cartData = await marketplaceApiService.getCart();
      if (cartData && Array.isArray(cartData)) {
        setCart(cartData);
      } else {
        console.warn("Cart API returned non-array items:", cartData);
        throw new Error("Cart data was not in the expected format.");
      }
    } catch (e: unknown) {
      console.error("Failed to load cart:", e);
      setCartError("We couldn't load your cart. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromCart = async (productId: number | string) => {
    const id = typeof productId === "string" ? parseInt(productId, 10) : productId;
    if (pendingItem === id) return;

    try {
      const cartItem = cart.find((item) => item.id === id || item.product.id === id);
      if (!cartItem) {
        console.error("Cart item not found for ID:", id);
        return;
      }
      setPendingItem(id);
      await marketplaceApiService.removeFromCart(cartItem.product.id);
      setCart((prevCart) =>
        Array.isArray(prevCart) ? prevCart.filter((item) => item.id !== id && item.product.id !== id) : []
      );
      await refreshCart();
      toast.success("Product removed from cart.");
    } catch (e: unknown) {
      console.error("Failed to remove item from cart:", e);
      toast.error("Could not remove item", { description: "Please try again." });
    } finally {
      setPendingItem(null);
    }
  };

  const handleUpdateQuantity = async (productId: number | string, newQuantity: number) => {
    if (newQuantity <= 0) {
      await handleRemoveFromCart(productId);
      return;
    }

    const id = typeof productId === "string" ? parseInt(productId, 10) : productId;
    if (pendingItem === id) return;

    try {
      const cartItem = cart.find((item) => item.id === id || item.product.id === id);
      if (!cartItem) {
        console.error("Cart item not found for ID:", id);
        return;
      }

      setPendingItem(id);
      await marketplaceApiService.updateCartItem(cartItem.product.id, { quantity: newQuantity });

      setCart((prevCart) =>
        Array.isArray(prevCart)
          ? prevCart.map((item) =>
              item.id === id || item.product.id === id ? { ...item, quantity: newQuantity } : item
            )
          : []
      );
      await refreshCart();
      toast.success("Cart quantity updated.");
    } catch (e: unknown) {
      console.error("Failed to update cart quantity:", e);
      toast.error("Could not update quantity", { description: "Please try again." });
    } finally {
      setPendingItem(null);
    }
  };

  const subtotal = Array.isArray(cart)
    ? cart.reduce((sum, item) => {
        const price = item.price || 0;
        const quantity = item.quantity || 0;
        return sum + price * quantity;
      }, 0)
    : 0;
  const serviceFee = Math.round(subtotal * 0.02);
  const total = subtotal + serviceFee;

  const handleCheckout = async () => {
    if (checkoutInProgress.current) return;

    checkoutInProgress.current = true;
    setCheckoutLoading(true);
    setCheckoutError(null);

    try {
      const order = await ordersApiService.createOrder({
        items: cart.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
        payment_method: "MPESA",
      });

      // The backend clears the cart when the order is created.
      await refreshCart();
      router.push(`/payment/${order.id}`);
    } catch (error: unknown) {
      setCheckoutError(
        error instanceof Error ? error.message : "Unable to create your order. Please try again.",
      );
    } finally {
      checkoutInProgress.current = false;
      setCheckoutLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-background" role="status" aria-live="polite">
        <span className="sr-only">Loading your cart</span>
        <section className="bg-mesh">
          <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
            <Skeleton className="h-4 w-36 rounded" />
            <div className="mt-6 flex flex-col gap-3">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-9 w-52 rounded" />
              <Skeleton className="h-4 w-28 rounded" />
            </div>
          </div>
        </section>
        <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[2fr,1fr]">
            <div className="card-surface rounded-3xl p-6">
              <div className="space-y-6">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <Skeleton className="h-20 w-20 shrink-0 rounded-2xl" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-2/3 rounded" />
                      <Skeleton className="h-4 w-full rounded" />
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </div>
                    <Skeleton className="h-10 w-28 rounded-md" />
                    <Skeleton className="h-10 w-20 rounded-md" />
                    <Skeleton className="h-10 w-10 rounded-md" />
                  </div>
                ))}
              </div>
            </div>
            <div className="card-surface h-fit rounded-3xl p-6">
              <Skeleton className="mb-4 h-6 w-40 rounded" />
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex justify-between">
                    <Skeleton className="h-4 w-24 rounded" />
                    <Skeleton className="h-4 w-16 rounded" />
                  </div>
                ))}
                <Skeleton className="h-px w-full rounded" />
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-14 rounded" />
                  <Skeleton className="h-5 w-24 rounded" />
                </div>
              </div>
              <Skeleton className="mt-6 h-11 w-full rounded-md" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cartError) {
    return (
      <div className="min-h-[100dvh] bg-background">
        <div className="container mx-auto px-4 py-16 sm:px-6 lg:px-16">
          <div className="card-surface rounded-3xl p-8 text-center" role="alert">
            <p className="text-sm text-destructive">{cartError}</p>
            <Button type="button" variant="outline" className="mt-6" onClick={loadCart}>
              Try again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!Array.isArray(cart) || cart.length === 0) {
    return (
      <div className="min-h-[100dvh] bg-background">
        <div className="container mx-auto px-4 py-16 sm:px-6 lg:px-16">
          <EmptyState
            icon={ShoppingCart}
            title="Your cart is empty"
            description="Looks like you haven't added anything to your cart yet. Start shopping to add items!"
            actionLabel="Continue Shopping"
            actionHref="/product"
          />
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
              Cart
            </div>
            <h1 className="text-3xl font-semibold text-foreground sm:text-4xl font-display">Shopping cart</h1>
            <p className="text-sm text-muted-foreground">
              {Array.isArray(cart) ? cart.length : 0} {Array.isArray(cart) && cart.length === 1 ? "item" : "items"} in your cart
            </p>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[2fr,1fr]">
          <div className="card-surface rounded-3xl p-6">
            <div className="space-y-6">
              {Array.isArray(cart)
                ? cart.map((item, index) => {
                    const product = item.product || {};
                    const itemId = item.id || index;
                    const quantity = item.quantity || 1;
                    const price = item.price || 0;
                    const isOwnListing = isViewerSeller(user?.id, product.sellerUserId);
                    const canIncrease = canBuyProduct(
                      user?.id,
                      product.sellerUserId,
                      product.availableStock,
                      quantity
                    );

                    return (
                      <div key={itemId}>
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                          <div className="flex-shrink-0">
                            <Image
                              src={product.image || product.imageUrl || "/placeholder.jpg"}
                              alt={product.title || "Product"}
                              width={80}
                              height={80}
                              className="h-20 w-20 rounded-2xl object-cover"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-semibold text-foreground truncate">
                              {product.title || "Product"}
                            </h3>
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {product.description || "No description available"}
                            </p>
                            <div className="flex items-center gap-2 mt-3">
                              <Badge variant="secondary" className="text-xs">
                                {product.condition || "New"}
                              </Badge>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleUpdateQuantity(itemId, quantity - 1)}
                              aria-label={`Decrease quantity of ${product.title || "product"}`}
                              disabled={pendingItem === itemId}
                            >
                              <Minus className="h-3 w-3" aria-hidden="true" />
                            </Button>
                            <span className="w-8 text-center text-sm font-medium" aria-live="polite">{quantity}</span>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleUpdateQuantity(itemId, quantity + 1)}
                              aria-label={`Increase quantity of ${product.title || "product"}`}
                              disabled={pendingItem === itemId || !canIncrease}
                              title={
                                isOwnListing
                                  ? 'This is your own listing'
                                  : !canIncrease
                                    ? 'Maximum available quantity reached'
                                    : undefined
                              }
                            >
                              <Plus className="h-3 w-3" aria-hidden="true" />
                            </Button>
                          </div>

                          <div className="text-right">
                            <p className="text-lg font-semibold text-foreground">Ksh {(price * quantity).toLocaleString()}</p>
                            <p className="text-sm text-muted-foreground">Ksh {price.toLocaleString()} each</p>
                          </div>

                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveFromCart(itemId)}
                            aria-label={`Remove ${product.title || "product"} from cart`}
                            disabled={pendingItem === itemId}
                            className="text-destructive hover:text-destructive/80 hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>
                        {index < cart.length - 1 && <Separator className="mt-6" />}
                      </div>
                    );
                  })
                : null}
            </div>
          </div>

          <div className="card-surface rounded-3xl p-6 h-fit">
            <h2 className="text-lg font-semibold text-foreground mb-4 font-display">Order summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium text-foreground">Ksh {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Service fee (2%)</span>
                <span className="font-medium text-foreground">Ksh {serviceFee.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery</span>
                <span className="font-medium text-primary">Campus pickup</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-semibold text-foreground">
                <span>Total</span>
                <span>Ksh {total.toLocaleString()}</span>
              </div>
            </div>

            {checkoutError && (
              <div role="alert" className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                <p>{checkoutError}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={handleCheckout}
                  disabled={checkoutLoading}
                >
                  Try again
                </Button>
              </div>
            )}

            <Button
              type="button"
              className="w-full mt-6"
              size="lg"
              onClick={handleCheckout}
              disabled={checkoutLoading}
              aria-busy={checkoutLoading}
            >
              <ClientSafeIcon icon={CreditCard} className="mr-2 h-4 w-4" />
              {checkoutLoading ? "Creating order..." : "Pay with M-Pesa"}
            </Button>

            <div className="mt-4 text-center text-xs text-muted-foreground">
              Secured by Safaricom M-Pesa · Campus pickup arranged with seller
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
