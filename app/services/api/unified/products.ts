import apiClient from '@/services/api-client';
import { API_CONFIG } from '../config';
import { handleApiError } from '@/utils/errorHandling';
import type { ApiProduct, CreateProductData, UpdateProductData } from '@/types/product';
import { ApiService } from './base';

export class ProductsApiService extends ApiService<ApiProduct, CreateProductData, UpdateProductData> {
  constructor() {
    super(API_CONFIG.ENDPOINTS.PRODUCTS.LIST);
  }

  async search(params: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.SEARCH, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getBySlug(slug: string) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.DETAIL(slug));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getMyProducts() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.MY_PRODUCTS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getConditions() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.CONDITIONS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getFeatured() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.FEATURED);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getReviews(productId: number) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.REVIEWS(productId));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}
