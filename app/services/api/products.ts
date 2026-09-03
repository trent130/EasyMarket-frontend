// Consolidated Products API - Single source of truth
import { productsApi, categoriesApi } from './unified';
import apiClient from '@/services/api-client';
import { API_CONFIG } from './config';
import type {
    ProductSearchResponse,
    CreateProductData,
    UpdateProductData,
    Category,
    Product,
    ProductCondition,
    ProductConditionsResponse,
    ProductDraft,
    ProductValidationResult
} from '@/types/product';
import { handleApiError } from '@/utils/errorHandling';
import { CategoryStats } from '@/types/common';

const ensureArray = <T>(data: unknown): T[] => {
    if (Array.isArray(data)) return data as T[];
    if (data && typeof data === 'object' && 'results' in data) {
        const results = (data as { results?: unknown }).results;
        return Array.isArray(results) ? results as T[] : [];
    }
    if (data && typeof data === 'object' && 'products' in data) {
        const products = (data as { products?: unknown }).products;
        return Array.isArray(products) ? products as T[] : [];
    }
    return [];
};

const transformCategory = (apiCategory: any): Category => {
    return {
        id: apiCategory.id,
        name: apiCategory.name,
        slug: apiCategory.slug,
        description: apiCategory.description || '',
        image: apiCategory.image || '/placeholder.jpg',
        productCount: apiCategory.product_count || 0,
        isActive: apiCategory.is_active ?? true,
    };
};

const transformProduct = (apiProduct: any): Product => {
    const mapCondition = (condition: string): ProductCondition => {
        switch (condition) {
            case 'like_new': return 'likeNew';
            case 'new': return 'new';
            case 'good': return 'good';
            case 'fair': return 'fair';
            case 'poor': return 'poor';
            default: return 'good';
        }
    };

    return {
        id: apiProduct.id,
        slug: apiProduct.slug,
        title: apiProduct.title,
        description: apiProduct.description || '',
        price: parseFloat(apiProduct.price) || 0,
        categoryId: apiProduct.category,
        categoryName: apiProduct.category_name || '',
        imageUrl: apiProduct.image_url || apiProduct.image || '/placeholder.jpg',
        image: apiProduct.image || apiProduct.image_url,
        isActive: apiProduct.is_active ?? true,
        student: {
            id: apiProduct.student,
            username: apiProduct.student_name || 'Unknown',
            rating: 0,
            products_count: 0,
            joined_date: ''
        },
        isWishlisted: apiProduct.is_wishlisted || false,
        availableStock: apiProduct.available_stock || 0,
        condition: mapCondition(apiProduct.condition || 'good'),
        createdAt: apiProduct.created_at || new Date().toISOString(),
        averageRating: apiProduct.average_rating || 0,
        updatedAt: apiProduct.updated_at || apiProduct.created_at || new Date().toISOString(),
        variants: {
            id: 0,
            name: '',
            sku: '',
            priceAdjustment: 0,
            availableStock: apiProduct.available_stock || 0,
            finalPrice: parseFloat(apiProduct.price) || 0,
            isActive: true
        },
        statistics: {
            totalSales: apiProduct.total_sales || 0,
            totalRevenue: 0,
            lastSaleDate: '',
            averageRating: apiProduct.average_rating || 0,
            reviewCount: 0,
            viewsCount: 0,
            avatar: {} as File
        },
        reviews: [] as any
    };
};

export interface ProductSearchApiFilters {
    query?: string;
    category?: number;
    min_price?: number;
    max_price?: number;
    condition?: string;
    sort_by?: string;
    in_stock?: boolean;
    page?: number;
    page_size?: number;
}

export const productsApiService = {
    // ========== PUBLIC PRODUCT OPERATIONS ==========
    async getProducts(params?: Record<string, any>): Promise<Product[]> {
        try {
            const response = await productsApi.list(params);
            const products = ensureArray(response);
            return products.map(transformProduct);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getProduct(id: number): Promise<Product> {
        try {
            const response = await productsApi.get(id);
            return transformProduct(response);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getProductBySlug(slug: string): Promise<Product> {
        try {
            const response = await productsApi.getBySlug(slug);
            return transformProduct(response);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async searchProducts(filters: ProductSearchApiFilters): Promise<ProductSearchResponse> {
        try {
            const response = await productsApi.search(filters);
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
    },

    async getProductConditions(): Promise<ProductConditionsResponse> {
        try {
            return await productsApi.getConditions();
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getProductReviews(productId: number): Promise<any[]> {
        try {
            const response = await productsApi.getReviews(productId);
            return ensureArray(response);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // ========== AUTHENTICATED PRODUCT OPERATIONS ==========
    async createProduct(data: CreateProductData): Promise<Product> {
        try {
            const response = await productsApi.create(data);
            return transformProduct(response);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async updateProduct(id: number, data: UpdateProductData): Promise<Product> {
        try {
            const response = await productsApi.update(id, data);
            return transformProduct(response);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async deleteProduct(id: number): Promise<void> {
        try {
            await productsApi.delete(id);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // ========== MY PRODUCTS ==========
    async getMyProducts(_params?: { status?: string; page?: number }): Promise<Product[]> {
        try {
            const response = await productsApi.getMyProducts();
            const products = ensureArray(response);
            return products.map(transformProduct);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async updateProductStatus(id: number, status: 'active' | 'sold' | 'draft'): Promise<Product> {
        try {
            const response = await apiClient.patch<Product>(
                `${API_CONFIG.ENDPOINTS.PRODUCTS.MY_PRODUCT_STATUS(id)}`,
                { status }
            );
            return transformProduct(response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // ========== DRAFT OPERATIONS ==========
    async validateProduct(data: Partial<ProductDraft>): Promise<ProductValidationResult> {
        try {
            const response = await apiClient.post<ProductValidationResult>(
                API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.VALIDATE,
                data
            );
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async saveDraft(data: ProductDraft): Promise<Product> {
        try {
            const response = await apiClient.post<Product>(
                API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.CREATE,
                { ...data, draft: true }
            );
            return transformProduct(response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async updateDraft(id: number, data: Partial<ProductDraft>): Promise<Product> {
        try {
            const response = await apiClient.patch<Product>(
                API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.UPDATE(id),
                data
            );
            return transformProduct(response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getDraft(id: number): Promise<Product> {
        try {
            const response = await apiClient.get<Product>(
                API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.GET(id)
            );
            return transformProduct(response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async publishDraft(id: number): Promise<Product> {
        try {
            const response = await apiClient.post<Product>(
                API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.PUBLISH(id)
            );
            return transformProduct(response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async deleteDraft(id: number): Promise<void> {
        try {
            await apiClient.delete(API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.DELETE(id));
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // ========== IMAGE OPERATIONS ==========
    async uploadImage(file: File): Promise<{ url: string }> {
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
    },

    async deleteImage(imageUrl: string): Promise<void> {
        try {
            await apiClient.delete(
                API_CONFIG.ENDPOINTS.PRODUCTS.DRAFT.DELETE_IMAGE,
                { data: { image_url: imageUrl } }
            );
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async uploadProductImage(id: number, imageFile: File): Promise<{ url: string }> {
        try {
            const formData = new FormData();
            formData.append('image', imageFile);

            const response = await apiClient.post<{ url: string }>(
                API_CONFIG.ENDPOINTS.PRODUCTS.MY_PRODUCT_IMAGES(id),
                formData,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async deleteProductImage(id: number, imageUrl: string): Promise<void> {
        try {
            await apiClient.delete(
                API_CONFIG.ENDPOINTS.PRODUCTS.MY_PRODUCT_IMAGES(id),
                { data: { image_url: imageUrl } }
            );
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // ========== CATEGORY OPERATIONS ==========
    async getCategories(): Promise<Category[]> {
        try {
            const response = await categoriesApi.list();
            const categories = ensureArray(response);
            return categories.map(transformCategory);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getCategory(id: number): Promise<Category> {
        try {
            const response = await categoriesApi.get(id);
            return transformCategory(response);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getCategoryBySlug(slug: string): Promise<Category> {
        try {
            const response = await categoriesApi.getBySlug(slug);
            return transformCategory(response);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async createCategory(data: Partial<Category>): Promise<Category> {
        try {
            const response = await categoriesApi.create(data);
            return transformCategory(response);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async updateCategory(id: number, data: Partial<Category>): Promise<Category> {
        try {
            const response = await categoriesApi.update(id, data);
            return transformCategory(response);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async deleteCategory(id: number): Promise<void> {
        try {
            await categoriesApi.delete(id);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getCategoryStats(): Promise<CategoryStats[]> {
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
};

// Export individual functions for convenience
export const {
    getProducts,
    getProduct,
    getProductBySlug,
    searchProducts,
    getProductConditions,
    getProductReviews,
    createProduct,
    updateProduct,
    deleteProduct,
    getMyProducts,
    updateProductStatus,
    validateProduct,
    saveDraft,
    updateDraft,
    getDraft,
    publishDraft,
    deleteDraft,
    uploadImage,
    deleteImage,
    uploadProductImage,
    deleteProductImage,
    getCategories,
    getCategory,
    getCategoryBySlug,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryStats
} = productsApiService;

// Backward compatibility exports
export const addProductApi = {
    validateProduct: productsApiService.validateProduct,
    saveDraft: productsApiService.saveDraft,
    updateDraft: productsApiService.updateDraft,
    getDraft: productsApiService.getDraft,
    publishDraft: productsApiService.publishDraft,
    deleteDraft: productsApiService.deleteDraft,
    uploadImage: productsApiService.uploadImage,
    deleteImage: productsApiService.deleteImage,
};

export const myProductsApi = {
    getMyProducts: productsApiService.getMyProducts,
    createProduct: productsApiService.createProduct,
    updateProduct: productsApiService.updateProduct,
    deleteProduct: productsApiService.deleteProduct,
    updateProductStatus: productsApiService.updateProductStatus,
    uploadProductImage: productsApiService.uploadProductImage,
    deleteProductImage: productsApiService.deleteProductImage,
};

export default productsApiService;
