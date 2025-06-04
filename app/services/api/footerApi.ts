import { FooterData } from '@/types/common';
import apiClient from '@/services/api-client';
import { handleApiError } from '@/utils/errorHandling';
import { API_CONFIG } from './config';

export const footerApi = {
  getFooterData: async (): Promise<FooterData> => {
    try {
      const response = await apiClient.get<FooterData>(API_CONFIG.ENDPOINTS.PAGES.FOOTER);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  }
};

export type FooterApi = typeof footerApi; 