import Image from 'next/image';
import Link from "next/link";
import { Heart, MessageCircle, ShoppingCart, Star } from "lucide-react";
import { Button } from "../../ui/button";
import {
  IconButton,
  Card,
  CardContent,
  Typography,
  Box,
  Chip
} from '@mui/material';
import { Product } from "@/types/product";
import type { ProductCardModel } from './useProductCard';
import { ChatDialog } from './ChatDialog';

interface FullProductCardProps {
  product: Product;
  model: ProductCardModel;
}

export function FullProductCard({ product, model }: FullProductCardProps) {
  const {
    router,
    isWishlisted,
    setShowChat,
    pendingAction,
    viewerIsSeller,
    canAdd,
    canContactSeller,
    handleAddToCart,
    handleWishlistToggle,
    info,
    stock,
    productSlug,
    cartActionLabel,
  } = model;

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
      <ChatDialog productTitle={product.title} model={model} />
    </>
  );
}
