import apiClient from '@/services/api-client';
import { Product, ProductCondition } from '@/types/product';
import {  WishlistItem } from '@/types/api';
import { Review, CartItem } from '@/types/marketplace';
import { API_CONFIG } from './config';
import { Orders } from '@/types/orders';
import { Category } from '@/types/product';
import { categoryCache, cartCache, wishlistCache, generateCacheKey } from './cache';
import { handleApiError } from '@/utils/errorHandling';
// Note: ensureArray and getSellerName are no longer needed since we're using the new by-seller endpoint
// which provides seller information directly

/**
 * Map backend condition strings to frontend ProductCondition type
 */
const mapCondition = (condition: string): ProductCondition => {
  const conditionMap: Record<string, ProductCondition> = {
    'new': 'new',
    'like_new': 'likeNew',
    'good': 'good',
    'fair': 'fair',
    'poor': 'poor'
  };
  return conditionMap[condition] || 'good';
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
      }>(API_CONFIG.ENDPOINTS.PRODUCTS.CATEGORIES, { params });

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

  getCategoryDetails: async (slug: string): Promise<Category & {
    subcategories: Category[];
    featured_products: Product[];
  }> => {
    try {
      const cacheKey = generateCacheKey(`category:${slug}`);
      const cachedData = categoryCache.get<Category & { subcategories: Category[]; featured_products: Product[] }>(cacheKey);
      if (cachedData) return cachedData;

      const response = await apiClient.get<any>(API_CONFIG.ENDPOINTS.PRODUCTS.CATEGORY_DETAILS(slug));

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

  // Enhanced Wishlist API
  getWishlist: async (): Promise<{
    id: number;
    items: WishlistItem[];
    total_items: number;
    created_at: string;
    updated_at: string;
  }> => {
    try {
      const cacheKey = 'wishlist';
      const cachedData = wishlistCache.get<{
        id: number;
        items: WishlistItem[];
        total_items: number;
        created_at: string;
        updated_at: string;
      }>(cacheKey);
      if (cachedData) return cachedData;

      const response = await apiClient.get<{
        sellers: Array<{
          seller: {
            id: number;
            username: string;
            first_name: string;
            last_name: string;
            email: string;
            date_joined: string;
          };
          products: Array<{
            id: number;
            title: string;
            slug: string;
            price: number;
            condition: string;
            image_url: string;
            category_name: string;
            created_at: string;
            available_stock: number;
          }>;
        }>;
        total_sellers: number;
        total_products: number;
      }>(API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST_BY_SELLER);

      // Transform backend response to frontend format
      const backendData = response.data;

      // Process all products from all sellers
      const allItems: WishlistItem[] = [];

      for (const sellerGroup of backendData.sellers) {
        const seller = sellerGroup.seller;
        const products = sellerGroup.products;

        for (const product of products) {
          const wishlistItem: WishlistItem = {
            id: product.id,
            product: {
              id: product.id,
              slug: product.slug || '',
              title: product.title,
              description: '', // Will be fetched if needed
              price: product.price,
              categoryId: 0, // Not provided in new API
              categoryName: product.category_name || '',
              imageUrl: product.image_url || '/placeholder.jpg',
              isActive: true,
              student: {
                id: seller.id,
                username: seller.username,
                rating: 0, // Not provided in new API
                products_count: 0, // Not provided in new API
                joined_date: seller.date_joined
              },
              isWishlisted: true, // It's in the wishlist, so it's wishlisted
              availableStock: product.available_stock || 0,
              condition: mapCondition(product.condition || 'good'),
              createdAt: product.created_at,
              averageRating: 0, // Not provided in new API
              updatedAt: product.created_at,
              variants: {
                id: 0,
                name: '',
                sku: '',
                priceAdjustment: 0,
                availableStock: product.available_stock || 0,
                finalPrice: product.price,
                isActive: true
              },
              statistics: {
                totalSales: 0,
                totalRevenue: 0,
                lastSaleDate: '',
                averageRating: 0,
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
                average: 0,
                count: 0
              }
            },
            added_at: product.created_at
          };

          allItems.push(wishlistItem);
        }
      }

      const wishlistData = {
        id: 1, // Generate a default ID since new API doesn't provide it
        items: allItems,
        total_items: backendData.total_products,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      wishlistCache.set(cacheKey, wishlistData);
      return wishlistData;
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
      // Return empty wishlist if none exists
      return {
        id: 0,
        items: [],
        total_items: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }
  },

  addToWishlist: async (productId: number): Promise<WishlistItem> => {
    try {
      const response = await apiClient.post<WishlistItem>(`${API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST}add/`, {
        product_id: productId
      });
      wishlistCache.delete('wishlist'); // Invalidate wishlist cache
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  removeFromWishlist: async (itemId: number): Promise<void> => {
    try {
      await apiClient.delete<void>(`${API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST}items/${itemId}/`);
      wishlistCache.delete('wishlist'); // Invalidate wishlist cache
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Check if product is in wishlist (requires product slug)
  isInWishlist: async (productSlug: string): Promise<boolean> => {
    try {
      const response = await apiClient.get(`${API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST}${productSlug}/check/`);
      return response.data.in_wishlist;
    } catch (error) {
      console.error('Failed to check wishlist status:', error);
      return false;
    }
  },

  // Check if product is in wishlist by ID (helper function)
  isInWishlistById: async (productId: number): Promise<boolean> => {
    try {
      // Get the product details to find the slug
      const productsResponse = await apiClient.get(`/products/products/?id=${productId}`);
      const products = productsResponse.data.results || [];
      const product = products.find((p: any) => p.id === productId);

      if (product && product.slug) {
        return await marketplaceApi.isInWishlist(product.slug);
      }
      return false;
    } catch (error) {
      console.error('Failed to check wishlist status by ID:', error);
      return false;
    }
  },

  // Clear entire wishlist
  clearWishlist: async (): Promise<void> => {
    try {
      await apiClient.delete(`${API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST}clear/`);
      wishlistCache.delete('wishlist'); // Invalidate wishlist cache
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Get wishlist item count
  getWishlistCount: async (): Promise<number> => {
    try {
      const wishlist = await marketplaceApi.getWishlist();
      return wishlist.total_items;
    } catch (error) {
      console.error('Failed to get wishlist count:', error);
      return 0;
    }
  },

  // Toggle wishlist status (add if not in wishlist, remove if in wishlist)
  toggleWishlist: async (productId: number): Promise<{ added: boolean; item?: WishlistItem }> => {
    try {
      const isInWishlist = await marketplaceApi.isInWishlistById(productId);

      if (isInWishlist) {
        // Find the item and remove it
        const wishlist = await marketplaceApi.getWishlist();
        const item = wishlist.items.find(item => item.product.id === productId);
        if (item) {
          await marketplaceApi.removeFromWishlist(item.id);
        }
        return { added: false };
      } else {
        // Add to wishlist
        const item = await marketplaceApi.addToWishlist(productId);
        return { added: true, item };
      }
    } catch (error) {
      console.error('Failed to toggle wishlist:', error);
      throw error;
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
        count: number;
        results: Array<{
          id: number;
          items: Array<{
            id: number;
            product: any;
            quantity: number;
            total_price: string;
            added_at: string;
          }>;
          total_items: number;
          total_price: string;
        }>;
      }>(API_CONFIG.ENDPOINTS.MARKETPLACE.CART);

      // Transform the backend response to match frontend expectations
      const backendData = response.data;
      let cartData = {
        items: [] as CartItem[],
        total_items: 0,
        total_amount: 0
      };

      if (backendData.results && backendData.results.length > 0) {
        const cart = backendData.results[0]; // Get the first (and should be only) cart
        if (cart && cart.items) {
          cartData = {
            items: cart.items.map((item: any): CartItem => ({
              id: item.id,
              product: transformProduct(item.product),
              quantity: item.quantity,
              price: parseFloat(item.total_price) / item.quantity, // Calculate unit price
              added_at: item.added_at
            })),
            total_items: cart.total_items || 0,
            total_amount: parseFloat(cart.total_price || '0')
          };
        }
      }

      cartCache.set(cacheKey, cartData);
      return cartData;
    } catch (error) {
      console.error('Failed to fetch cart:', error);
      // Return empty cart if none exists or on error
      return {
        items: [],
        total_items: 0,
        total_amount: 0
      };
    }
  },

  addToCart: async (productId: string | number, quantity: number = 1): Promise<CartItem> => {
    try {
      // Convert productId to number if it's a string
      const numericProductId = typeof productId === 'string' ? parseInt(productId, 10) : productId;

      if (isNaN(numericProductId)) {
        throw new Error('Invalid product ID provided');
      }

      // First get cart (will handle creation if needed)
      const cartResponse = await apiClient.get(API_CONFIG.ENDPOINTS.MARKETPLACE.CART);
      console.log('🛒 Cart GET response:', cartResponse.data);

      // Extract cart data - handle both paginated and direct responses
      let cartData;
      console.log('🔍 Analyzing cart response structure:', {
        hasResults: !!cartResponse.data.results,
        isResultsArray: Array.isArray(cartResponse.data.results),
        resultsLength: cartResponse.data.results?.length,
        hasDirectId: !!cartResponse.data.id,
        fullResponse: cartResponse.data
      });

      if (cartResponse.data.results && Array.isArray(cartResponse.data.results) && cartResponse.data.results.length > 0) {
        // Paginated response with existing cart
        cartData = cartResponse.data.results[0];
        console.log('📦 Using existing cart data:', cartData);
      } else if (cartResponse.data.id) {
        // Direct cart object
        cartData = cartResponse.data;
        console.log('📦 Using direct cart data:', cartData);
      } else if (cartResponse.data.results && Array.isArray(cartResponse.data.results) && cartResponse.data.results.length === 0) {
        // Empty results array - no cart exists for this user, create one
        console.log('🛒 No cart exists for user, creating new cart...');
        try {
          const createResponse = await apiClient.post(API_CONFIG.ENDPOINTS.MARKETPLACE.CART, {});
          console.log('🛒 Cart CREATE response:', createResponse.data);
          cartData = createResponse.data;
        } catch (createError) {
          console.error('❌ Failed to create cart:', createError);
          throw new Error('Failed to create cart');
        }
      } else {
        console.error('❌ Unable to extract cart data from response:', cartResponse.data);
        throw new Error('Unable to get cart information');
      }

      if (!cartData) {
        console.error('❌ Cart data is null/undefined:', cartData);
        throw new Error('Cart data not found');
      }

      if (!cartData.id) {
        console.error('❌ Cart ID missing from cart data:', {
          cartData,
          hasId: !!cartData?.id,
          idValue: cartData?.id,
          cartDataKeys: Object.keys(cartData || {})
        });
        throw new Error('Cart ID not found');
      }

      console.log('✅ Cart ID found:', cartData.id);

      // Now add the item to the cart using the correct endpoint
      const response = await apiClient.post<CartItem>(`${API_CONFIG.ENDPOINTS.MARKETPLACE.CART}${cartData.id}/add_item/`, {
        product_id: numericProductId,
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
