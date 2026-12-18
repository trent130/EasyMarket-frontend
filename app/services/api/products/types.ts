import type { Product } from '@/types/product';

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
