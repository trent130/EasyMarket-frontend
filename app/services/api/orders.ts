// Simplified Orders API using unified service
import { ordersApi } from './unified';
import {
  OrderFilters,
  Orders,
  OrdersResponse,
} from "@/types/orders";
import { CreateOrderInput } from "@/types/common";
import { handleApiError } from "@/utils/errorHandling";

// Simplified Orders API service
export const ordersApiService = {
  /**
   * Get a paginated list of orders with optional filters
   */
  async getOrders(filters: OrderFilters = {}): Promise<OrdersResponse> {
    try {
      const response = await ordersApi.list(filters);
      // Ensure response has the correct structure
      if ('meta' in response) {
        return response as OrdersResponse;
      } else {
        // Transform ApiResponse to OrdersResponse
        return {
          data: Array.isArray(response.data) ? response.data : [],
          meta: {
            current_page: 1,
            last_page: 1,
            per_page: 10,
            total: Array.isArray(response.data) ? response.data.length : 0
          }
        };
      }
    } catch (error) {
      console.error('Orders API Error:', error);
      // Return empty response instead of throwing error to prevent dashboard crashes
      return {
        data: [],
        meta: {
          current_page: 1,
          last_page: 1,
          per_page: 10,
          total: 0
        }
      };
    }
  },

  /**
   * Get all orders for current user (legacy endpoint)
   * @deprecated Use getOrders() instead
   */
  async getAll(): Promise<Orders[]> {
    try {
      const response = await ordersApi.list();
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
        throw handleApiError(error);
    }
  },

  /**
   * Get a specific order by ID
   */
  async getOrder(id: number): Promise<Orders> {
    try {
      const response = await ordersApi.get(id);
      return response.data;
    } catch (error) {
        throw handleApiError(error);
    }
  },

  /**
   * Create a new order
   */
  async createOrder(data: CreateOrderInput): Promise<Orders> {
    try {
      const response = await ordersApi.create(data);
      return response.data;
    } catch (error) {
        throw handleApiError(error);
    }
  },

  /**
   * Update an existing order
   */
  async updateOrder(id: number, data: Partial<Orders>): Promise<Orders> {
    try {
      const response = await ordersApi.update(id, data);
      return response.data;
    } catch (error) {
        throw handleApiError(error);
    }
  },

  /**
   * Cancel an order
   */
  async cancelOrder(id: number): Promise<void> {
    try {
      await ordersApi.cancel(id);
    } catch (error) {
        throw handleApiError(error);
    }
  },

  /**
   * Track an order
   */
  async trackOrder(id: number): Promise<any> {
    try {
      const response = await ordersApi.track(id);
      return response.data;
    } catch (error) {
        throw handleApiError(error);
    }
  },

  /**
   * Get order history
   */
  async getOrderHistory(): Promise<Orders[]> {
    try {
      const response = await ordersApi.getHistory();
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
        throw handleApiError(error);
    }
  },

  /**
   * Get order statistics
   */
  async getOrderStats(): Promise<any> {
    try {
      const response = await ordersApi.getStats();
      return response.data;
    } catch (error) {
        throw handleApiError(error);
    }
  },

  /**
   * Update order status
   */
  async updateOrderStatus(id: number, status: Orders['status']): Promise<Orders> {
    try {
      const response = await ordersApi.update(id, { status });
      return response.data;
    } catch (error) {
        throw handleApiError(error);
    }
  },

  /**
   * Update payment status
   */
  async updatePaymentStatus(id: number, paymentStatus: Orders['paymentStatus']): Promise<Orders> {
    try {
      const response = await ordersApi.update(id, { paymentStatus });
      return response.data;
    } catch (error) {
        throw handleApiError(error);
    }
  },

  /**
   * Delete an order
   */
  async deleteOrder(id: number): Promise<void> {
    try {
      await ordersApi.delete(id);
    } catch (error) {
        throw handleApiError(error);
    }
  }
};

// Export individual functions for backward compatibility
export const {
  getOrders,
  getAll,
  getOrder,
  createOrder,
  updateOrder,
  updateOrderStatus,
  updatePaymentStatus,
  cancelOrder,
  trackOrder,
  getOrderHistory,
  getOrderStats,
  deleteOrder
} = ordersApiService;

// Export the service as default
export default ordersApiService;