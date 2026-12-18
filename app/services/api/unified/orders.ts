import apiClient from '@/services/api-client';
import { API_CONFIG } from '../config';
import { handleApiError } from '@/utils/errorHandling';
import type { Order } from '@/types/orders';
import { ApiService } from './base';

export class OrdersApiService extends ApiService<Order> {
  constructor() {
    super(API_CONFIG.ENDPOINTS.ORDERS.LIST);
  }

  async getHistory() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ORDERS.HISTORY);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getStats() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ORDERS.STATS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async cancel(id: number) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.ORDERS.CANCEL(id));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async track(id: number) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ORDERS.TRACK(id));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}
