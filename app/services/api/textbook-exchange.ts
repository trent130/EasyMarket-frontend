import apiClient from '@/services/api-client';
import { API_CONFIG } from './config';
import { 
  TextbookData, 
  TextbookSearchParams 
} from '@/types/common';
import { Product } from '@/types/product';
import { handleApiError } from '@/utils/errorHandling';
import { toPaginated } from './pagination';


export const textbookExchangeApi = {
  searchTextbooks: async (params: TextbookSearchParams): Promise<{
    results: Product[];
    total: number;
    page: number;
  }> => {
    try {
      const response = await apiClient.get<unknown>('/marketplace/textbooks/search/', { params });
      const paginated = toPaginated<Product>(response.data, params.page ?? 1);
      return {
        results: paginated.results,
        total: paginated.count,
        page: paginated.page,
      };
    } catch (error) {
      throw handleApiError(error);
    }
  },

  getTextbookDetails: async (isbn: string): Promise<Product> => {
    try {
      const response = await apiClient.get<Product>(`/marketplace/textbooks/${isbn}/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  listTextbook: async (data: TextbookData): Promise<Product> => {
    try {
      const response = await apiClient.post<Product>('/marketplace/textbooks/', data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  updateTextbook: async (isbn: string, data: Partial<TextbookData>): Promise<Product> => {
    try {
      const response = await apiClient.patch<Product>(`/marketplace/textbooks/${isbn}/`, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  deleteTextbook: async (isbn: string): Promise<void> => {
    try {
      await apiClient.delete(`/marketplace/textbooks/${isbn}/`);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  uploadTextbookImage: async (isbn: string, imageFile: File): Promise<{ url: string }> => {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const response = await apiClient.post<{ url: string }>(
        `/marketplace/textbooks/${isbn}/images/`,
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

  deleteTextbookImage: async (isbn: string, imageUrl: string): Promise<void> => {
    try {
      await apiClient.delete(`/marketplace/textbooks/${isbn}/images/`, {
        data: { image_url: imageUrl }
      });
    } catch (error) {
      throw handleApiError(error);
    }
  },

  getCourseCodes: async (): Promise<string[]> => {
    try {
      const response = await apiClient.get<string[]>(API_CONFIG.ENDPOINTS.TEXTBOOKS.COURSE_CODES);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  lookupISBN: async (isbn: string): Promise<{
    title: string;
    author: string;
    edition?: string;
    publisher?: string;
    published_date?: string;
  }> => {
    try {
      const response = await apiClient.get(`/marketplace/textbooks/${isbn}/lookup/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
};

// look at importantation from the config and why there is an
// error when i try to import from the current implementation expecially from the ones that have the
// data type specified
