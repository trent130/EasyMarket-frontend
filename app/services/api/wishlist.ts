import apiClient from '@/services/api-client';

export interface WishlistItem {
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
    condition?: string;
    category?: {
      id: number;
      name: string;
    };
  };
  added_at: string;
}

export interface Wishlist {
  id: number;
  items: WishlistItem[];
  total_items: number;
  created_at: string;
  updated_at: string;
}

export const wishlistApi = {
  // Get user's wishlist
  getWishlist: async (): Promise<Wishlist> => {
    try {
      const response = await apiClient.get('/wishlist/');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
      // Return empty wishlist if none exists
      return {
        id: 0,
        items: [],
        total_items: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }
  },

  // Add item to wishlist
  addToWishlist: async (productId: number): Promise<WishlistItem> => {
    const response = await apiClient.post('/wishlist/add/', {
      product_id: productId
    });
    return response.data;
  },

  // Remove item from wishlist
  removeFromWishlist: async (itemId: number): Promise<void> => {
    await apiClient.delete(`/wishlist/items/${itemId}/`);
  },

  // Check if product is in wishlist
  isInWishlist: async (productId: number): Promise<boolean> => {
    try {
      const response = await apiClient.get(`/wishlist/check/${productId}/`);
      return response.data.is_in_wishlist;
    } catch (error) {
      console.error('Failed to check wishlist status:', error);
      return false;
    }
  },

  // Clear entire wishlist
  clearWishlist: async (): Promise<void> => {
    await apiClient.delete('/wishlist/clear/');
  },

  // Get wishlist item count
  getWishlistCount: async (): Promise<number> => {
    try {
      const wishlist = await wishlistApi.getWishlist();
      return wishlist.total_items;
    } catch (error) {
      console.error('Failed to get wishlist count:', error);
      return 0;
    }
  },

  // Toggle wishlist status (add if not in wishlist, remove if in wishlist)
  toggleWishlist: async (productId: number): Promise<{ added: boolean; item?: WishlistItem }> => {
    try {
      const isInWishlist = await wishlistApi.isInWishlist(productId);

      if (isInWishlist) {
        // Find the item and remove it
        const wishlist = await wishlistApi.getWishlist();
        const item = wishlist.items.find(item => item.product.id === productId);
        if (item) {
          await wishlistApi.removeFromWishlist(item.id);
        }
        return { added: false };
      } else {
        // Add to wishlist
        const item = await wishlistApi.addToWishlist(productId);
        return { added: true, item };
      }
    } catch (error) {
      console.error('Failed to toggle wishlist:', error);
      throw error;
    }
  }
};
