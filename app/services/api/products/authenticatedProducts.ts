import { productsApi } from '../unified';
import apiClient from '@/services/api-client';
import { API_CONFIG } from '../config';
import type { CreateProductData, Product, UpdateProductData } from '@/types/product';
import { handleApiError } from '@/utils/errorHandling';
import { ensureArray, transformProduct } from './transformers';
import type { MyProductsPage } from './types';

// ========== AUTHENTICATED PRODUCT OPERATIONS ==========
export async function createProduct(data: CreateProductData): Promise<Product> {
    try {
        const response = await productsApi.create(data);
        return transformProduct(response);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function updateProduct(id: number, data: UpdateProductData): Promise<Product> {
    try {
        const response = await productsApi.update(id, data);
        return transformProduct(response);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function deleteProduct(id: number): Promise<void> {
    try {
        await productsApi.delete(id);
    } catch (error) {
        throw handleApiError(error);
    }
}

// ========== MY PRODUCTS ==========
export async function getMyProducts(params?: {
    status?: string;
    search?: string;
    category?: number;
    page?: number;
    page_size?: number;
}): Promise<MyProductsPage> {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.MY_PRODUCTS, { params });
        const raw = response.data;
        const products = ensureArray(raw);
        const page = raw && typeof raw === 'object' && !Array.isArray(raw)
            ? raw as { count?: unknown; next?: unknown; previous?: unknown }
            : null;

        return {
            results: products.map(transformProduct),
            count: typeof page?.count === 'number' ? page.count : products.length,
            next: typeof page?.next === 'string' ? page.next : null,
            previous: typeof page?.previous === 'string' ? page.previous : null,
        };
    } catch (error) {
        throw handleApiError(error);
    }
}
