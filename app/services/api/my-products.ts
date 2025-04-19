import apiClient from '../api-client';
import { API_CONFIG } from './config';
import { ApiError } from '@/types/api';
import { CreateProductData, Product, UpdateProductData } from '@/types/product';

export const myProductsApi = {
  getMyProducts: async (params?: {
    status?: 'active' | 'sold' | 'draft';
    page?: number;
    limit?: number;
  }): Promise<{
    results: Product[];
    total: number;
    page: number;
  }> => {
    try {
      const response = await apiClient.get<{
        results: Product[];
        total: number;
        page: number;
      }>(API_CONFIG.ENDPOINTS.PRODUCTS.MY_PRODUCTS, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  createProduct: async (data: CreateProductData): Promise<Product> => {
    try {
      const response = await apiClient.post<Product>('API_CONFIG.ENDPOINTS.PRODUCTS.MY_PRODUCTS', data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  updateProduct: async (data: UpdateProductData): Promise<Product> => {
    try {
      const response = await apiClient.patch<Product>(`${API_CONFIG.ENDPOINTS.PRODUCTS.MY_PRODUCT_DETAIL}`, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  deleteProduct: async (productId: number): Promise<void> => {
    try {
      await apiClient.delete<void>(`${API_CONFIG.ENDPOINTS.PRODUCTS.MY_PRODUCTS}${productId}/`);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  updateProductStatus: async ( status: 'active' | 'sold' | 'draft'): Promise<Product> => {
    try {
      const response = await apiClient.patch<Product>(`${API_CONFIG.ENDPOINTS.PRODUCTS.MY_PRODUCT_STATUS}`, {
        status
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  uploadProductImage: async ( imageFile: File): Promise<{ url: string }> => {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const response = await apiClient.post<{ url: string }>(
        `${API_CONFIG.ENDPOINTS.PRODUCTS.MY_PRODUCT_IMAGES}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  deleteProductImage: async ( imageUrl: string): Promise<void> => {
    try {
      await apiClient.delete<void>(`${API_CONFIG.ENDPOINTS.PRODUCTS.MY_PRODUCT_IMAGES}`, {
        data: { image_url: imageUrl }
      });
    } catch (error) {
      throw handleApiError(error);
    }
  }
};

const handleApiError = (error: unknown): never => {
  const apiError: ApiError = {
    message: 'An error occurred',
    status: 500
  };

  if (isApiError(error)) {
    apiError.message = error.response?.data?.message || 'An error occurred';
    apiError.status = error.response?.status || 500;
  }

  throw apiError;
};

const isApiError = (error: unknown): error is { response?: { data?: { message?: string }; status?: number } } => {
  return typeof error === 'object' && error !== null && 'response' in error;
};

// TODO: implement the my-product endpoint in the backend