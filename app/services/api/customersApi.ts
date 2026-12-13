import { Customer, CustomerFilters, CustomersResponse } from '@/types/common';
import { apiClient } from '@/services/api-client';
import { handleApiError } from '@/utils/errorHandling';
import type { AdminUser } from '@/types/admin';
import type { Order } from '@/types/orders';
import type { DrfPaginatedResponse } from './pagination';

/** Shape returned by GET /admin/users/ (adminapp.views.admin_users_list). */
interface AdminUsersListResponse {
  results: AdminUser[];
  total: number;
  page: number;
  total_pages: number;
}

const toCustomer = (user: AdminUser): Customer => {
  const name =
    user.full_name?.trim() ||
    `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() ||
    user.username;

  return {
    id: user.id,
    name,
    email: user.email,
    total_orders: user.orders_count ?? 0,
    total_spent: user.total_spent ?? 0,
    created_at: user.date_joined,
    updated_at: user.last_login ?? user.date_joined,
  };
};

export const customersApi = {
  async getCustomers(filters: CustomerFilters = {}): Promise<CustomersResponse> {
    try {
      const { per_page, ...params } = filters;
      const response = await apiClient.get<AdminUsersListResponse>('/admin/users/', {
        // The admin endpoint uses DRF-style page_size rather than per_page.
        params: { ...params, ...(per_page ? { page_size: per_page } : {}) },
      });
      const data = response.data ?? ({} as Partial<AdminUsersListResponse>);
      const perPage = per_page ?? 20;

      return {
        data: (data.results ?? []).map(toCustomer),
        meta: {
          current_page: data.page ?? 1,
          last_page: data.total_pages ?? 1,
          per_page: perPage,
          total: data.total ?? 0,
        },
      };
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getCustomer(_id: string): Promise<Customer> {
    throw new Error('Fetching a single customer is not supported by the backend API.');
  },

  async getCustomerOrders(id: string): Promise<DrfPaginatedResponse<Order>> {
    try {
      const response = await apiClient.get<DrfPaginatedResponse<Order>>(`/orders/orders/?user=${id}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async updateCustomer(_id: string, _data: Partial<Customer>): Promise<Customer> {
    throw new Error('Updating a customer is not supported by the backend API.');
  },
};

export type { CustomerFilters, Customer };
