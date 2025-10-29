"use client";

import React, { useState } from "react";
import Image from 'next/image';
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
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
import { Favorite, Chat } from '@mui/icons-material';
import { useToast } from "@/hooks/use-toast";
import { marketplaceApiService } from '@/services/api/marketplace';
import { Product } from "@/types/product";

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
  poor: { label: 'Poor', color: 'error' },
};

interface ProductCardProps {
  product: Product;
  variant?: 'full' | 'simple';
}

export default function UnifiedProductCard({ product, variant = 'full' }: ProductCardProps) {
  // All hooks must be called unconditionally at the top level
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [message, setMessage] = useState('');
  const { addToCart } = useAppContext();
  const { toast } = useToast();

  // Simple variant for TrendingProducts/FeaturedProducts - render after hooks
  if (variant === 'simple') {
    return <SimpleProductCard product={product} />;
  }

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Debug logging to see what's happening
    console.log('🛒 Add to cart clicked for product:', {
      id: product.id,
      title: product.title,
      availableStock: product.availableStock,
      stock: stock
    });

    if (product.availableStock && product.availableStock > 0) {
      try {
        console.log('✅ Stock available, adding to cart...');
        // Use context's addToCart which now calls the API
        await addToCart(product);
        toast({
          title: "Added to cart",
          description: `${product.title} has been added to your cart.`,
        });
      } catch (error) {
        console.error('❌ Failed to add to cart:', error);
        toast({
          title: "Error",
          description: "Failed to add product to cart. Please try again.",
          variant: "destructive",
        });
      }
    } else {
      console.log('❌ No stock available:', {
        availableStock: product.availableStock,
        stockCheck: product.availableStock && product.availableStock > 0
      });
      toast({
        title: "Out of Stock",
        description: "This product is currently out of stock.",
        variant: "destructive",
      });
    }
  };

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      if (isWishlisted) {
        // First get the wishlist to find the item ID
        const wishlistData = await marketplaceApiService.getWishlist();
        const item = wishlistData.find(item => item.product.id === product.id);
        if (item) {
          await marketplaceApiService.removeFromWishlist(item.id);
          setIsWishlisted(false);
          toast({
            title: "Removed from wishlist",
            description: `${product.title} has been removed from your wishlist.`,
          });
        }
      } else {
        await marketplaceApiService.addToWishlist(product.id);
        setIsWishlisted(true);
        toast({
          title: "Added to wishlist",
          description: `${product.title} has been added to your wishlist.`,
        });
      }
    } catch {
      toast({
        title: "Error",
        description: "Failed to update wishlist. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSendMessage = () => {
    console.log('Sending message:', message);
    setShowChat(false);
    setMessage('');
    toast({
      title: "Message sent",
      description: "Your message has been sent to the seller.",
    });
  };

  // Safely access product properties with fallbacks
  const condition = product.condition || 'good';
  const info = conditionInfo[condition] || conditionInfo.good;
  const stock = product.availableStock ?? 0;
  const productSlug = product.slug || product.id?.toString() || '';

  // Debug logging to see product data
  console.log('🔍 Product data in UnifiedProductCard:', {
    id: product.id,
    title: product.title,
    availableStock: product.availableStock,
    stock: stock,
    buttonDisabled: !stock,
    imageUrl: product.imageUrl,
    hasImage: !!product.imageUrl && product.imageUrl !== '/placeholder.jpg'
  });

  // Don't render if essential data is missing
  if (!product.id && !product.slug) {
    console.warn('Product missing essential identifiers:', product);
    return null;
  }

  return (
    <>
      <Card 
        component={Link}
        href={`/product/${productSlug}`}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          textDecoration: 'none',
          transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: 4,
          },
          position: 'relative',
        }}
      >
        {/* Product Image */}
        <Box sx={{ position: 'relative', aspectRatio: '1 / 1', overflow: 'hidden' }}>
          <Image
            src={product.image || product.imageUrl || "/placeholder.jpg"}
            alt={product.title || 'Product image'}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            style={{
              objectFit: 'cover',
              objectPosition: 'center',
            }}
          />
          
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
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 1)',
                },
              }}
            >
              <Favorite fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              color="primary"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowChat(true);
              }}
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 1)',
                },
              }}
            >
              <Chat fontSize="small" />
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
                <Typography variant="caption" sx={{ ml: 0.5 }}>
                  ★ {(product.averageRating || 0).toFixed(1)}
                </Typography>
              </Box>
            )}
          </Box>

          {/* Product Title */}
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
              minHeight: '3rem',
              lineHeight: 1.5,
            }}
          >
            {product.title || product.title || 'Untitled Product'}
          </Typography>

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
                ksh {typeof product.price === 'string' ? product.price : (product.price || 0).toFixed(2)}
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
                size="sm"
                variant={stock > 0 ? "default" : "outline"}
                disabled={stock <= 0}
                onClick={handleAddToCart}
                className="flex-1"
              >
                <ShoppingCart className="mr-1 h-3 w-3" />
                {stock > 0 ? "Add to Cart" : "Out of Stock"}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  window.location.href = `/product/${productSlug}`;
                }}
                className="flex-1"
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
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowChat(false)} variant="outline">
            Cancel
          </Button>
          <Button onClick={handleSendMessage} disabled={!message.trim()}>
            Send Message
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
    <Link href={`/product/${productSlug}`}>
      <div className="group relative bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-transform hover:scale-[1.02] h-full">
        <div className="aspect-square w-full overflow-hidden">
          <Image
            src={productImage}
            alt={product.title || 'Product image'}
            width={400}
            height={400}
            className="object-cover object-center group-hover:opacity-75 transition-opacity"
          />
        </div>
        <div className="p-4 flex flex-col h-full">
          <h3 className="text-base sm:text-lg font-medium text-gray-900 dark:text-gray-100 line-clamp-2">
            {product.title || 'Untitled Product'}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400 line-clamp-2 flex-grow">
            {product.description || 'No description available'}
          </p>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-base sm:text-lg font-semibold text-primary">
              ksh {productPrice.toFixed(2)}
            </p>
            {productStock > 0 ? (
              <span className="text-xs sm:text-sm text-green-600 dark:text-green-400">In Stock</span>
            ) : (
              <span className="text-xs sm:text-sm text-red-600 dark:text-red-400">Out of Stock</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
