import apiClient from '@/services/api-client';
import { handleApiError } from '@/utils/errorHandling';
import type { ApiResponse, PaginatedResponse } from './types';

// Generic CRUD operations interface
interface _CrudOperations<T, CreateData = Partial<T>, UpdateData = Partial<T>> {
  list: (params?: Record<string, unknown>) => Promise<PaginatedResponse<T>>;
  get: (id: number | string) => Promise<ApiResponse<T>>;
  create: (data: CreateData) => Promise<ApiResponse<T>>;
  update: (id: number | string, data: UpdateData) => Promise<ApiResponse<T>>;
  delete: (id: number | string) => Promise<ApiResponse<void>>;
}

// Generic API service factory
export class ApiService<T, CreateData = Partial<T>, UpdateData = Partial<T>> {
  constructor(
    private baseEndpoint: string,
    private options: {
      usePaginatedList?: boolean;
      customEndpoints?: Record<string, string>;
    } = {}
  ) {}

  // Generic CRUD operations
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<T> | ApiResponse<T[]>> {
    try {
      const response = await apiClient.get(this.baseEndpoint, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async get(id: number | string): Promise<ApiResponse<T>> {
    try {
      const response = await apiClient.get(`${this.baseEndpoint}${id}/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async create(data: CreateData): Promise<ApiResponse<T>> {
    try {
      const response = await apiClient.post(this.baseEndpoint, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async update(id: number | string, data: UpdateData): Promise<ApiResponse<T>> {
    try {
      const response = await apiClient.patch(`${this.baseEndpoint}${id}/`, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async delete(id: number | string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.delete(`${this.baseEndpoint}${id}/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  // Custom endpoint method
  async customRequest<T = unknown>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    endpoint: string,
    data?: unknown,
    params?: Record<string, unknown>
  ): Promise<ApiResponse<T>> {
    try {
      const response = await apiClient.request<ApiResponse<T>>({
        method,
        url: `${this.baseEndpoint}${endpoint}`,
        data,
        params,
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}
