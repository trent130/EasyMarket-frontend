import apiClient from '@/services/api-client';
import { Product, ProductCondition } from '@/types/product';
import {  WishlistItem } from '@/types/api';
import { Review, CartItem } from '@/types/marketplace';
import { API_CONFIG } from './config';
import { Orders } from '@/types/orders';
import { Category } from '@/types/product';
import { categoryCache, cartCache, wishlistCache, generateCacheKey } from './cache';
import { handleApiError } from '@/utils/errorHandling';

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
        imageUrl: apiProduct.image_url || '/placeholder.jpg',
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


export const marketplaceApi = {
  // Categories
  getCategories: async (params?: {
    parent_id?: number;
    include_children?: boolean;
  }): Promise<Category[]> => {
    try {
      const cacheKey = generateCacheKey('categories', params);
      const cachedData = categoryCache.get<Category[]>(cacheKey);
      if (cachedData) return cachedData;

      const response = await apiClient.get<{
        count: number;
        next: string | null;
        previous: string | null;
        results: any[];
      }>(API_CONFIG.ENDPOINTS.MARKETPLACE.CATEGORIES, { params });

      // Transform the categories to match frontend interface
      const categories = Array.isArray(response.data.results) ? response.data.results : [];
      const transformedCategories = categories.map(transformCategory);

      categoryCache.set(cacheKey, transformedCategories);
      return transformedCategories;
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      return []; // Return empty array instead of throwing
    }
  },

  // Products
  getProducts: async (params?: {
    category?: string;
    min_price?: number;
    max_price?: number;
    condition?: string;
    in_stock?: boolean;
    sort_by?: 'relevance' | 'price_asc' | 'price_desc' | 'newest';
    page?: number;
    limit?: number;
  }): Promise<{
    results: Product[];
    total: number;
    page: number;
    total_pages: number;
  }> => {
    try {
      // Temporarily disable caching to debug the issue
      // const cacheKey = generateCacheKey('products', params);
      // const cachedData = productCache.get<{
      //   results: Product[];
      //   total: number;
      //   page: number;
      //   total_pages: number;
      // }>(cacheKey);
      // if (cachedData) return cachedData;

      const response = await apiClient.get<{
        results: any[];
        total: number;
        page: number;
        total_pages: number;
      }>(API_CONFIG.ENDPOINTS.PRODUCTS.LIST, { params });

      // Temporarily return raw data to debug the issue
      console.log('Raw API response:', response.data);

      // Return raw data without transformation for debugging
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getCategoryDetails: async (slug: string): Promise<Category & {
    subcategories: Category[];
    featured_products: Product[];
  }> => {
    try {
      const cacheKey = generateCacheKey(`category:${slug}`);
      const cachedData = categoryCache.get<Category & { subcategories: Category[]; featured_products: Product[] }>(cacheKey);
      if (cachedData) return cachedData;

      const response = await apiClient.get<any>(API_CONFIG.ENDPOINTS.MARKETPLACE.CATEGORY_DETAILS(slug));

      // Transform the response data
      const transformedData = {
        ...transformCategory(response.data),
        subcategories: Array.isArray(response.data.subcategories)
          ? response.data.subcategories.map(transformCategory)
          : [],
        featured_products: Array.isArray(response.data.featured_products)
          ? response.data.featured_products.map(transformProduct)
          : []
      };

      categoryCache.set(cacheKey, transformedData);
      return transformedData;
    } catch (error) {
      console.error('Failed to fetch category details:', error);
      throw handleApiError(error)
    }
  },

  // Wishlist
  getWishlist: async (): Promise<WishlistItem[]> => {
    try {
      const cacheKey = 'wishlist';
      const cachedData = wishlistCache.get<WishlistItem[]>(cacheKey);
      if (cachedData) return cachedData;

      const response = await apiClient.get<WishlistItem[]>(API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST);
      wishlistCache.set(cacheKey, response.data);
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  addToWishlist: async (productId: string): Promise<WishlistItem> => {
    try {
      const response = await apiClient.post<WishlistItem>(`${API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST}${productId}/add/`, { product_id: productId });
      wishlistCache.delete('wishlist'); // Invalidate wishlist cache
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  removeFromWishlist: async (productId: string): Promise<void> => {
    try {
      await apiClient.post<void>(`${API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST}${productId}/remove/`, { product_id: productId });
      wishlistCache.delete('wishlist'); // Invalidate wishlist cache
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  // Cart
  getCart: async (): Promise<{
    items: CartItem[];
    total_items: number;
    total_amount: number;
  }> => {
    try {
      const cacheKey = 'cart';
      const cachedData = cartCache.get<{ items: CartItem[]; total_items: number; total_amount: number }>(cacheKey);
      if (cachedData) return cachedData;

      const response = await apiClient.get<{
        items: CartItem[];
        total_items: number;
        total_amount: number;
      }>(API_CONFIG.ENDPOINTS.MARKETPLACE.CART);
      cartCache.set(cacheKey, response.data);
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  addToCart: async (productId: string, quantity: number = 1): Promise<CartItem> => {
    try {
      const response = await apiClient.post<CartItem>(`${API_CONFIG.ENDPOINTS.MARKETPLACE.CART}add/`, {
        product_id: productId,
        quantity
      });
      cartCache.delete('cart'); // Invalidate cart cache
      return response.data;
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  removeFromCart: async (itemId: number): Promise<void> => {
    try {
      await apiClient.delete<void>(`${API_CONFIG.ENDPOINTS.MARKETPLACE.CART}items/${itemId}/`);
      cartCache.delete('cart'); // Invalidate cart cache
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  },

  updateCartItem: async (itemId: number, quantity: number): Promise<CartItem> => {
    try {
      const response = await apiClient.patch<CartItem>(`${API_CONFIG.ENDPOINTS.MARKETPLACE.CART}items/${itemId}/`, {
        quantity
      });
      cartCache.delete('cart'); // Invalidate cart cache
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  clearCart: async (): Promise<void> => {
    try {
      await apiClient.post<void>(`${API_CONFIG.ENDPOINTS.MARKETPLACE.CART}clear/`);
      cartCache.delete('cart'); // Invalidate cart cache
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Reviews
  getProductReviews: async (productId: number, params?: {
    rating?: number;
    sort_by?: 'latest' | 'rating';
    page?: number;
  }): Promise<{
    results: Review[];
    total: number;
    average_rating: number;
    rating_distribution: Record<number, number>;
  }> => {
    try {
      const response = await apiClient.get<{
        results: Review[];
        total: number;
        average_rating: number;
        rating_distribution: Record<number, number>;
      }>(API_CONFIG.ENDPOINTS.PRODUCTS.REVIEWS(productId), { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  addReview: async (productId: number, data: {
    rating: number;
    comment: string;
  }): Promise<Review> => {
    try {
      const response = await apiClient.post<Review>(API_CONFIG.ENDPOINTS.PRODUCTS.REVIEWS(productId), data);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  updateReview: async (reviewId: number, data: {
    rating?: number;
    comment?: string;
  }): Promise<Review> => {
    try {
      const response = await apiClient.patch<Review>(`${API_CONFIG.ENDPOINTS.MARKETPLACE.REVIEWS}/${reviewId}/`, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  deleteReview: async (reviewId: number): Promise<void> => {
    try {
    await apiClient.delete<void>(`${API_CONFIG.ENDPOINTS.MARKETPLACE.REVIEWS}/${reviewId}/`);
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Search
  search: async (params: {
    query: string;
    category?: string;
    min_price?: number;
    max_price?: number;
    sort_by?: 'relevance' | 'price_asc' | 'price_desc' | 'newest';
    page?: number;
  }): Promise<{
    results: Product[];
    total: number;
    page: number;
    categories: Category[];
    price_range: { min: number; max: number };
  }> => {
    try {
      const response = await apiClient.get<{
        results: any[];
        total: number;
        page: number;
        categories: Category[];
        price_range: { min: number; max: number };
      }>(API_CONFIG.ENDPOINTS.MARKETPLACE.SEARCH, { params });

      // Transform the products to match frontend interface
      const transformedData = {
        ...response.data,
        results: response.data.results.map(transformProduct)
      };

      return transformedData;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Recommendations
  getRecommendations: async (params?: {
    category?: string;
    limit?: number;
    exclude_ids?: number[];
  }): Promise<Product[]> => {
    try {
      const response = await apiClient.get<Product[]>(API_CONFIG.ENDPOINTS.MARKETPLACE.RECOMMENDATIONS, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Orders
  getOrders: async (params?: {
    status?: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    page?: number;
    limit?: number;
  }): Promise<{
    results: Orders[];
    total: number;
    page: number;
  }> => {
    try {
      const response = await apiClient.get<{
        results: Orders[];
        total: number;
        page: number;
      }>(API_CONFIG.ENDPOINTS.MARKETPLACE.ORDERS, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Messaging
  sendMessage: async (productId: number, message: string): Promise<void> => {
    try {
      await apiClient.post<void>(API_CONFIG.ENDPOINTS.MARKETPLACE.MESSAGES, {
        product_id: productId,
        message
      });
    } catch (error) {
      if (error) {
        throw handleApiError(error);
      } else {
        throw handleApiError({ response: { data: { message: 'Unexpected error occurred' }, status: 500 } });
      }
    }
  }
};


// implementations 

    // // Cart related endpoints
    // cart: {
    //     get: async (): Promise<any> => {
    //         try {
    //             const response = await apiClient.get('/marketplace/cart/');
    //             return response.data?.data || response.data;
    //         } catch (error) {
    //             return handleApiError(error);
    //         }
    //     },

    //     addItem: async (cartId: string, data: any): Promise<any> => {
    //         try {
    //             const response = await apiClient.post(`/marketplace/cart/${cartId}/add/`, data);
    //             return response.data?.data || response.data;
    //         } catch (error) {
    //             return handleApiError(error);
    //         }
    //     },

    //     removeItem: async (cartId: string, data: any): Promise<any> => {
    //         try {
    //             const response = await apiClient.post(`/marketplace/cart/${cartId}/remove/`, data);
    //             return response.data?.data || response.data;
    //         } catch (error) {
    //             return handleApiError(error);
    //         }
    //     },

    //     clear: async (cartId: string): Promise<void> => {
    //         try {
    //             await apiClient.post(`/marketplace/cart/${cartId}/clear/`);
    //         } catch (error) {
    //             return handleApiError(error);
    //         }
    //     }
    // },
