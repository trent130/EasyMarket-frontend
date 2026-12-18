import apiClient from '@/services/api-client';
import { API_CONFIG } from '../config';
import { handleApiError } from '@/utils/errorHandling';

export class MarketplaceApiService {
  async getWishlist() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async addToWishlist(productId: number) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST_ADD, {
        product_id: productId
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async removeFromWishlist(productId: number) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST_REMOVE, {
        product_id: productId
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getCart() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.MARKETPLACE.CART);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async addToCart(data: { product_id: number; quantity?: number }) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.MARKETPLACE.CART_ADD, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async updateCartItem(id: number, data: { quantity: number }) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.MARKETPLACE.CART_UPDATE_QUANTITY, { product_id: id, ...data });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async removeFromCart(id: number) {
    try {
      // Use update_quantity with quantity=0; backend deletes the item when quantity reaches 0.
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.MARKETPLACE.CART_UPDATE_QUANTITY, {
        product_id: id,
        quantity: 0
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getRecommendations() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.MARKETPLACE.RECOMMENDATIONS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async search(params: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.MARKETPLACE.SEARCH, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}
