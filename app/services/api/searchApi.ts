import { SearchResults } from '@/types/common';
import apiClient from '../api-client';
import { SearchParams } from '@/types/index';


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

    getPopularSearches: (): Promise<string[]> =>
        apiClient.get<string[]>('/marketplace/search/popular').then(response => response.data),
};

export type SearchApi = typeof searchApi;
