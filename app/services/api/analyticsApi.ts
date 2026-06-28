import { AnalyticsData } from '@/types/common';
import apiClient from '@/services/api-client';
import { handleApiError } from '@/utils/errorHandling';

export const analyticsApi = {
    getDashboardMetrics: async (params: { period?: string }): Promise<AnalyticsData> => {
        try {
            const response = await apiClient.get<AnalyticsData>('/admin/analytics/dashboard/', { params });
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    getMetricTimeSeries: async (params: {
        metric: 'users' | 'orders' | 'revenue';
        period?: 'day' | 'week' | 'month';
        start_date?: string;
        end_date?: string;
    }): Promise<{ metric: string; period: string; data: Array<{ date: string; value: number }>; total: number; growth_rate: number }> => {
        try {
            const response = await apiClient.get('/admin/analytics/', { params });
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },
};

export type AnalyticsApi = typeof analyticsApi;
