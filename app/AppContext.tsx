'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { WebSocketService, WebSocketMessageType } from '../lib/websocket';
import { marketplaceApi } from '@/services/api/marketplace';
import { useAuth } from '@/contexts/AuthContext';
import { AppContextType, Product } from '@/types/product';


interface CartItem extends Product {
  quantity: number;
}


const AppContext = createContext<AppContextType | undefined>(undefined);

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}

/**
 * Provides application-level context including cart and wishlist management.
 * Initializes and maintains WebSocket connection for real-time product updates.
 *
 * @param {Object} props - The component props.
 * @param {ReactNode} props.children - The child components to render.
 *
 * @returns {JSX.Element} The AppProvider component.
 *
 * @description
 * Initializes the cart and wishlist states. Subscribes to WebSocket
 * for real-time product updates and updates cart items accordingly.
 * Provides functions to add/remove items from cart and wishlist, and
 * to perform checkout operations. Wraps children components with the
 * AppContext provider to make cart, wishlist, and related functions
 * available throughout the application.
 */
export function AppProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  // const [wishlistId, setWishlistId] = useState<number | null>(null);
  const [wsService, setWsService] = useState<WebSocketService | null>(null);

  // Initialize WebSocket connection
  useEffect(() => {
    const ws = new WebSocketService('ws://localhost:8000/ws/marketplace/');
    ws.connect();
    setWsService(ws);

    ws.subscribe<{ products: Product[] }>(WebSocketMessageType.PRODUCT_UPDATE, (data) => {
      const updatedProducts = data.products;
      setCart(prevCart =>
        prevCart.map(item => {
          const updatedProduct = updatedProducts.find(p => p.id === item.id);
          return updatedProduct ? { ...updatedProduct, quantity: item.quantity } : item;
        })
      );
    });

    return () => ws.disconnect();
  }, []);

  useEffect(() => {
    const initializeWishlist = async () => {
      try {
        const wishlistItems = await marketplaceApi.getWishlist();
        // Ensure wishlistItems is an array before mapping
        if (Array.isArray(wishlistItems)) {
          const products = wishlistItems.map(item => item.product);
          setWishlist(products);
        } else {
          // If API returns non-array, set empty array
          console.warn('Wishlist API returned non-array data:', wishlistItems);
          setWishlist([]);
        }
      } catch (error) {
        console.error('Failed to fetch wishlist:', error);
        setWishlist([]);
      }
    };
    initializeWishlist();
  }, []);

  const addToCart = (product: Product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  /**
   * Removes a product from the cart by its ID
   * @param {number} productId The ID of the product to remove
   */
  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.slug !== productId));
  };

  // Wishlist functions
  const addToWishlist = async (product: Product) => {
    try {
      if (wishlist.some(item => item.slug === product.slug)) return;
      await marketplaceApi.addToWishlist(product.slug);
      setWishlist(prev => [...prev, product]);
    } catch (error) {
      console.error('Failed to add to wishlist:', error);
      throw error;
    }
  };

  const removeFromWishlist = async (productId: string) => {
    try {
      await marketplaceApi.removeFromWishlist(productId);
      setWishlist(prev => prev.filter(item => item.slug !== productId));
    } catch (error) {
      console.error('Failed to remove from wishlist:', error);
      throw error;
    }
  };

  // Checkout function
  const checkout = async () => {
    try {
      //TODO: create the checkout api call from the marketplace
      wsService?.send(WebSocketMessageType.ORDER_UPDATE, { status: 'created' });
    } catch (error) {
      console.error('Checkout failed:', error);
      throw error;
    }
  };



  const value = {
    cart,
    wishlist,
    addToCart,
    removeFromCart,
    addToWishlist,
    removeFromWishlist,
    checkout,
    isAuthenticated, // Make auth state available
    user,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}


