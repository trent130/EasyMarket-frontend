import type {
    ProductDetail,
    ProductSearchFilters,
    ProductSearchResponse,
    CreateProductData,
    UpdateProductData,
    BulkActionData,
    UpdateStockData,
    Category,
    Product,
    ProductCondition,
    ProductConditionOption,
    ProductConditionsResponse
} from '@/types/product';
import apiClient from '@/services/api-client';
import { handleApiError } from '@/utils/errorHandling';
import { CategoryStats } from '@/types/common';
import { API_CONFIG } from './config';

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
 * Transform category API response to match frontend interface
 * Converts snake_case to camelCase and handles missing properties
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
 * Converts snake_case to camelCase and handles missing properties
 */
const transformProduct = (apiProduct: any): Product => {
    // Map API condition values to frontend types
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
        reviews: {
            id: '',
            userId: '',
            reviewer_name: '',
            rating: 0,
            comment: '',
            created_at: '',
            recent: [],
            average: apiProduct.average_rating || 0,
            count: 0
        }
    };
};

export const productService = {
    // Get all products with pagination and caching
    getProducts: async (page = 1): Promise<ProductSearchResponse> => {
        try {
            const response = await apiClient.get<ProductSearchResponse>('/products/products/', {
                params: { page }
            });
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // Get single product by ID or slug
    getProduct: async (identifier: number | string): Promise<ProductDetail> => {
        try {
            const response = await apiClient.get<ProductDetail>(`${API_CONFIG.ENDPOINTS.PRODUCTS.LIST}${identifier}/`);
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // Search products with filters
    searchProducts: async (filters: ProductSearchFilters): Promise<ProductSearchResponse> => {
        try {
            const response = await apiClient.get<ProductSearchResponse>(`${API_CONFIG.ENDPOINTS.PRODUCTS.LIST}search/`, {
                params: filters
            });
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // Get featured products
    getFeaturedProducts: async (): Promise<Product[]> => {
        try {
            const response = await apiClient.get<any[]>(`${API_CONFIG.ENDPOINTS.PRODUCTS.LIST}featured/`);
            const products = ensureArray(response.data);

            // Featured products endpoint doesn't include descriptions, so we'll fetch them individually
            // For performance, we'll limit to first 8 products and fetch details in parallel
            const limitedProducts = products.slice(0, 8);
            const productDetailsPromises = limitedProducts.map(async (product) => {
                try {
                    const detailResponse = await apiClient.get(`${API_CONFIG.ENDPOINTS.PRODUCTS.LIST}${product.slug}/`);
                    return { ...product, description: detailResponse.data.description || 'No description available' };
                } catch (error) {
                    console.warn(`Failed to fetch description for product ${product.slug}:`, error);
                    return { ...product, description: 'No description available' };
                }
            });

            const productsWithDescriptions = await Promise.all(productDetailsPromises);
            return productsWithDescriptions.map(transformProduct);
        } catch (error) {
            console.error('Failed to fetch featured products:', error);
            return []; // Return empty array instead of throwing
        }
    },

    // Get trending products
    getTrendingProducts: async (): Promise<Product[]> => {
        try {
            const response = await apiClient.get<any[]>(`${API_CONFIG.ENDPOINTS.PRODUCTS.LIST}trending/`);
            const products = ensureArray(response.data);

            // Trending products endpoint doesn't include descriptions, so we'll fetch them individually
            // For performance, we'll limit to first 8 products and fetch details in parallel
            const limitedProducts = products.slice(0, 8);
            const productDetailsPromises = limitedProducts.map(async (product) => {
                try {
                    const detailResponse = await apiClient.get(`${API_CONFIG.ENDPOINTS.PRODUCTS.LIST}${product.slug}/`);
                    return { ...product, description: detailResponse.data.description || 'No description available' };
                } catch (error) {
                    console.warn(`Failed to fetch description for product ${product.slug}:`, error);
                    return { ...product, description: 'No description available' };
                }
            });

            const productsWithDescriptions = await Promise.all(productDetailsPromises);
            return productsWithDescriptions.map(transformProduct);
        } catch (error) {
            console.error('Failed to fetch trending products:', error);
            return []; // Return empty array instead of throwing
        }
    },

    // Create new product
    createProduct: async (data: CreateProductData): Promise<ProductDetail> => {
        try {
            // Handle file upload with FormData
            const formData = new FormData();
            Object.entries(data).forEach(([key, value]) => {
                if (value !== undefined) {
                    formData.append(key, value);
                }
            });

            const response = await apiClient.post<ProductDetail>(API_CONFIG.ENDPOINTS.PRODUCTS.LIST, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // Update existing product
    updateProduct: async (id: number, data: UpdateProductData): Promise<ProductDetail> => {
        try {
            // Handle file upload with FormData
            const formData = new FormData();
            Object.entries(data).forEach(([key, value]) => {
                if (value !== undefined) {
                    formData.append(key, value);
                }
            });

            const response = await apiClient.patch<ProductDetail>(`${API_CONFIG.ENDPOINTS.PRODUCTS.LIST}${id}/`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // Delete product (soft delete)
    deleteProduct: async (id: number): Promise<void> => {
        try {
            await apiClient.delete(`${API_CONFIG.ENDPOINTS.PRODUCTS.LIST}/${id}/`);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // Update product stock
    updateStock: async (id: number, data: UpdateStockData): Promise<ProductDetail> => {
        try {
            const response = await apiClient.post<ProductDetail>(
                `${API_CONFIG.ENDPOINTS.PRODUCTS.DETAIL}/update_stock/`,
                data
            );
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // Perform bulk actions on products
    bulkAction: async (data: BulkActionData): Promise<void> => {
        try {
            await apiClient.post(`${API_CONFIG.ENDPOINTS.PRODUCTS.LIST}bulk_action/`, data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    getReviews: async (productId: string): Promise<any[]> => {
        try {
            const response = await apiClient.get(`/marketplace/products/${productId}/reviews/`);
            return ensureArray(response.data?.results || response.data);
        } catch (error) {
            throw handleApiError(error);
        }
    },

    addReview: async (productId: string, reviewData: any): Promise<any> => {
        try {
            const response = await apiClient.post(`/marketplace/products/${productId}/reviews/`, reviewData);
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    // Get all categories
    getCategories: async (): Promise<Category[]> => {
        try {
            const response = await apiClient.get<{
                count: number;
                next: string | null;
                previous: string | null;
                results: any[];
            }>(API_CONFIG.ENDPOINTS.PRODUCTS.CATEGORIES);

            // Transform the categories to match frontend interface
            const categories = ensureArray(response.data.results);
            return categories.map(transformCategory);
        } catch (error) {
            console.error('Failed to fetch categories:', error);
            return []; // Return empty array instead of throwing
        }
    },

    // Get all product conditions
    getConditions: async (): Promise<ProductConditionsResponse> => {
        try {
            console.log('🌐 Making API call to:', API_CONFIG.ENDPOINTS.PRODUCTS.CONDITIONS);
            const response = await apiClient.get<{
                conditions: ProductConditionOption[];
                default: string;
            }>(API_CONFIG.ENDPOINTS.PRODUCTS.CONDITIONS);

            console.log('🎯 Raw API response:', response);
            console.log('📦 Response data:', response.data);
            console.log('📋 Response status:', response.status);

            // Handle the new API response structure
            const conditions = ensureArray(response.data?.conditions || []);
            console.log('🔧 Processed conditions:', conditions);

            return { conditions };
        } catch (error) {
            console.error('💥 API call failed:', error);
            console.log('🔄 Returning fallback conditions...');
            // Return fallback conditions
            const fallbackConditions = {
                conditions: [
                    { value: 'new', display_name: 'New' },
                    { value: 'like_new', display_name: 'Like New' },
                    { value: 'good', display_name: 'Good' },
                    { value: 'fair', display_name: 'Fair' }
                ]
            };
            console.log('📋 Fallback conditions:', fallbackConditions);
            return fallbackConditions;
        }
    },

    // Get fallback conditions (for offline use)
    getConditionsFallback: (): ProductConditionsResponse => {
        return {
            conditions: [
                { value: 'new', display_name: 'New', description: 'Brand new, never used' },
                { value: 'like_new', display_name: 'Like New', description: 'Like new condition' },
                { value: 'good', display_name: 'Good', description: 'Lightly used, minor wear' },
                { value: 'fair', display_name: 'Fair', description: 'Moderately used, visible wear' }
            ]
        };
    },

    // fetch category using the slug identifier
    fetchCategoryBySlug: async (slug: string): Promise<Category> => {
        try {
            const response = await apiClient.get<any>(API_CONFIG.ENDPOINTS.PRODUCTS.CATEGORY_DETAILS(slug));
            return transformCategory(response.data);
        } catch (error) {
            console.error('Failed to fetch category by slug:', error);
            throw handleApiError(error)
        }
    },

    // Featured Categories
    fetchFeaturedCategories: async (): Promise<Category[]> => {
        try {
            // Use the main categories endpoint and filter for featured ones
            // or implement a specific featured endpoint if available
            const response = await apiClient.get<{
                count: number;
                next: string | null;
                previous: string | null;
                results: any[];
            }>(`${API_CONFIG.ENDPOINTS.PRODUCTS.CATEGORIES}?featured=true`);

            const categories = ensureArray(response.data.results);
            return categories.map(transformCategory);
        } catch (error) {
            console.error('Failed to fetch featured categories:', error);
            return []; // Return empty array instead of throwing
        }
    },

    // fetch stats for the category
    fetchCategoryStats: async (categoryId: number): Promise<CategoryStats> => {
        try {
            const response = await apiClient.get<CategoryStats>(`/products/categories/${categoryId}/stats/`);
            return response.data;
        } catch (error) {
            throw handleApiError(error)
        }
    },

    // Get products by category
    getProductsByCategory: async (slug: string, page = 1): Promise<ProductSearchResponse> => {
        try {
            // Use the marketplace search endpoint with category filter
            const response = await apiClient.get<{
                count: number;
                next: string | null;
                previous: string | null;
                results: any[];
            }>(API_CONFIG.ENDPOINTS.MARKETPLACE.SEARCH, {
                params: {
                    category: slug,
                    page
                }
            });

            // Transform the response to match expected format
            return {
                count: response.data.count,
                next: response.data.next,
                previous: response.data.previous,
                results: response.data.results.map(transformProduct)
            };
        } catch (error) {
            console.error('Failed to fetch products by category:', error);
            throw handleApiError(error);
        }
    },

    /**
 * Fetches detailed information about a product using its slug.
 *
 * @param slug - The unique identifier for the product.
 * @returns A promise that resolves to a Product object containing detailed information.
 */
    getProductDetails: async (slug: string): Promise<Product> => {
        try {
            const response = await apiClient.get<Product>(`/products/products/${slug}/`);
            return response.data;
        } catch (error: any) {
            if (error.response?.status === 404) {
                throw new Error('Product not found');
            }
            throw error;
        }
    },

    // Cache management
    clearProductCache: async (): Promise<void> => {
        try {
            await apiClient.post('/products/products/clear_cache/');
        } catch (error) {
            throw handleApiError(error);
        }
    }
};