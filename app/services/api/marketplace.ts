// Simplified Marketplace API using unified service
import { marketplaceApi, productsApi, categoriesApi } from './unified';
import { Product, ProductCondition } from '@/types/product';
import { WishlistItem } from '@/types/api';
import { Review, CartItem } from '@/types/marketplace';
import { Category } from '@/types/product';
import { categoryCache, cartCache, wishlistCache, generateCacheKey } from './cache';
import { handleApiError } from '@/utils/errorHandling';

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

const extractList = <T>(data: unknown): T[] => {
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

/**
 * Transform API response to match frontend interface
 */
const transformProduct = (apiProduct: any): Product => {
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
        student: apiProduct.seller
            ? {
                id: apiProduct.seller.id ?? 0,
                username: apiProduct.seller.username || 'Unknown',
                rating: apiProduct.seller.average_rating || 0,
                products_count: apiProduct.seller.products_count || 0,
                joined_date: apiProduct.seller.date_joined || ''
              }
            : {
                id: typeof apiProduct.student === 'number' ? apiProduct.student : (apiProduct.student?.id ?? 0),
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

/**
 * Transform a WishListItemSerializer product (has "seller" object) into a WishlistItem.
 * The product's id is used as the wishlist item id for removal operations.
 */
const transformWishlistProduct = (apiProduct: any): WishlistItem => {
  return {
    id: apiProduct.id,
    product: transformProduct(apiProduct),
    added_at: apiProduct.created_at || new Date().toISOString()
  };
};

/**
 * Transform cart item API response
 */
const transformCartItem = (apiItem: any): CartItem => {
    return {
        id: apiItem.id,
        product: transformProduct(apiItem.product),
        quantity: apiItem.quantity || 1,
        price: parseFloat(apiItem.product?.price) || 0,
        added_at: apiItem.added_at || new Date().toISOString()
    };
};

// Simplified API exports using unified service
export const marketplaceApiService = {
  // Wishlist operations
  async getWishlist(): Promise<WishlistItem[]> {
    try {
      const cacheKey = generateCacheKey('wishlist');
      const cached = wishlistCache.get(cacheKey);
      if (cached && Array.isArray(cached)) return cached;

      // Backend returns a single WishList object: { id, user, products: [...], total_items }
      const raw = await marketplaceApi.getWishlist();
      const products: any[] = raw?.products ?? [];
      const transformedItems = products.map(transformWishlistProduct);

      wishlistCache.set(cacheKey, transformedItems);
      return transformedItems;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async addToWishlist(productId: number): Promise<void> {
    try {
      await marketplaceApi.addToWishlist(productId);
      wishlistCache.clear();
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async removeFromWishlist(productId: number): Promise<void> {
    try {
      await marketplaceApi.removeFromWishlist(productId);
      wishlistCache.clear();
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Cart operations
  async getCart(): Promise<CartItem[]> {
    try {
      const cacheKey = generateCacheKey('cart');
      const cached = cartCache.get(cacheKey);
      if (cached && Array.isArray(cached)) return cached;

      // Backend returns a single Cart object: { id, user, items: [...CartItem], total_items, total_price }
      const raw = await marketplaceApi.getCart();
      const items: any[] = raw?.items ?? [];
      const transformedItems = items.map(transformCartItem);

      cartCache.set(cacheKey, transformedItems);
      return transformedItems;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async addToCart(data: { product: number; quantity?: number }): Promise<void> {
    try {
      // Backend expects product_id, not product
      await marketplaceApi.addToCart({ product_id: data.product, quantity: data.quantity ?? 1 });
      cartCache.clear();
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async updateCartItem(id: number, data: { quantity: number }): Promise<void> {
    try {
      await marketplaceApi.updateCartItem(id, data);
      cartCache.clear();
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async removeFromCart(id: number): Promise<void> {
    try {
      await marketplaceApi.removeFromCart(id);
      cartCache.clear();
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Search and recommendations
  async search(params: Record<string, any>): Promise<Product[]> {
    try {
      const response = await marketplaceApi.search(params);
      const products = extractList(response);
      return products.map(transformProduct);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getRecommendations(): Promise<Product[]> {
    try {
      const response = await marketplaceApi.getRecommendations();
      const products = extractList(response);
      return products.map(transformProduct);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Categories
  async getCategories(): Promise<Category[]> {
    try {
      const cacheKey = generateCacheKey('categories');
      const cached = categoryCache.get(cacheKey);
      if (cached && Array.isArray(cached)) return cached;

      const response = await categoriesApi.list();
      const categories = extractList(response);
      const transformedCategories = categories.map(transformCategory);
      
      categoryCache.set(cacheKey, transformedCategories);
      return transformedCategories;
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

  // Products
  async getProducts(params?: Record<string, any>): Promise<Product[]> {
    try {
      const response = await productsApi.list(params);
      const products = extractList(response);
      return products.map(transformProduct);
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

  async searchProducts(params: Record<string, any>): Promise<Product[]> {
    try {
      const response = await productsApi.search(params);
      const products = extractList(response);
      return products.map(transformProduct);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getProductConditions(): Promise<ProductCondition[]> {
    try {
      const response = await productsApi.getConditions();
      return response.conditions;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getProductReviews(productId: number): Promise<Review[]> {
    try {
      const response = await productsApi.getReviews(productId);
      return extractList(response);
    } catch (error) {
        throw handleApiError(error);
    }
  }
};

// Export individual functions for backward compatibility
export const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  search,
  getRecommendations,
  getCategories,
  getCategoryBySlug,
  getProducts,
  getProductBySlug,
  searchProducts,
  getProductConditions,
  getProductReviews
} = marketplaceApiService;

// Export the service as default
export default marketplaceApiService;
