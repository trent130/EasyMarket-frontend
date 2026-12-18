import apiClient from '@/services/api-client';
import { API_CONFIG } from '../config';
import { handleApiError } from '@/utils/errorHandling';

export class AnalyticsApiService {
  async getDashboard() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ANALYTICS.DASHBOARD);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getSales(params?: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ANALYTICS.SALES, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getProducts(params?: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ANALYTICS.PRODUCTS, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getUsers(params?: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ANALYTICS.USERS, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getOrders(params?: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ANALYTICS.ORDERS, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getRevenue(params?: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ANALYTICS.REVENUE, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}
