import { categoriesApi } from '../unified';
import type { Category } from '@/types/product';
import { handleApiError } from '@/utils/errorHandling';
import type { CategoryStats } from '@/types/common';
import { ensureArray, transformCategory } from './transformers';

// ========== CATEGORY OPERATIONS ==========
export async function getCategories(): Promise<Category[]> {
    try {
        const response = await categoriesApi.list();
        const categories = ensureArray(response);
        return categories.map(transformCategory);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function getCategory(id: number): Promise<Category> {
    try {
        const response = await categoriesApi.get(id);
        return transformCategory(response);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function getCategoryBySlug(slug: string): Promise<Category> {
    try {
        const response = await categoriesApi.getBySlug(slug);
        return transformCategory(response);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function getCategoryStats(): Promise<CategoryStats[]> {
    try {
        const response = await categoriesApi.getStats();
        const categories = (
            response && typeof response === 'object' && 'categories' in response
                ? (response as { categories?: unknown }).categories
                : response
        );
        return ensureArray(categories);
    } catch (error) {
        throw handleApiError(error);
    }
}
