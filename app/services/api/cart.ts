import apiClient from '@/services/api-client';

export interface CartItem {
  id: number;
  product: {
    id: number;
    title: string;
    price: number;
    image?: string;
    seller: {
      id: number;
      username: string;
    };
  };
  quantity: number;
  added_at: string;
}

export interface Cart {
  id: number;
  items: CartItem[];
  total_amount: number;
  total_items: number;
  created_at: string;
  updated_at: string;
}

export const cartApi = {
  // Get user's cart
  getCart: async (): Promise<Cart> => {
    try {
      const response = await apiClient.get('/cart/');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch cart:', error);
      // Return empty cart if none exists
      return {
        id: 0,
        items: [],
        total_amount: 0,
        total_items: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }
  },

  // Add item to cart
  addToCart: async (productId: number, quantity: number = 1): Promise<CartItem> => {
    const response = await apiClient.post('/cart/add/', {
      product_id: productId,
      quantity
    });
    return response.data;
  },

  // Update cart item quantity
  updateCartItem: async (itemId: number, quantity: number): Promise<CartItem> => {
    const response = await apiClient.patch(`/cart/items/${itemId}/`, {
      quantity
    });
    return response.data;
  },

  // Remove item from cart
  removeFromCart: async (itemId: number): Promise<void> => {
    await apiClient.delete(`/cart/items/${itemId}/`);
  },

  // Clear entire cart
  clearCart: async (): Promise<void> => {
    await apiClient.delete('/cart/clear/');
  },

  // Get cart item count
  getCartCount: async (): Promise<number> => {
    try {
      const cart = await cartApi.getCart();
      return cart.total_items;
    } catch (error) {
      console.error('Failed to get cart count:', error);
      return 0;
    }
  }
};
