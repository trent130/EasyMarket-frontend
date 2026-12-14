"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from 'next/image';
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, MessageCircle, ShoppingCart, Star } from "lucide-react";
import { Button } from "../ui/button";
import { useAppContext } from "../../AppContext";
import {
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Card,
    CardContent,
  
    Typography,
    Box,
    Chip
} from '@mui/material';
import { toast } from "sonner";
import { messagesApi } from '@/services/api/messages';
import { contactSeller, isViewerSeller } from '@/utils/cardActions';
import { Product } from "@/types/product";
import { canBuyProduct } from '@/utils/cart';

type ConditionInfo = {
  [K in Product['condition']]: {
    label: string;
    color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
  };
};

const conditionInfo: ConditionInfo = {
  new: { label: 'New', color: 'success' },
  likeNew: { label: 'Like New', color: 'info' },
  good: { label: 'Good', color: 'primary' },
  fair: { label: 'Fair', color: 'warning' },
};

interface ProductCardProps {
  product: Product;
  variant?: 'full' | 'simple';
}

export default function UnifiedProductCard({ product, variant = 'full' }: ProductCardProps) {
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

  // Simple variant for TrendingProducts/FeaturedProducts - render after hooks
  if (variant === 'simple') {
    return <SimpleProductCard product={product} />;
  }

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

  // Don't render if essential data is missing
  if (!product.id && !product.slug) {
    return null;
  }

  return (
    <>
      <Card
        sx={{
          height: '100%',
          width: '100%',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          textDecoration: 'none',
          transition: 'transform var(--motion-standard) var(--ease-standard)',
          '@media (hover: hover) and (pointer: fine)': {
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: 4,
            },
          },
          position: 'relative',
        }}
      >
        {/* Product Image */}
        <Box sx={{ position: 'relative', aspectRatio: '1 / 1', overflow: 'hidden' }}>
          <Link
            href={`/product/${productSlug}`}
            aria-label={`View ${product.title || 'product'}`}
            style={{ display: 'block', width: '100%', height: '100%' }}
          >
            <Image
              src={product.image || product.imageUrl || "/placeholder.jpg"}
              alt={product.title || 'Product image'}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
              style={{
                objectFit: 'cover',
                objectPosition: 'center',
              }}
            />
          </Link>
          
          {/* Action buttons overlay */}
          <Box
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              display: 'flex',
              gap: 1,
              zIndex: 2,
            }}
          >
            <IconButton
              size="small"
              color={isWishlisted ? 'error' : 'default'}
              onClick={handleWishlistToggle}
              disabled={pendingAction !== null}
              aria-label={isWishlisted ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
              aria-pressed={isWishlisted}
              sx={{
                color: 'hsl(var(--foreground))',
                backgroundColor: 'hsl(var(--background) / 0.9)',
                '@media (hover: hover) and (pointer: fine)': {
                  '&:hover': {
                    backgroundColor: 'hsl(var(--background))',
                  },
                },
                '&:active': {
                  backgroundColor: 'hsl(var(--background))',
                  transform: 'scale(0.95)',
                },
              }}
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
            </IconButton>
            <IconButton
              size="small"
              color="primary"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowChat(true);
              }}
              disabled={!canContactSeller || pendingAction !== null}
              title={
                viewerIsSeller
                  ? 'This is your own listing'
                  : canContactSeller
                    ? undefined
                    : 'Seller contact is unavailable for this listing'
              }
              aria-label={
                viewerIsSeller
                  ? `You cannot message yourself about ${product.title}`
                  : canContactSeller
                    ? `Contact seller about ${product.title}`
                    : `Seller contact unavailable for ${product.title}`
              }
              sx={{
                color: 'hsl(var(--foreground))',
                backgroundColor: 'hsl(var(--background) / 0.9)',
                '@media (hover: hover) and (pointer: fine)': {
                  '&:hover': {
                    backgroundColor: 'hsl(var(--background))',
                  },
                },
                '&:active': {
                  backgroundColor: 'hsl(var(--background))',
                  transform: 'scale(0.95)',
                },
              }}
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </IconButton>
          </Box>
        </Box>

        {/* Card Content */}
        <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 2 }}>
          {/* Condition and Rating */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Chip
              label={info.label}
              color={info.color}
              size="small"
              variant="outlined"
            />
            {product.averageRating && (
              <Box sx={{ display: 'flex', alignItems: 'center', color: 'warning.main' }}>
                <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                <Typography variant="caption" sx={{ ml: 0.5 }}>
                  {(product.averageRating || 0).toFixed(1)}
                </Typography>
              </Box>
            )}
          </Box>

          {/* Product Title */}
          <Link href={`/product/${productSlug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
            <Typography
              variant="h6"
              component="h3"
              sx={{
                fontWeight: 600,
                mb: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                minHeight: '3.5rem',
                lineHeight: 1.5,
                '@media (hover: hover) and (pointer: fine)': {
                  '&:hover': { textDecoration: 'underline' },
                },
              }}
            >
              {product.title || 'Untitled Product'}
            </Typography>
          </Link>

          {/* Seller and Category */}
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: 2,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 1,
              WebkitBoxOrient: 'vertical',
            }}
          >
            by {product.student?.username || 'Unknown'} in {product.categoryName || 'Uncategorized'}
          </Typography>

          {/* Price and Stock - Push to bottom */}
          <Box sx={{ mt: 'auto' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" color="primary" sx={{ fontWeight: 600 }}>
                Ksh {typeof product.price === 'string' ? product.price : (product.price || 0).toLocaleString()}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: stock > 0 ? 'success.main' : 'error.main',
                  fontWeight: 500,
                }}
              >
                {stock > 0 ? `${stock} left` : 'Out of Stock'}
              </Typography>
            </Box>

            {/* Action Buttons */}
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size="default"
                variant={canAdd ? "default" : "outline"}
                disabled={!canAdd || pendingAction !== null}
                onClick={handleAddToCart}
                className="flex-1 whitespace-nowrap px-2"
                aria-busy={pendingAction === 'cart'}
                title={viewerIsSeller ? 'This is your own listing' : undefined}
                aria-label={cartActionLabel}
              >
                <ShoppingCart className="mr-1 h-3 w-3" aria-hidden="true" />
                {viewerIsSeller
                  ? "Your listing"
                  : stock <= 0
                    ? "Sold out"
                    : !canAdd
                      ? "Max in cart"
                      : pendingAction === 'cart'
                        ? "Adding…"
                        : "Add"}
              </Button>
              <Button
                size="default"
                variant="secondary"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  router.push(`/product/${productSlug}`);
                }}
                className="flex-1 whitespace-nowrap"
              >
                View
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Chat Dialog */}
      <Dialog open={showChat} onClose={() => setShowChat(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Contact Seller</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Your message"
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Hi, I'm interested in your ${product.title}...`}
          />
          {!canContactSeller && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {viewerIsSeller
                ? 'This is your own listing, so you cannot message yourself.'
                : 'Seller contact is unavailable for this listing.'}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowChat(false)} variant="outline">
            Cancel
          </Button>
          <Button onClick={handleSendMessage} disabled={!message.trim() || sendingMessage || !canContactSeller}>
            {sendingMessage ? 'Sending…' : 'Send Message'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

// Simple variant component for TrendingProducts/FeaturedProducts
function SimpleProductCard({ product }: { product: Product }) {
  const productSlug = product.slug || product.id?.toString() || '';
  const productImage = product.image || product.imageUrl || '/placeholder.jpg';
  const productPrice = typeof product.price === 'number' ? product.price : 0;
  const productStock = product.availableStock ?? 0;

  if (!product.id && !product.slug) {
    return null;
  }

  return (
    <Link href={`/product/${productSlug}`} className="flex h-full min-w-0 flex-col">
      <div className="group relative card-surface rounded-3xl overflow-hidden transition-transform duration-standard ease-standard hover:scale-[1.02] active:scale-[0.98] flex flex-1 flex-col">
        <div className="aspect-square w-full overflow-hidden">
          <Image
            src={productImage}
            alt={product.title || 'Product image'}
            width={400}
            height={400}
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
            className="h-full w-full object-cover object-center [@media(hover:hover)]:group-hover:opacity-75 transition-opacity duration-standard ease-standard"
          />
        </div>
        <div className="p-4 flex flex-1 flex-col">
          <h3 className="text-base sm:text-lg font-medium text-foreground line-clamp-2">
            {product.title || 'Untitled Product'}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground line-clamp-2 flex-grow">
            {product.description || 'No description available'}
          </p>
          <div className="mt-auto flex items-center justify-between gap-2 pt-3">
            <p className="text-base sm:text-lg font-semibold text-primary">
              Ksh {productPrice.toLocaleString()}
            </p>
            {productStock > 0 ? (
              <span className="text-xs sm:text-sm text-success">In Stock</span>
            ) : (
              <span className="text-xs sm:text-sm text-destructive">Out of Stock</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
