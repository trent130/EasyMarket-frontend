import apiClient from "@/services/api-client";
import { API_CONFIG } from './config';
import {
  OrderFilters,
  Orders,
  OrderStatus,
  PaymentStatus,
  OrdersResponse,
  // OrderItem
} from "@/types/orders";
import { CreateOrderInput } from "@/types/common";
import { handleApiError } from "@/utils/errorHandling";

export const ordersApi = {
  /**
   * Get a paginated list of orders with optional filters
   */
  getOrders: async (filters: OrderFilters = {}): Promise<OrdersResponse> => {
    try {
      const response = await apiClient.get<OrdersResponse>(API_CONFIG.ENDPOINTS.MARKETPLACE.ORDERS, {
        params: filters
      });
      return response.data;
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
  getAll: async (): Promise<Orders[]> => {
    try {
      const response = await apiClient.get<Orders[]>("/orders/orders/");
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  /**
   * Get a single order by ID
   */
  getById: async (id: number): Promise<Orders> => {
    try {
      const response = await apiClient.get<Orders>(`/orders/${id}`);
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  /**
   * Create a new order
   */
  create: async (data: CreateOrderInput): Promise<Orders> => {
    try {
      const response = await apiClient.post<Orders>('/orders', data);
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  /**
   * Cancel an order
   */
  cancel: async (id: number): Promise<Orders> => {
    try {
      const response = await apiClient.post<Orders>(`/orders/${id}/cancel`);
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  /**
   * Update order's shipping address
   */
  updateShippingAddress: async (id: number, address: {
    street: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  }): Promise<Orders> => {
    try {
      const response = await apiClient.patch<Orders>(`/orders/${id}`, {
        shipping_address: address,
      });
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  /**
   * Update order status
   */
  updateOrderStatus: async (id: number, status: OrderStatus): Promise<Orders> => {
    try {
      const response = await apiClient.patch<Orders>(`/orders/${id}/status`, { status });
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  /**
   * Update order payment status
   */
  updatePaymentStatus: async (id: number, status: PaymentStatus): Promise<Orders> => {
    try {
      const response = await apiClient.patch<Orders>(`/orders/${id}/payment`, { status });
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  /**
   * Get order history with filters
   */
  getHistory: async (params?: {
    status?: OrderStatus;
    start_date?: string;
    end_date?: string;
    page?: number;
    per_page?: number;
  }): Promise<{
    results: Orders[];
    total: number;
    page: number;
    total_pages: number;
  }> => {
    try {
      const response = await apiClient.get<{
        results: Orders[];
        total: number;
        page: number;
        total_pages: number;
      }>("/orders/history", { params });
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  /**
   * Track an order's shipping status
   */
  trackOrder: async (id: number): Promise<{
    status: OrderStatus;
    tracking_number?: string;
    tracking_url?: string;
    estimated_delivery?: string;
    tracking_history: {
      status: string;
      location: string;
      timestamp: string;
    }[];
  }> => {
    try {
      const response = await apiClient.get<{
        status: OrderStatus;
        tracking_number?: string;
        tracking_url?: string;
        estimated_delivery?: string;
        tracking_history: {
          status: string;
          location: string;
          timestamp: string;
        }[];
      }>(`/orders/${id}/track`);
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  /**
   * Get order statistics
   */
  getStats: async (params?: {
    period: "day" | "week" | "month" | "year";
    start_date?: string;
    end_date?: string;
  }): Promise<{
    total_orders: number;
    total_amount: number;
    average_order_value: number;
    orders_by_status: Record<OrderStatus, number>;
    orders_by_payment: Record<PaymentStatus, number>;
  }> => {
    try {
      const response = await apiClient.get<{
        total_orders: number;
        total_amount: number;
        average_order_value: number;
        orders_by_status: Record<OrderStatus, number>;
        orders_by_payment: Record<PaymentStatus, number>;
      }>("/orders/stats", { params });
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  /**
   * Generate order invoice
   */
  generateInvoice: async (id: number): Promise<Blob> => {
    try {
      const response = await apiClient.get(`/orders/${id}/invoice`, {
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  /**
   * Verify order payment
   */
  verifyPayment: async (id: number, paymentId: string): Promise<{
    verified: boolean;
    order: Orders;
  }> => {
    try {
      const response = await apiClient.post<{
        verified: boolean;
        order: Orders;
      }>(`/orders/${id}/verify-payment`, {
        payment_id: paymentId,
      });
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  }
};


