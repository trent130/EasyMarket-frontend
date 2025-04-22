import { Customer, CustomerFilters, CustomersResponse } from '@/types/common';
import { apiClient } from '@/services/api-client';
import { handleApiError } from '@/utils/errorHandling';
import { HdrEnhancedSelect } from '@mui/icons-material';

export const customersApi = {
  async getCustomers(filters: CustomerFilters = {}): Promise<CustomersResponse> {
    try {
      const response = await apiClient.get<CustomersResponse>('/customers', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async getCustomer(id: number): Promise<Customer> {
    try {
      const response = await apiClient.get<Customer>(`/customers/${id}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async getCustomerOrders(id: number): Promise<any> {
    try {
      const response = await apiClient.get(`/customers/${id}/orders`);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  async updateCustomer(id: number, data: Partial<Customer>): Promise<Customer> {
    try {
      const response = await apiClient.patch<Customer>(`/customers/${id}`, data);
      return response.data; 
    } catch (error) {
      throw handleApiError(error)
    }
  },
};

export type { CustomerFilters, Customer }; //TODO: to look into this part, fixed the typescript warning though
