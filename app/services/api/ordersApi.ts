import { apiClient } from '../api-client';

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  total_amount: number;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  payment_status: 'pending' | 'paid' | 'failed';
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface OrdersResponse {
  data: Order[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface OrderFilters {
  page?: number;
  per_page?: number;
  status?: Order['status'];
  payment_status?: Order['payment_status'];
  search?: string;
  start_date?: string;
  end_date?: string;
}

export const ordersApi = {
  async getOrders(filters: OrderFilters = {}): Promise<OrdersResponse> {
    const response = await apiClient.get<OrdersResponse>('/orders', {
      params: filters,
    });
    return response.data;
  },

  async getOrder(id: number): Promise<Order> {
    const response = await apiClient.get<Order>(`/orders/${id}`);
    return response.data;
  },

  async updateOrderStatus(id: number, status: Order['status']): Promise<Order> {
    const response = await apiClient.patch<Order>(`/orders/${id}/status`, { status });
    return response.data;
  },

  async updatePaymentStatus(id: number, status: Order['payment_status']): Promise<Order> {
    const response = await apiClient.patch<Order>(`/orders/${id}/payment`, { status });
    return response.data;
  },
}; 