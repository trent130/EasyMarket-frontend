// Consolidated Products API - Single source of truth
import { productsApi, categoriesApi } from './unified';
import apiClient from '@/services/api-client';
import { API_CONFIG } from './config';
import type {
    ApiCategory,
    ApiProduct,
    ApiProductStatistics,
    ProductSearchResponse,
    CreateProductData,
    UpdateProductData,
    Category,
    Product,
    ProductCondition,
    ProductConditionsResponse,
    ProductDraft,
    ProductReview,
    ProductReviews,
    ProductSeller,
    ProductStatistics,
    ProductVariant,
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

const transformCategory = (raw: unknown): Category => {
    // Raw products.serializers.CategorySerializer payload.
    const apiCategory = raw as ApiCategory;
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

const toNumber = (value: unknown, fallback = 0): number => {
    if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
    if (typeof value === 'string' && value.trim() !== '') {
        const parsed = Number.parseFloat(value);
        return Number.isFinite(parsed) ? parsed : fallback;
    }
    return fallback;
};

const normalizeCategory = (category: unknown): { id: number; name: string } => {
    if (category && typeof category === 'object') {
        const value = category as { id?: number; name?: string };
        return { id: value.id ?? 0, name: value.name ?? '' };
    }
    return { id: typeof category === 'number' ? category : 0, name: '' };
};

const normalizeStudent = (apiProduct: ApiProduct): ProductSeller => {
    if (apiProduct.student && typeof apiProduct.student === 'object') {
        const student = apiProduct.student;
        return {
            id: student.id ?? 0,
            username: student.username || 'Unknown',
            rating: toNumber(student.rating),
            products_count: toNumber(student.products_count),
            joined_date: student.joined_date || ''
        };
    }
    return {
        id: typeof apiProduct.student === 'number' ? apiProduct.student : 0,
        username: apiProduct.student_name || 'Unknown',
        rating: 0,
        products_count: 0,
        joined_date: ''
    };
};

const normalizeVariant = (apiProduct: ApiProduct): ProductVariant => {
    const variant = Array.isArray(apiProduct.variants) ? apiProduct.variants[0] : apiProduct.variants;
    return {
        id: variant?.id ?? 0,
        name: variant?.name ?? '',
        sku: variant?.sku ?? '',
        priceAdjustment: toNumber(variant?.price_adjustment),
        availableStock: toNumber(variant?.available_stock, toNumber(apiProduct.available_stock)),
        finalPrice: toNumber(variant?.final_price, toNumber(apiProduct.price)),
        isActive: variant?.is_active ?? true
    };
};

const normalizeReviews = (apiProduct: ApiProduct): ProductReviews => {
    const raw = apiProduct.reviews;
    if (Array.isArray(raw)) {
        return {
            average: toNumber(apiProduct.average_rating),
            count: raw.length,
            recent: raw as ProductReviews['recent']
        };
    }
    const reviews = raw && typeof raw === 'object' ? raw : ({} as Partial<ProductReviews>);
    return {
        average: toNumber(reviews.average, toNumber(apiProduct.average_rating)),
        count: toNumber(reviews.count),
        recent: Array.isArray(reviews.recent) ? reviews.recent : []
    };
};

const normalizeStatistics = (apiProduct: ApiProduct): ProductStatistics => {
    const stats = apiProduct.statistics && typeof apiProduct.statistics === 'object'
        ? apiProduct.statistics
        : ({} as Partial<ApiProductStatistics>);
    return {
        totalSales: toNumber(stats.total_sales, toNumber(apiProduct.total_sales)),
        totalRevenue: toNumber(stats.total_revenue, toNumber(apiProduct.total_revenue)),
        lastSaleDate: stats.last_sale_date ?? apiProduct.last_sale_date ?? '',
        averageRating: toNumber(stats.average_rating, toNumber(apiProduct.average_rating)),
        reviewCount: toNumber(stats.review_count),
        viewsCount: toNumber(stats.views_count, toNumber(apiProduct.views_count))
    };
};

const transformProduct = (raw: unknown): Product => {
    // Raw product payload from the products serializers.
    const apiProduct = raw as ApiProduct;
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

    const category = normalizeCategory(apiProduct.category);

    return {
        id: apiProduct.id,
        slug: apiProduct.slug,
        title: apiProduct.title,
        description: apiProduct.description || '',
        price: toNumber(apiProduct.price),
        categoryId: category.id,
        categoryName: category.name || apiProduct.category_name || '',
        imageUrl: apiProduct.image_url || apiProduct.image || '/placeholder.jpg',
        image: apiProduct.image || apiProduct.image_url,
        isActive: apiProduct.is_active ?? (apiProduct.status ? apiProduct.status === 'active' : true),
        status: apiProduct.status
            ?? (apiProduct.is_draft
                ? 'draft'
                : apiProduct.is_active === false
                    ? 'inactive'
                    : apiProduct.is_active === true
                        ? 'active'
                        : undefined),
        student: normalizeStudent(apiProduct),
        sellerUserId: apiProduct.seller_user_id ?? undefined,
        isWishlisted: apiProduct.is_wishlisted || false,
        availableStock: toNumber(apiProduct.available_stock),
        condition: mapCondition(apiProduct.condition || 'good'),
        createdAt: apiProduct.created_at || new Date().toISOString(),
        averageRating: toNumber(apiProduct.average_rating),
        updatedAt: apiProduct.updated_at || apiProduct.created_at || new Date().toISOString(),
        variants: normalizeVariant(apiProduct),
        statistics: normalizeStatistics(apiProduct),
        reviews: normalizeReviews(apiProduct)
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

export interface MyProductsPage {
    results: Product[];
    count: number;
    next: string | null;
    previous: string | null;
}

export const productsApiService = {
    // ========== PUBLIC PRODUCT OPERATIONS ==========
    async getProducts(params?: Record<string, unknown>): Promise<Product[]> {
        try {
            const response = await productsApi.list(params);
            const products = ensureArray(response);
            return products.map(transformProduct);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getFeaturedProducts(): Promise<Product[]> {
        try {
            const response = await productsApi.getFeatured();
            const products = ensureArray(response);
            return products.map(transformProduct);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getTrendingProducts(): Promise<Product[]> {
        try {
            // The trending action ranks by views/sales; the list endpoint
            // ignores a `trending=true` param.
            const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.TRENDING);
            return ensureArray(response.data).map(transformProduct);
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
    },

    async getProductConditions(): Promise<ProductConditionsResponse> {
        try {
            return await productsApi.getConditions();
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getProductReviews(productId: number): Promise<ProductReview[]> {
        try {
            const response = await productsApi.getReviews(productId);
            return ensureArray<ProductReview>(response);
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
    async getMyProducts(params?: {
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
    getFeaturedProducts,
    getTrendingProducts,
    getProduct,
    getProductBySlug,
    searchProducts,
    getProductConditions,
    getProductReviews,
    createProduct,
    updateProduct,
    deleteProduct,
    getMyProducts,
    validateProduct,
    saveDraft,
    updateDraft,
    getDraft,
    publishDraft,
    deleteDraft,
    uploadImage,
    deleteImage,
    getCategories,
    getCategory,
    getCategoryBySlug,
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
};

export default productsApiService;
