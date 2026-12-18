import apiClient from '@/services/api-client';
import { API_CONFIG } from '../config';
import { handleApiError } from '@/utils/errorHandling';
import type { AdminUser } from '@/types/admin';
import { ApiService } from './base';

export class AdminApiService extends ApiService<AdminUser> {
  constructor() {
    super(API_CONFIG.ENDPOINTS.ADMIN.USERS);
  }

  async getStats() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ADMIN.STATS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getAnalytics() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ADMIN.ANALYTICS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getReports() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ADMIN.REPORTS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}
