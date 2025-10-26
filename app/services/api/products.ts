// Simplified Products API using unified service
import { productsApi, categoriesApi } from './unified';
import type {
    ProductSearchFilters,
    ProductSearchResponse,
    CreateProductData,
    UpdateProductData,
    Category,
    Product,
    ProductCondition,
    ProductConditionsResponse
} from '@/types/product';
import { handleApiError } from '@/utils/errorHandling';
import { CategoryStats } from '@/types/common';

/**
 * Ensures data is always returned as an array
 */
const ensureArray = <T>(data: T | T[] | null | undefined): T[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    return [data];
};

/**
 * Transform category API response to match frontend interface
 */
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

/**
 * Transform API response to match frontend interface
 */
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

// Simplified Products API service
export const productsApiService = {
    // Product operations
    async getProducts(params?: Record<string, any>): Promise<Product[]> {
        try {
            const response = await productsApi.list(params);
            const products = ensureArray(response.data);
            return products.map(transformProduct);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getProduct(id: number): Promise<Product> {
        try {
            const response = await productsApi.get(id);
            return transformProduct(response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getProductBySlug(slug: string): Promise<Product> {
        try {
            const response = await productsApi.getBySlug(slug);
            return transformProduct(response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async createProduct(data: CreateProductData): Promise<Product> {
        try {
            const response = await productsApi.create(data);
            return transformProduct(response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async updateProduct(id: number, data: UpdateProductData): Promise<Product> {
        try {
            const response = await productsApi.update(id, data);
            return transformProduct(response.data);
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

    async searchProducts(filters: ProductSearchFilters): Promise<ProductSearchResponse> {
        try {
            const response = await productsApi.search(filters);
            const products = ensureArray(response.data);
            return {
                results: products.map(transformProduct),
                count: products.length,
                next: null,
                previous: null
            } as ProductSearchResponse;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getProductConditions(): Promise<ProductConditionsResponse> {
        try {
            const response = await productsApi.getConditions();
            return response.data || { conditions: [] };
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getMyProducts(): Promise<Product[]> {
        try {
            const response = await productsApi.getMyProducts();
            const products = ensureArray(response.data);
            return products.map(transformProduct);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getProductReviews(productId: number): Promise<any[]> {
        try {
            const response = await productsApi.getReviews(productId);
            return ensureArray(response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // Category operations
    async getCategories(): Promise<Category[]> {
        try {
            const response = await categoriesApi.list();
            const categories = ensureArray(response.data);
            return categories.map(transformCategory);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getCategory(id: number): Promise<Category> {
        try {
            const response = await categoriesApi.get(id);
            return transformCategory(response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async getCategoryBySlug(slug: string): Promise<Category> {
        try {
            const response = await categoriesApi.getBySlug(slug);
            return transformCategory(response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async createCategory(data: Partial<Category>): Promise<Category> {
        try {
            const response = await categoriesApi.create(data);
            return transformCategory(response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    async updateCategory(id: number, data: Partial<Category>): Promise<Category> {
        try {
            const response = await categoriesApi.update(id, data);
            return transformCategory(response.data);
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
            return ensureArray(response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    }
};

// Export individual functions for backward compatibility
export const {
    getProducts,
    getProduct,
    getProductBySlug,
    createProduct,
    updateProduct,
    deleteProduct,
    searchProducts,
    getProductConditions,
    getMyProducts,
    getProductReviews,
    getCategories,
    getCategory,
    getCategoryBySlug,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryStats
} = productsApiService;

// Export the service as default
export default productsApiService;