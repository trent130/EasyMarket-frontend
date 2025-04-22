import { FooterData } from '@/types/common';
import apiClient from '@/services/api-client';
import { handleApiError } from '@/utils/errorHandling';

export const footerApi = {
  getFooterData: async (): Promise<FooterData> => {
    try {
      const response = await apiClient.get<FooterData>('/pages/footer');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  }
};

export type FooterApi = typeof footerApi; 