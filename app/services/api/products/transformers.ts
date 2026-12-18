import type {
    ApiCategory,
    ApiProduct,
    ApiProductStatistics,
    Category,
    Product,
    ProductCondition,
    ProductReviews,
    ProductSeller,
    ProductStatistics,
    ProductVariant
} from '@/types/product';

export const ensureArray = <T>(data: unknown): T[] => {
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

export const transformCategory = (raw: unknown): Category => {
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

export const transformProduct = (raw: unknown): Product => {
    // Raw product payload from the products serializers.
    const apiProduct = raw as ApiProduct;
    const mapCondition = (condition: string): ProductCondition => {
        switch (condition) {
            case 'like_new': return 'likeNew';
            case 'new': return 'new';
            case 'good': return 'good';
            case 'fair': return 'fair';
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
