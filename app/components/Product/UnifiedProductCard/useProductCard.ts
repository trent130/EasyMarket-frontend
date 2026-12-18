"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAppContext } from "../../../AppContext";
import { messagesApi } from '@/services/api/messages';
import { contactSeller, isViewerSeller } from '@/utils/cardActions';
import { Product } from "@/types/product";
import { canBuyProduct } from '@/utils/cart';
import { conditionInfo } from './conditionInfo';

export type ProductCardModel = ReturnType<typeof useProductCard>;

export function useProductCard(product: Product) {
  // All hooks must be called unconditionally at the top level
  const { addToCart, getCartQuantity, wishlist, addToWishlist, removeFromWishlist, user } = useAppContext();
  const [isWishlisted, setIsWishlisted] = useState(() => Boolean(product.isWishlisted));
  const [showChat, setShowChat] = useState(false);
  const [message, setMessage] = useState('');
  const [pendingAction, setPendingAction] = useState<'cart' | 'wishlist' | null>(null);
  const [sendingMessage, setSendingMessage] = useState(false);
  const wishlistToggled = useRef(false);
  const router = useRouter();
  const quantityInCart = getCartQuantity(product.id);
  const viewerIsSeller = isViewerSeller(user?.id, product.sellerUserId);
  const canAdd = canBuyProduct(user?.id, product.sellerUserId, product.availableStock, quantityInCart);

  // A fresh product prop is the source of truth and re-arms context syncing.
  useEffect(() => {
    wishlistToggled.current = false;
    setIsWishlisted(Boolean(product.isWishlisted));
  }, [product.id, product.isWishlisted]);

  // Adopt wishlist changes from AppContext (the initial load, or removals made
  // on the wishlist page), but never let a stale context entry override an
  // optimistic toggle. `pendingAction` is a dependency so a context change
  // that arrived mid-toggle is replayed once the request settles.
  const lastWishlistRef = useRef(wishlist);
  useEffect(() => {
    if (wishlistToggled.current) return;
    if (lastWishlistRef.current === wishlist) return;
    lastWishlistRef.current = wishlist;
    setIsWishlisted(wishlist.some(item => item.id === product.id));
  }, [wishlist, product.id, pendingAction]);

  const canContactSeller =
    product.sellerUserId !== undefined &&
    product.sellerUserId !== null &&
    !viewerIsSeller;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (pendingAction) return;
    setPendingAction('cart');

    try {
      if (canAdd) {
        // Use context's addToCart which now calls the API
        await addToCart(product);
        toast.success("Added to cart", {
          description: `${product.title} has been added to your cart.`,
        });
      } else {
        toast.error("Out of Stock", { description: "This product is currently out of stock." });
      }
    } catch (error: unknown) {
      const description = error instanceof Error
        ? error.message
        : "Failed to add product to cart. Please try again.";
      toast.error("Error", { description });
    } finally {
      setPendingAction(null);
    }
  };

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (pendingAction) return;

    const next = !isWishlisted;
    wishlistToggled.current = true;
    setPendingAction('wishlist');
    setIsWishlisted(next); // optimistic

    try {
      if (next) {
        await addToWishlist(product);
        toast.success("Added to wishlist", {
          description: `${product.title} has been added to your wishlist.`,
        });
      } else {
        await removeFromWishlist(product.id);
        toast.success("Removed from wishlist", {
          description: `${product.title} has been removed from your wishlist.`,
        });
      }
    } catch (error: unknown) {
      wishlistToggled.current = false;
      setIsWishlisted(!next); // rollback
      const description = error instanceof Error
        ? error.message
        : "Failed to update wishlist. Please try again.";
      toast.error("Error", { description });
    } finally {
      // Re-arm context syncing once the optimistic update has settled.
      wishlistToggled.current = false;
      setPendingAction(null);
    }
  };

  const handleSendMessage = async () => {
    const content = message.trim();
    if (!content || sendingMessage) return;

    setSendingMessage(true);
    try {
      await contactSeller(messagesApi, {
        sellerUserId: product.sellerUserId,
        productId: product.id,
        message: content,
      });
      setShowChat(false);
      setMessage('');
      toast.success("Message sent", { description: "Your message has been sent to the seller." });
    } catch (error) {
      // Keep the dialog open so the message is not lost.
      toast.error("Message not sent", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setSendingMessage(false);
    }
  };

  // Safely access product properties with fallbacks
  const condition = product.condition || 'good';
  const info = conditionInfo[condition] || conditionInfo.good;
  const stock = product.availableStock ?? 0;
  const productSlug = product.slug || product.id?.toString() || '';
  const productName = product.title || 'this product';
  const cartActionLabel = viewerIsSeller
    ? `This is your own listing, so you cannot add ${productName} to your cart`
    : stock <= 0
      ? `${productName} is sold out`
      : !canAdd
        ? `Maximum quantity of ${productName} already in cart`
        : `Add ${productName} to cart`;

  return {
    router,
    isWishlisted,
    showChat,
    setShowChat,
    message,
    setMessage,
    pendingAction,
    sendingMessage,
    viewerIsSeller,
    canAdd,
    canContactSeller,
    handleAddToCart,
    handleWishlistToggle,
    handleSendMessage,
    info,
    stock,
    productSlug,
    cartActionLabel,
  };
}
