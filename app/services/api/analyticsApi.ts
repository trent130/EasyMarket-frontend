import { AnalyticsData } from '@/types/common';
import apiClient from '@/services/api-client';

export const analyticsApi = {
    getDashboardMetrics: (params: Record<string, string | number>): Promise<AnalyticsData> =>
        apiClient.get<AnalyticsData>('/admin/analytics/', { params }).then(response => response.data),

    getProductMetrics: (productId: number, params: Record<string, string | number>): Promise<AnalyticsData> =>
        apiClient.get<AnalyticsData>('/admin/analytics/', { params: { ...params, productId } }).then(response => response.data),

    getUserBehavior: (params: Record<string, string | number>): Promise<AnalyticsData> =>
        apiClient.get<AnalyticsData>('/admin/analytics/', { params }).then(response => response.data),

    exportReport: (params: Record<string, string | number>): Promise<Blob> =>
        apiClient.get('/admin/analytics/', {
            params,
            responseType: 'blob' // Important for binary data!
        }).then(response => response.data),
};

export type AnalyticsApi = typeof analyticsApi;

/**
 * TODO: implement the way for this to be fixed
 * add the endpoints to the backend, still figuring it out
 */