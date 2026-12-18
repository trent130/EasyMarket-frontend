import apiClient from '@/services/api-client';
import { API_CONFIG } from '../config';
import { handleApiError } from '@/utils/errorHandling';
import type { ApiCategory } from '@/types/product';
import { ApiService } from './base';
import type { ApiResponse } from './types';

export class CategoriesApiService extends ApiService<ApiCategory> {
  constructor() {
    super(API_CONFIG.ENDPOINTS.CATEGORIES.LIST);
  }

  // The backend category endpoint is read-only (ReadOnlyModelViewSet).
  override async create(): Promise<ApiResponse<ApiCategory>> {
    throw new Error('Creating categories is not supported by the backend API.');
  }

  override async update(): Promise<ApiResponse<ApiCategory>> {
    throw new Error('Updating categories is not supported by the backend API.');
  }

  override async delete(): Promise<ApiResponse<void>> {
    throw new Error('Deleting categories is not supported by the backend API.');
  }

  async getBySlug(slug: string) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.CATEGORIES.DETAIL(slug));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getStats() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.CATEGORIES.STATS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}
