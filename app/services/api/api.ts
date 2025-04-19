import axios, { AxiosError } from "axios";
import { Category, Product } from '@/types/product';
import { ApiError } from '@/types/api';
import apiClient from "../api-client";

/**
 * Formats API errors consistently
 */
const handleApiError = (error: unknown): never => {
    if (isApiError(error)) {
        const apiError: ApiError = {
            message: error.response?.data?.message || 'An error occurred',
            status: error.response?.status || 500,
            //code: error.response?.data?.code,
            //details: error.response?.data?.details
        };
        throw apiError;
    }

    // For non-API errors
    throw {
        message: error instanceof Error ? error.message : 'An unexpected error occurred',
        status: 500
    } as ApiError;
};

/**
 * Type guard for API errors
 */
const isApiError = (error: unknown): error is { response?: { data?: { message?: string }; status?: number } } => {
    return axios.isAxiosError(error);
  };

/**
 * Ensures data is always returned as an array
 * This helps prevent "map is not a function" errors
 */
const ensureArray = <T>(data: T | T[] | null | undefined): T[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    return [data];
};

/**
 * API Service - Centralized API interaction layer
 */
export const apiService = {
    // Product related endpoints
    // products: {
    //     getList: async (params?: Record<string, string | number>): Promise<Product[]> => {
    //         try {
    //             // what do you do surely?
    //             const response = await apiClient.get('/marketplace/search/', { params });
    //             // Ensure we always return an array of products
    //             const products = response.data?.results || response.data?.data || response.data;
    //             return ensureArray(products);
    //         } catch (error) {
    //             return handleApiError(error);
    //         }
    //     },
    // },

    // Category related endpoints
    categories: {
        getList: async (): Promise<Category[]> => {
            try {
                // There's no explicit categories endpoint in the URLs, so we might need to
                // extract categories from products or use a different approach
                const response = await apiClient.get('/marketplace/search/', { params: { category: true } });

                // Debug the response to see what's coming back
                console.log('Categories response:', response.data);

                // Handle different response formats
                let categories;
                if (response.data?.categories) {
                    categories = response.data.categories;
                } else if (response.data?.results) {
                    categories = response.data.results;
                } else if (response.data?.data) {
                    categories = response.data.data;
                } else if (Array.isArray(response.data)) {
                    categories = response.data;
                } else if (typeof response.data === 'object') {
                    // If it's an object but not an array, try to extract values
                    categories = Object.values(response.data);
                } else {
                    categories = [];
                }

                // Ensure it's an array
                if (!Array.isArray(categories)) {
                    console.error('Categories is not an array:', categories);
                    return [];
                }

                return categories;
            } catch (error) {
                console.error('Error fetching categories:', error);
                return []; // Return empty array instead of throwing
            }
        },

        getDetail: async (id: string): Promise<Category> => {
            try {
                const response = await apiClient.get(`/marketplace/search/`, { params: { category: id } });
                return response.data?.data || response.data;
            } catch (error) {
                return handleApiError(error);
            }
        }
    },

    // // Convenience methods for 2FA
    // get2FAStatus: async (): Promise<TwoFactorStatusResponse> => {
    //     return apiService.twoFactor.getStatus();
    // },

    // enable2FA: async (): Promise<TwoFactorAuthResponse> => {
    //     return apiService.twoFactor.enable();
    // },

    // verify2FASetup: async (token: string): Promise<TwoFactorVerifyResponse> => {
    //     return apiService.twoFactor.verify(token);
    // },

    // disable2FA: async (token: string): Promise<TwoFactorVerifyResponse> => {
    //     return apiService.twoFactor.disable(token);
    // },

    // validate2FAToken: async (token: string): Promise<TwoFactorVerifyResponse> => {
    //     return apiService.twoFactor.validate(token);
    // },

    // Convenience methods for auth
    // login: async (credentials: LoginCredentials): Promise<AuthTokens> => {
    //     return apiService.auth.login(credentials);
    // },

    // logout: async (): Promise<void> => {
    //     return apiService.auth.logout();
    // },

};