import { FooterData } from '@/types/common';
import apiClient from '../api-client';

export const footerApi = {
  getFooterData: async (): Promise<FooterData> => {
    const response = await apiClient.get<FooterData>('/pages/footer');
    return response.data;
  }
};

export type FooterApi = typeof footerApi; 