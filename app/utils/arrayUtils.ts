/**
 * Utility functions for safe array handling
 * Helps prevent "map is not a function" errors
 */

/**
 * Ensures data is always returned as an array
 * This helps prevent "map is not a function" errors
 */
export const ensureArray = <T>(data: T | T[] | null | undefined): T[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    return [data];
};

/**
 * Safely extracts array data from API response
 * Handles different response formats and ensures array return
 */
export const extractArrayFromResponse = <T>(response: any, fallback: T[] = []): T[] => {
    // Try different possible response structures
    if (response?.data?.results && Array.isArray(response.data.results)) {
        return response.data.results;
    }
    if (response?.data?.items && Array.isArray(response.data.items)) {
        return response.data.items;
    }
    if (response?.data && Array.isArray(response.data)) {
        return response.data;
    }
    if (response?.results && Array.isArray(response.results)) {
        return response.results;
    }
    if (response?.items && Array.isArray(response.items)) {
        return response.items;
    }
    if (Array.isArray(response)) {
        return response;
    }
    
    console.warn('API response does not contain expected array structure:', response);
    return fallback;
};

/**
 * Safely maps over data, ensuring it's an array first
 */
export const safeMap = <T, R>(
    data: T | T[] | null | undefined,
    mapFn: (item: T, index: number) => R
): R[] => {
    const arrayData = ensureArray(data);
    return arrayData.map(mapFn);
};

/**
 * Safely filters data, ensuring it's an array first
 */
export const safeFilter = <T>(
    data: T | T[] | null | undefined,
    filterFn: (item: T, index: number) => boolean
): T[] => {
    const arrayData = ensureArray(data);
    return arrayData.filter(filterFn);
};

/**
 * Checks if data is a non-empty array
 */
export const isNonEmptyArray = <T>(data: any): data is T[] => {
    return Array.isArray(data) && data.length > 0;
};

/**
 * Gets the length of data, treating non-arrays as length 0
 */
export const safeLength = (data: any): number => {
    if (Array.isArray(data)) return data.length;
    if (data != null) return 1;
    return 0;
};
