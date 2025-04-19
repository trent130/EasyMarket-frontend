import { SearchResults } from '@/types/common';
import apiClient from '../api-client';
import { SearchParams } from '@/types/index';
import { handleApiError } from '@/utils/errorHandling';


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
    search: (params: SearchParams): Promise<SearchResults> =>
        apiClient.get<SearchResults>('/marketplace/search', {
            params: Object.fromEntries(
                Object.entries(params).map(([key, value]) => [
                    key,
                    typeof value === 'object' ? JSON.stringify(value) : value
                ])
            )
        }).then(response => response.data),

    getAutoComplete: (query: string): Promise<string[]> =>
        apiClient.get<string[]>('/marketplace/search/autocomplete', {
            params: { query }
        }).then(response => response.data),


    // Search and recommendations
    // reviewing this
    searchR: async (query: string): Promise<any[]> => {
        try {
            const response = await apiClient.get('/marketplace/search/', { params: { q: query } });
            return ensureArray(response.data?.results || response.data);
        } catch (error) {
            return handleApiError(error);
        }
    },

    getRecommendations: async (): Promise<any[]> => {
        try {
            const response = await apiClient.get('/marketplace/recommendations/');
            return ensureArray(response.data?.results || response.data);
        } catch (error) {
            return handleApiError(error);
        }
    },

    getPopularSearches: (): Promise<string[]> =>
        apiClient.get<string[]>('/marketplace/search/popular').then(response => response.data),
};

export type SearchApi = typeof searchApi;


// look at the search implementation whether the first or the second one is efficient