import { SearchResults } from '@/types/common';
import apiClient from '@/services/api-client';
import { SearchParams } from '@/types/index';
import { handleApiError } from '@/utils/errorHandling';
import { API_CONFIG } from './config';


/**
 * Ensures data is always returned as an array
 * This helps prevent "map is not a function" errors
 */
const ensureArray = <T>(data: T | T[] | null | undefined): T[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    return [data];
};

export const searchApi = {
    search: (params: SearchParams): Promise<SearchResults> => {
        const { query, ...rest } = params;
        return apiClient.get<SearchResults>(API_CONFIG.ENDPOINTS.MARKETPLACE.SEARCH, {
            params: Object.fromEntries(
                Object.entries({ ...rest, ...(query ? { q: query } : {}) }).map(([key, value]) => [
                    key,
                    typeof value === 'object' ? JSON.stringify(value) : value
                ])
            )
        }).then(response => response.data);
    },

    getAutoComplete: (query: string): Promise<string[]> =>
        apiClient.get<string[]>(`${API_CONFIG.ENDPOINTS.MARKETPLACE.SEARCH}autocomplete/`, {
            params: { query }
        }).then(response => response.data),


    // Search and recommendations
    // reviewing this
    // searchR: async (query: string): Promise<any[]> => {
    //     try {
    //         const response = await apiClient.get(API_CONFIG.ENDPOINTS.MARKETPLACE.SEARCH, { params: { q: query } });
    //         return ensureArray(response.data?.results || response.data);
    //     } catch (error) {
    //         return handleApiError(error);
    //     }
    // },

    getRecommendations: async (): Promise<any[]> => {
        try {
            const response = await apiClient.get(API_CONFIG.ENDPOINTS.MARKETPLACE.RECOMMENDATIONS);
            return ensureArray(response.data?.results || response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    getPopularSearches: (): Promise<string[]> =>
        apiClient.get<string[]>(`${API_CONFIG.ENDPOINTS.MARKETPLACE.SEARCH}popular/`).then(response => response.data),
};

export type SearchApi = typeof searchApi;


// look at the search implementation whether the first or the second one is efficient
// TODO: review the error handling of these apis