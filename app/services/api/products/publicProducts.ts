import { productsApi } from '../unified';
import apiClient from '@/services/api-client';
import { API_CONFIG } from '../config';
import type {
    Product,
    ProductConditionsResponse,
    ProductReview,
    ProductSearchResponse
} from '@/types/product';
import { handleApiError } from '@/utils/errorHandling';
import { ensureArray, transformProduct } from './transformers';
import type { ProductSearchApiFilters } from './types';

// ========== PUBLIC PRODUCT OPERATIONS ==========
export async function getProducts(params?: Record<string, unknown>): Promise<Product[]> {
    try {
        const response = await productsApi.list(params);
        const products = ensureArray(response);
        return products.map(transformProduct);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function getFeaturedProducts(): Promise<Product[]> {
    try {
        const response = await productsApi.getFeatured();
        const products = ensureArray(response);
        return products.map(transformProduct);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function getTrendingProducts(): Promise<Product[]> {
    try {
        // The trending action ranks by views/sales; the list endpoint
        // ignores a `trending=true` param.
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.TRENDING);
        return ensureArray(response.data).map(transformProduct);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function getProduct(id: number): Promise<Product> {
    try {
        const response = await productsApi.get(id);
        return transformProduct(response);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function getProductBySlug(slug: string): Promise<Product> {
    try {
        const response = await productsApi.getBySlug(slug);
        return transformProduct(response);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function searchProducts(filters: ProductSearchApiFilters): Promise<ProductSearchResponse> {
    try {
        const response = await productsApi.search({ ...filters });
        const products = ensureArray(response);
        const responseRecord = response && typeof response === 'object'
            ? response as { count?: unknown; next?: unknown; previous?: unknown }
            : undefined;
        return {
            results: products.map(transformProduct),
            count: typeof responseRecord?.count === 'number' ? responseRecord.count : products.length,
            next: typeof responseRecord?.next === 'string' ? responseRecord.next : null,
            previous: typeof responseRecord?.previous === 'string' ? responseRecord.previous : null,
        };
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function getProductConditions(): Promise<ProductConditionsResponse> {
    try {
        return await productsApi.getConditions();
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function getProductReviews(productId: number): Promise<ProductReview[]> {
    try {
        const response = await productsApi.getReviews(productId);
        return ensureArray<ProductReview>(response);
    } catch (error) {
        throw handleApiError(error);
    }
}
