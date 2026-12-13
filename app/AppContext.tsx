'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { WebSocketService, WebSocketMessageType } from '../lib/websocket';
import { marketplaceApiService } from '@/services/api/marketplace';
import { getAccessToken } from '@/services/api-client';
import { useAuth } from '@/contexts/AuthContext';
import { AppContextType, Product } from '@/types/product';
import { CartItem } from '@/types/marketplace';
import { getCartQuantity } from '@/utils/cart';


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

  // Re-read the server cart so context and backend never disagree.
  const refreshCart = async () => {
    try {
      const items = await marketplaceApiService.getCart();
      setCart(items);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    }
  };

  // Hydrate the cart when auth is established, and drop it on logout.
  useEffect(() => {
    if (!isAuthenticated) {
      setCart([]);
      return;
    }
    let cancelled = false;
    marketplaceApiService.getCart()
      .then((items) => {
        if (!cancelled) setCart(items);
      })
      .catch((error) => {
        console.error('Failed to fetch cart:', error);
        if (!cancelled) setCart([]);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  // Initialize WebSocket connection only for authenticated users.
  useEffect(() => {
    // Only initialize WebSocket in browser environment
    if (typeof window === 'undefined') return;
    if (!isAuthenticated) {
      setWsService(null);
      return;
    }

    // Get WebSocket URL from environment or use default
    const baseUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws/marketplace/';

    try {
      const ws = new WebSocketService({
        url: baseUrl,
        // The access token lives in memory and rotates on refresh; read it when
        // the socket (re)connects instead of capturing it here.
        getToken: getAccessToken,
        compression: false,
        reconnectAttempts: 3,
        reconnectDelay: 1000,
        heartbeatInterval: 15000
      });
      ws.connect();
      setWsService(ws);

      ws.subscribe<{ products: Product[] }>(WebSocketMessageType.PRODUCT_UPDATE, (data) => {
        const updatedProducts = Array.isArray(data?.products) ? data.products : [];
        if (updatedProducts.length === 0) return;

        setCart(prevCart =>
          prevCart.map(item => {
            const updatedProduct = updatedProducts.find(p => p.id === item.product.id);
            return updatedProduct ? {
              ...item,
              product: updatedProduct,
              price: updatedProduct.price
            } : item;
          })
        );
      });

      return () => {
        ws.disconnect();
        setWsService(null);
      };
    } catch (error) {
      console.warn('WebSocket connection failed:', error);
      // Continue without WebSocket functionality
      return;
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setWishlist([]);
      return;
    }
    const initializeWishlist = async () => {
      try {
        const wishlistData = await marketplaceApiService.getWishlist();
        const products = wishlistData.map(item => item.product);
        setWishlist(products);
      } catch (error) {
        console.error('Failed to fetch wishlist:', error);
        setWishlist([]);
      }
    };
    initializeWishlist();
  }, [isAuthenticated]);

  const addToCart = async (product: Product) => {
    try {
      // Call the marketplace API first
      await marketplaceApiService.addToCart({ product: product.id, quantity: 1 });

      // Update local state for immediate UI feedback
      setCart(prevCart => {
        const existingItem = prevCart.find(item => item.product.id === product.id);
        if (existingItem) {
          return prevCart.map(item =>
            item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        // Create a new CartItem with proper structure
        const newCartItem: CartItem = {
          id: Date.now(), // Generate a unique cart item ID
          product: product,
          quantity: 1,
          price: product.price,
          added_at: new Date().toISOString()
        };
        return [...prevCart, newCartItem];
      });

      // Reconcile with the server (real cart item ids/quantities).
      await refreshCart();
    } catch (error) {
      console.error('Failed to add to cart:', error);
      throw error; // Re-throw so components can handle the error
    }
  };

  /**
   * Removes a product from the cart by its slug
   * @param {string} productId The slug of the product to remove
   */
  const removeFromCart = async (productId: string) => {
    const item = cart.find(entry => entry.product.slug === productId);
    try {
      if (item) {
        await marketplaceApiService.removeFromCart(item.product.id);
      }
      await refreshCart();
    } catch (error) {
      console.error('Failed to remove from cart:', error);
      throw error;
    }
  };

  // Wishlist functions
  const addToWishlist = async (product: Product) => {
    try {
      if (wishlist.some(item => item.id === product.id)) return;
      await marketplaceApiService.addToWishlist(product.id);
      setWishlist(prev => [...prev, product]);
    } catch (error) {
      console.error('Failed to add to wishlist:', error);
      throw error;
    }
  };

  const removeFromWishlist = async (productId: number) => {
    try {
      // First get the wishlist to find the item ID
      const wishlistData = await marketplaceApiService.getWishlist();
      const item = wishlistData.find(item => item.product.id === productId);
      if (item) {
        await marketplaceApiService.removeFromWishlist(item.id);
        setWishlist(prev => prev.filter(item => item.id !== productId));
      }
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
    refreshCart,
    getCartQuantity: (productId: number) => getCartQuantity(cart, productId),
    addToWishlist,
    removeFromWishlist,
    checkout,
    isAuthenticated, // Make auth state available
    user,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}


