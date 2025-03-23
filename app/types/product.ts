/**
 * Valid product condition values
 */
export type ProductCondition = 'new' | 'likeNew' | 'good' | 'fair' | 'poor';

/**
 * Sort options for product search
 */
export type ProductSortOption = 'priceAsc' | 'priceDesc' | 'newest' | 'rating' | 'popularity';

/**
 * Product bulk actions
 */
export type ProductBulkAction = 'delete' | 'activate' | 'deactivate';

/**
 * Product category
 */
export interface Category {
    id: number;
    name: string;
    slug: string;
    description: string;
    image: string;
    productCount: number;
    isActive: boolean;
}

/**
 * Student/seller information for products
 */
export interface ProductSeller {
    id: number;
    username: string;
    rating: number;
    productsCount: number;
    joinedDate: string;
    totalSales?: number;
}

/**
 * Base product information returned in lists
 */
export interface ProductBase {
    id: number;
    name: string;
    slug: string;
    price: number;
    categoryId: number;
    categoryName: string;
    imageUrl: string;
    isActive: boolean;
    studentName: string;
    averageRating: number;
    isWishlisted: boolean;
    availableStock: number;
    condition: ProductCondition;
    createdAt: string;
}

/**
 * Complete product information with normalized types
 */
export interface Product {
    id: number;
    name: string;
    slug: string;
    description: string;
    price: number;
    imageUrl: string;
    categoryId: number;
    categoryName: string;
    studentId: number;
    studentName: string;
    condition: ProductCondition;
    availableStock: number;
    averageRating?: number;
    createdAt: string;
    updatedAt: string;
}

/**
 * Product review
 */
export interface ProductReview {
    id: string;
    userId: string;
    userName: string;
    rating: number;
    comment: string;
    createdAt: string;
}

/**
 * Summary of product reviews
 */
export interface ProductReviews {
    average: number;
    count: number;
    recent: ProductReview[];
}

/**
 * Detailed product information including related data
 */
export interface ProductDetail extends Omit<ProductBase, 'categoryId' | 'categoryName'> {
    description: string;
    category: Category;
    seller: ProductSeller;
    reviews: ProductReviews;
    relatedProducts: ProductBase[];
    viewsCount: number;
    updatedAt: string;
}

/**
 * Product search/filter parameters
 */
export interface ProductSearchFilters {
    query?: string;
    category?: number;
    minPrice?: number;
    maxPrice?: number;
    condition?: ProductCondition;
    sortBy?: ProductSortOption;
    inStock?: boolean;
    page?: number;
    pageSize?: number;
}

/**
 * Paginated product search response
 */
export interface ProductSearchResponse {
    count: number;
    next: string | null;
    previous: string | null;
    results: ProductBase[];
}

/**
 * Data required to create a new product
 */
export interface CreateProductData {
    title: string;
    description: string;
    price: number;
    category: number;
    image?: File;
    condition: ProductCondition;
    stock: number;
}

/**
 * Data for updating an existing product
 */
export interface UpdateProductData extends Partial<CreateProductData> {
    isActive?: boolean;
}

/**
 * Data for bulk actions on multiple products
 */
export interface BulkActionData {
    productIds: number[];
    action: ProductBulkAction;
}

/**
 * Data for updating product stock
 */
export interface UpdateStockData {
    stock: number;
}

/**
 * Product variant information
 */
export interface ProductVariant {
    id: number;
    name: string;
    sku: string;
    priceAdjustment: number;
    availableStock: number;
    finalPrice: number;
    isActive: boolean;
}

/**
 * Detailed product information with related data
 */
export interface ProductDetails extends Product {
    reviews: ProductReview[];
    relatedProducts: Product[];
    sellerInfo: {
        id: string;
        name: string;
        rating: number;
        totalSales: number;
    };
}

/**
 * Product performance statistics
 */
export interface ProductStatistics {
    totalSales: number;
    totalRevenue: number;
    lastSaleDate: string;
    averageRating: number;
    reviewCount: number;
    viewsCount: number;
}

/**
 * Form data for creating or updating a product
 */
export type ProductFormData = Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'slug'> & {
    images: File[];
};