"use client";

import React, { useState } from "react";
import Image from 'next/image';
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { Button } from "../ui/button";
import { useAppContext } from "../../AppContext";
import {
    // CardMedia,
    // Typography,
    IconButton,
    // Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField
} from '@mui/material';
import { Favorite, Chat } from '@mui/icons-material';
import { useToast } from "@/hooks/use-toast";
import { marketplaceApi } from '@/services/api/marketplace';
import { Product } from "@/types/product";
import { CardFooter } from "../ui/card";

type ConditionInfo = {
  [K in Product['condition']]: {
    label: string;
    color: string;
  };
};

const conditionInfo: ConditionInfo = {
  new: { label: 'New', color: 'green' },
  likeNew: { label: 'Like New', color: 'blue' },
  good: { label: 'Good', color: 'yellow' },
  fair: { label: 'Fair', color: 'orange' },
  poor: { label: 'Poor', color: 'red' },
};

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { wishlist, addToWishlist, removeFromWishlist } = useAppContext();
  const [showChat, setShowChat] = useState(false);
  const [message, setMessage] = useState('');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const { toast } = useToast();

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const productId = typeof product.id === 'string' ? parseInt(product.id, 10) : product.id;
      const isInWishlist = wishlist.some((item) => item.id === productId);

      if (isInWishlist) {
        await removeFromWishlist(product.slug || productId.toString());
        toast({
          description: 'Product removed from wishlist.'
        });
      } else {
        await addToWishlist(product);
        toast({
          description: 'Product added to wishlist.'
        });
      }
      setIsWishlisted(!isInWishlist);
    } catch (error) {
      // Log error for debugging but don't show to user
      console.error("Wishlist toggle failed:", error);
    }
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const productSlug = product.slug || product.id?.toString();
      if (!productSlug) {
        throw new Error('Product identifier not available');
      }
      await marketplaceApi.addToCart(productSlug);
      toast({
        description: 'Product added to cart.'
      });
    } catch (e: any) {
      // Log error for debugging but don't show to user
      console.error('Failed to add to cart:', e);
    }
  };

  const handleSendMessage = async () => {
    try {
      const productSlug = product.slug || product.id?.toString();
      if (!productSlug) {
        throw new Error('Product identifier not available');
      }
      await marketplaceApi.sendMessage(productSlug, message);
      toast({
        description: 'Message sent successfully.'
      });
      setShowChat(false);
      setMessage('');
    } catch (e: any) {
      // Log error for debugging but don't show to user
      console.error('Failed to send message:', e);
    }
  };

  // Safely access product properties with fallbacks
  const condition = product.condition || 'good';
  const info = conditionInfo[condition] || conditionInfo.good;
  const stock = product.availableStock ?? 0;
  const productSlug = product.slug || product.id?.toString() || '';

  // Don't render if essential data is missing
  if (!product.id && !product.slug) {
    console.warn('Product missing essential identifiers:', product);
    return null;
  }

  return (
    <Link
      href={`/product/${productSlug}`}
      className="group relative bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-transform hover:scale-[1.02] block h-full"
      style={{ textDecoration: 'none' }}
    >
      <div
        className="w-full overflow-hidden"
        style={{
          aspectRatio: '1 / 1',
          position: 'relative',
          minHeight: '200px'
        }}
      >
        <Image
          src={product.imageUrl || "/placeholder.jpg"}
          alt={product.title || product.name || 'Product image'}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          className="object-cover object-center group-hover:opacity-75 transition-opacity"
          style={{
            objectFit: 'cover',
            objectPosition: 'center'
          }}
        />
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <div className="mb-2 flex items-center justify-between">
          <span className={`text-xs px-2 py-1 rounded-full bg-${info.color}-100 text-${info.color}-800`}>
            {info.label}
          </span>
          {product.averageRating && (
            <div className="flex items-center text-sm text-yellow-500">
              ★ {(product.averageRating || 0).toFixed(1)}
            </div>
          )}
        </div>
        <h3
          className="text-lg font-medium text-gray-900 dark:text-gray-100 line-clamp-2"
          style={{
            minHeight: '3.5rem',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {product.title || product.name || 'Untitled Product'}
        </h3>
        <p
          className="mt-1 text-sm text-gray-500 dark:text-gray-400 line-clamp-2 flex-grow"
          style={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: '2.5rem'
          }}
        >
          by {product.student?.username || 'Unknown'} in {product.categoryName || 'Uncategorized'}
        </p>
        <div className="mt-auto pt-2 flex items-center justify-between">
          <p className="text-lg font-semibold text-primary">
            ${typeof product.price === 'string' ? product.price : (product.price || 0).toFixed(2)}
          </p>
          {!stock ? (
            <span className="text-sm text-red-600 dark:text-red-400">Out of Stock</span>
          ) : (
            <span className="text-sm text-green-600 dark:text-green-400">
              {stock} left
            </span>
          )}
        </div>
      </div>

      <div className="absolute top-2 right-2 z-10 flex space-x-2">
        <IconButton
          color={isWishlisted ? 'error' : 'default'}
          onClick={handleWishlistToggle}
        >
          <Favorite />
        </IconButton>
        <IconButton
          color="primary"
          onClick={(e) => {
            e.preventDefault();
            setShowChat(true);
          }}
        >
          <Chat />
        </IconButton>
      </div>

      <CardFooter className="p-4 pt-0 flex space-x-2">
        <Button
          className="flex-1"
          variant={stock > 0 ? "default" : "outline"}
          disabled={!stock}
          onClick={handleAddToCart}
        >
          <ShoppingCart className="mr-2 h-4 w-4" />
          {stock > 0 ? "Add to Cart" : "Out of Stock"}
        </Button>
        <Button
          className="flex-1"
          variant="secondary"
          onClick={(e) => {
            e.preventDefault();
            window.location.href = `/product/${productSlug}`;
          }}
        >
          View Details
        </Button>
      </CardFooter>

      <Dialog open={showChat} onClose={() => setShowChat(false)}>
        <DialogTitle>Send Message to Seller</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Message"
            type="text"
            fullWidth
            multiline
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowChat(false)}>Cancel</Button>
          <Button onClick={handleSendMessage}>Send</Button>
        </DialogActions>
      </Dialog>
    </Link>
  );
}
