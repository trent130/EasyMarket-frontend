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

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null;

/**
 * Safely extracts array data from API response
 * Handles different response formats and ensures array return
 */
export const extractArrayFromResponse = <T>(response: unknown, fallback: T[] = []): T[] => {
    // Try different possible response structures
    if (isRecord(response)) {
        const data = response.data;
        if (isRecord(data)) {
            if (Array.isArray(data.results)) {
                return data.results as T[];
            }
            if (Array.isArray(data.items)) {
                return data.items as T[];
            }
        }
        if (Array.isArray(data)) {
            return data as T[];
        }
        if (Array.isArray(response.results)) {
            return response.results as T[];
        }
        if (Array.isArray(response.items)) {
            return response.items as T[];
        }
    }
    if (Array.isArray(response)) {
        return response as T[];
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
export const isNonEmptyArray = <T>(data: unknown): data is T[] => {
    return Array.isArray(data) && data.length > 0;
};

/**
 * Gets the length of data, treating non-arrays as length 0
 */
export const safeLength = (data: unknown): number => {
    if (Array.isArray(data)) return data.length;
    if (data != null) return 1;
    return 0;
};
