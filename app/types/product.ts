import { CartItem } from "./marketplace";
import type { User } from "./api";

/**
 * Valid product condition values
 */
export type ProductCondition = 'new' | 'likeNew' | 'good' | 'fair' | 'poor';

/**
 * Product condition option from API
 */
export interface ProductConditionOption {
    value: string;
    label?: string;
    display_name?: string;
    description?: string;
}

/**
 * API response for product conditions
 */
export interface ProductConditionsResponse {
    conditions: ProductConditionOption[];
}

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
 * Base product information returned in lists
 */
export interface ProductBase {
    id: number;
    slug: string;
    price: number;
    categoryId: number;
    categoryName: string;
    imageUrl: string;
    image?: string; // Backend sometimes returns 'image' instead of 'imageUrl'
    isActive: boolean;
    /** Backend product status when the serializer exposes it (active/sold/draft/inactive). */
    status?: string;
    student: ProductSeller;
    /** CustomUser id of the seller, used for chat/contact actions. */
    sellerUserId?: string | number;
    isWishlisted: boolean;
    availableStock: number;
    condition: ProductCondition;
    createdAt: string;
}

/**
 * Complete product information with normalized types
 */
export interface Product extends ProductBase {
    title: string | undefined;
    description: string;
    averageRating?: number;
    // The list endpoints omit these fields; only the detail endpoint returns
    // them. Consumers must handle their absence instead of relying on
    // placeholder values.
    updatedAt?: string;
    variants?: ProductVariant;
    statistics?: ProductStatistics;
    reviews?: ProductReviews;
}

export interface Textbook extends Product{
    author: string;
    isbn: string;
    exchangeOption: 'Sell' | 'Exchange' | 'Both';
    course: string;
    subject: string;
    edition: string;
    image: string;
    owner: ProductSeller;
    postedDate: Date;
}

/**
 * Product review as returned by products.serializers.ReviewSerializer.
 */
export interface ProductReview {
    id: number;
    rating: number;
    comment: string;
    reviewer_name: string;
    timestamp: string;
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
    statistics: ProductStatistics;
    variants: ProductVariant[];
    updatedAt: string;
}

/**
 * Product search/filter parameters
 */
export interface ProductSearchFilters {
    query?: string;
    category?: number;
    min_price?: number;
    max_price?: number;
    condition?: ProductCondition;
    sort_by?: ProductSortOption;
    inStock?: boolean;
    page?: number;
    page_size?: number;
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
    relatedProducts: Product[];
    sellerInfo: ProductSeller;
}

/**
 * Student/seller information for products
 */
export interface ProductSeller {
    id: number;
    username: string;
    rating: number;
    products_count: number;
    joined_date: string;
    totalSales?: number;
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

export interface ProductValidationResult {
    isValid: boolean;
    errors?: {
        [key: string]: string[];
    };
}

export interface ProductDraft {
    id?: number;
    title: string;
    description: string;
    price: number;
    category: number;
    condition: string;
    images: string[];
    in_stock: boolean;
    draft: boolean;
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
    in_stock: boolean;
}

export interface UpdateProductData extends Partial<CreateProductData> {
    id: number;
}

export interface AppContextType {
    cart: CartItem[];
    wishlist: Product[];
    addToWishlist: (product: Product) => Promise<void>;
    removeFromWishlist: (productId: number) => Promise<void>;
    addToCart: (product: Product) => Promise<void>;
    removeFromCart: (productId: string) => Promise<void>;
    refreshCart: () => Promise<void>;
    getCartQuantity: (productId: number) => number;
    checkout: () => Promise<void>;
    isAuthenticated: boolean;
    user: User | null;
}