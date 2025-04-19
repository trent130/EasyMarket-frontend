import { Customer, CustomerFilters, CustomersResponse } from '@/types/common';
import { apiClient } from '../api-client';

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

export type { CustomerFilters, Customer }; //TODO: to look into this part, fixed the typescript warning though
