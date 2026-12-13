// Simplified Marketplace API using unified service
import { marketplaceApi, productsApi, categoriesApi } from './unified';
import { ApiProduct, Product, ProductCondition } from '@/types/product';
import { WishlistItem } from '@/types/api';
import { ApiCart, ApiCartItem, ApiWishList, Review, CartItem } from '@/types/marketplace';
import { ApiCategory, Category } from '@/types/product';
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

/**
 * The product list serializer sends the category pk, while the detail
 * serializer embeds the full CategorySerializer object.
 */
const resolveCategoryId = (category: ApiProduct['category'] | undefined): number => {
    if (typeof category === 'number') return category;
    return category?.id ?? 0;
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
export const transformProduct = (raw: unknown): Product => {
    // Raw product payload from the products/marketplace serializers.
    const apiProduct = raw as ApiProduct;
    const seller = apiProduct.seller;
    const student = apiProduct.student;
    const apiVariant = Array.isArray(apiProduct.variants) ? apiProduct.variants[0] : apiProduct.variants;
    const apiStatistics = apiProduct.statistics;

    return {
        id: apiProduct.id,
        slug: apiProduct.slug,
        title: apiProduct.title,
        description: apiProduct.description || '',
        price: parseFloat(apiProduct.price) || 0,
        categoryId: resolveCategoryId(apiProduct.category),
        categoryName: apiProduct.category_name || '',
        imageUrl: apiProduct.image_url || apiProduct.image || '/placeholder.jpg',
    image: apiProduct.image || apiProduct.image_url,
        isActive: apiProduct.is_active ?? true,
        student: seller
            ? {
                id: seller.id,
                username: seller.username ?? '',
                rating: seller.average_rating ?? 0,
                products_count: seller.products_count ?? 0,
                joined_date: seller.date_joined ?? ''
              }
            : {
                id: typeof student === 'number' ? student : (student?.id ?? 0),
                username: apiProduct.student_name ?? '',
                rating: 0,
                products_count: 0,
                joined_date: ''
              },
        isWishlisted: apiProduct.is_wishlisted || false,
        sellerUserId: apiProduct.seller_user_id ?? undefined,
        availableStock: apiProduct.available_stock || 0,
        condition: mapCondition(apiProduct.condition || 'good'),
        createdAt: apiProduct.created_at ?? '',
        averageRating: apiProduct.average_rating || 0,
        updatedAt: apiProduct.updated_at ?? apiProduct.created_at,
        variants: apiVariant
            ? {
                id: apiVariant.id,
                name: apiVariant.name,
                sku: apiVariant.sku,
                priceAdjustment: Number(apiVariant.price_adjustment ?? 0),
                availableStock: apiVariant.available_stock ?? 0,
                finalPrice: Number(apiVariant.final_price ?? apiProduct.price ?? 0),
                isActive: apiVariant.is_active ?? true,
            }
            : undefined,
        statistics: apiStatistics
            ? {
                totalSales: apiStatistics.total_sales ?? 0,
                totalRevenue: apiStatistics.total_revenue ?? 0,
                lastSaleDate: apiStatistics.last_sale_date ?? '',
                averageRating: apiStatistics.average_rating ?? apiProduct.average_rating ?? 0,
                reviewCount: apiStatistics.review_count ?? 0,
                viewsCount: apiStatistics.views_count ?? 0,
            }
            : undefined,
        reviews: apiProduct.reviews ?? undefined,
  };
};

/**
 * Transform a WishListItemSerializer product (has "seller" object) into a WishlistItem.
 * The product's id is used as the wishlist item id for removal operations.
 */
const transformWishlistProduct = (apiProduct: ApiProduct): WishlistItem => {
  return {
    id: apiProduct.id,
    product: transformProduct(apiProduct),
    added_at: apiProduct.created_at
  };
};

/**
 * Transform cart item API response
 */
const transformCartItem = (apiItem: ApiCartItem): CartItem => {
    return {
        id: apiItem.id,
        product: transformProduct(apiItem.product),
        quantity: apiItem.quantity || 1,
        price: parseFloat(apiItem.product?.price) || 0,
        added_at: apiItem.added_at
    };
};

// Simplified API exports using unified service
export const marketplaceApiService = {
  // Wishlist operations
  async getWishlist(): Promise<WishlistItem[]> {
    try {
      const cacheKey = generateCacheKey('wishlist');
      const cached = wishlistCache.get<WishlistItem[]>(cacheKey);
      if (cached && Array.isArray(cached)) return cached;

      // Backend returns a single WishList object: { id, user, products: [...], total_items }
      const raw: ApiWishList = await marketplaceApi.getWishlist();
      const products: ApiProduct[] = raw?.products ?? [];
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
      const cached = cartCache.get<CartItem[]>(cacheKey);
      if (cached && Array.isArray(cached)) return cached;

      // Backend returns a single Cart object: { id, user, items: [...CartItem], total_items, total_price }
      const raw: ApiCart = await marketplaceApi.getCart();
      const items: ApiCartItem[] = raw?.items ?? [];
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
  async search(params: Record<string, unknown>): Promise<Product[]> {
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
      const cached = categoryCache.get<Category[]>(cacheKey);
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
  async getProducts(params?: Record<string, unknown>): Promise<Product[]> {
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

  async searchProducts(params: Record<string, unknown>): Promise<Product[]> {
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
