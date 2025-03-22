import { apiClient } from '../api-client';

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  total_orders: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
}

export interface CustomersResponse {
  data: Customer[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface CustomerFilters {
  page?: number;
  per_page?: number;
  search?: string;
  sort_by?: 'name' | 'email' | 'total_orders' | 'total_spent' | 'created_at';
  sort_order?: 'asc' | 'desc';
}

export const customersApi = {
  async getCustomers(filters: CustomerFilters = {}): Promise<CustomersResponse> {
    const response = await apiClient.get<CustomersResponse>('/customers', {
      params: filters,
    });
    return response.data;
  },

  async getCustomer(id: number): Promise<Customer> {
    const response = await apiClient.get<Customer>(`/customers/${id}`);
    return response.data;
  },

  async getCustomerOrders(id: number): Promise<any> {
    const response = await apiClient.get(`/customers/${id}/orders`);
    return response.data;
  },

  async updateCustomer(id: number, data: Partial<Customer>): Promise<Customer> {
    const response = await apiClient.patch<Customer>(`/customers/${id}`, data);
    return response.data;
  },
}; 