import apiClient from '@/services/api-client';
import { API_CONFIG } from '../config';
import type { Product, ProductDraft, ProductValidationResult } from '@/types/product';
import { handleApiError } from '@/utils/errorHandling';
import { transformProduct } from './transformers';

// ========== DRAFT OPERATIONS ==========
export async function validateProduct(data: Partial<ProductDraft>): Promise<ProductValidationResult> {
    try {
        const response = await apiClient.post<ProductValidationResult>(
            API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.VALIDATE,
            data
        );
        return response.data;
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function saveDraft(data: ProductDraft): Promise<Product> {
    try {
        const response = await apiClient.post<Product>(
            API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.CREATE,
            { ...data, draft: true }
        );
        return transformProduct(response.data);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function updateDraft(id: number, data: Partial<ProductDraft>): Promise<Product> {
    try {
        const response = await apiClient.patch<Product>(
            API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.UPDATE(id),
            data
        );
        return transformProduct(response.data);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function getDraft(id: number): Promise<Product> {
    try {
        const response = await apiClient.get<Product>(
            API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.GET(id)
        );
        return transformProduct(response.data);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function publishDraft(id: number): Promise<Product> {
    try {
        const response = await apiClient.post<Product>(
            API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.PUBLISH(id)
        );
        return transformProduct(response.data);
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function deleteDraft(id: number): Promise<void> {
    try {
        await apiClient.delete(API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.DELETE(id));
    } catch (error) {
        throw handleApiError(error);
    }
}

// ========== IMAGE OPERATIONS ==========
export async function uploadImage(file: File): Promise<{ url: string }> {
    try {
        const formData = new FormData();
        formData.append('image', file);

        const response = await apiClient.post<{ url: string }>(
            API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.UPLOAD_IMAGE,
            formData,
            { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        return response.data;
    } catch (error) {
        throw handleApiError(error);
    }
}

export async function deleteImage(imageUrl: string): Promise<void> {
    try {
        await apiClient.delete(
            API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.DELETE_IMAGE,
            { data: { image_url: imageUrl } }
        );
    } catch (error) {
        throw handleApiError(error);
    }
}
