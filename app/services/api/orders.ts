import apiClient from "@/services/api-client";
import {
  OrderFilters,
  Orders,
  OrderStatus,
  PaymentStatus,
  OrdersResponse,
  // OrderItem
} from "@/types/orders";
import { ApiError } from "@/types/api";

/**
 * Checks if an error is an ApiError.
 *
 * @param error - The error to check.
 * @returns True if the error is an ApiError, false otherwise.
 */
const isApiError = (error: unknown): error is { response?: { data?: { message?: string }; status?: number } } => {
  return typeof error === 'object' && error !== null && 'response' in error;
};

/**
 * Handles API errors consistently across all API calls.
 *
 * @param error - The error to handle.
 * @throws ApiError with standardized format
 */
const handleApiError = (error: { response?: { data?: { message?: string }; status?: number } }): never => {
  const apiError: ApiError = {
    message: 'An error occurred',
    status: 500
  };

  if (isApiError(error)) {
    apiError.message = error.response?.data?.message || apiError.message;
    apiError.status = error.response?.status || apiError.status;
  }

  throw apiError;
};

export interface CreateOrderInput {
  items: { product_id: number; quantity: number }[];
  shipping_address: {
    street: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
}

export const ordersApi = {
  /**
   * Get a paginated list of orders with optional filters
   */
  getOrders: async (filters: OrderFilters = {}): Promise<OrdersResponse> => {
    try {
      const response = await apiClient.get<OrdersResponse>('/api/orders', {
        params: filters
      });
      return response.data;
    } catch (error) {
      if (isApiError(error)) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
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
      if (isApiError(error)) {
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
      const response = await apiClient.get<Orders>(`/api/orders/${id}`);
      return response.data;
    } catch (error) {
      if (isApiError(error)) {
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
      const response = await apiClient.post<Orders>('/api/orders', data);
      return response.data;
    } catch (error) {
      if (isApiError(error)) {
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
      const response = await apiClient.post<Orders>(`/api/orders/${id}/cancel`);
      return response.data;
    } catch (error) {
      if (isApiError(error)) {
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
      const response = await apiClient.patch<Orders>(`/api/orders/${id}`, {
        shipping_address: address,
      });
      return response.data;
    } catch (error) {
      if (isApiError(error)) {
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
      const response = await apiClient.patch<Orders>(`/api/orders/${id}/status`, { status });
      return response.data;
    } catch (error) {
      if (isApiError(error)) {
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
      const response = await apiClient.patch<Orders>(`/api/orders/${id}/payment`, { status });
      return response.data;
    } catch (error) {
      if (isApiError(error)) {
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
      }>("/api/orders/history", { params });
      return response.data;
    } catch (error) {
      if (isApiError(error)) {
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
      }>(`/api/orders/${id}/track`);
      return response.data;
    } catch (error) {
      if (isApiError(error)) {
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
      }>("/api/orders/stats", { params });
      return response.data;
    } catch (error) {
      if (isApiError(error)) {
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
      const response = await apiClient.get(`/api/orders/${id}/invoice`, {
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      if (isApiError(error)) {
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
      }>(`/api/orders/${id}/verify-payment`, {
        payment_id: paymentId,
      });
      return response.data;
    } catch (error) {
      if (isApiError(error)) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  }
};


