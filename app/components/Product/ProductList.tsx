'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Box, Typography, Pagination, CircularProgress } from '@mui/material';
import { Product, ProductSearchFilters, Category, ProductCondition, ProductSortOption } from '@/types/product';
import { productsApiService } from '@/services/api/products';
import { Button } from '@/components/ui/button';

import ResponsiveProductGrid from './ResponsiveProductGrid';
import ProductFilter from './ProductFilter';
import debounce from 'lodash/debounce';

interface ProductListProps {
    initialProducts?: Product[];
    initialCategories?: Category[];
}

/**
 * A page that displays a list of products with filters and pagination.
 *
 * This page will load the categories on mount and the products with the current filters on mount and
 * whenever the filters change. The filters are stored in the URL as query parameters.
 *
 * The page also handles pagination by displaying a pagination component at the bottom of the page.
 *
 * @returns A React component that displays a list of products with filters and pagination.
 */
export default function ProductList({ initialProducts = [], initialCategories = [] }: ProductListProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [categories, setCategories] = useState<Category[]>(initialCategories);
    const [loading, setLoading] = useState(false);
    const [productsError, setProductsError] = useState<string | null>(null);
    const requestVersion = useRef(0);

    const [totalPages, setTotalPages] = useState(0);
    const conditionFromQuery = (condition: string | null): ProductCondition | undefined => {
        switch (condition) {
            case 'like_new': return 'likeNew';
            case 'new':
            case 'good':
            case 'fair':
            case 'poor': return condition;
            default: return undefined;
        }
    };
    // An absent max_price means "no cap": never invent a price ceiling that
    // would hide listings from the results.
    const priceFromQuery = (value: string | null): number | undefined => {
        if (value === null || value === '') return undefined;
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : undefined;
    };
    const [filters, setFilters] = useState<ProductSearchFilters>({
        // `q` is the canonical URL key (the /search page and links use it);
        // `query` is still read for older bookmarked URLs.
        query: searchParams.get('q') || searchParams.get('query') || '',
        category: searchParams.get('category') ? Number(searchParams.get('category')) : undefined,
        min_price: priceFromQuery(searchParams.get('min_price')) ?? 0,
        max_price: priceFromQuery(searchParams.get('max_price')),
        condition: conditionFromQuery(searchParams.get('condition')),
        inStock: searchParams.get('in_stock') === 'true',
        sort_by: (searchParams.get('sort_by') as ProductSortOption) || 'newest',
        page: Number(searchParams.get('page')) || 1,
        page_size: 10
    });

    // Load categories if not provided
    useEffect(() => {
        if (categories.length === 0) {
            productsApiService.getCategories()
                .then(categoriesData => {
                    // Ensure categoriesData is an array before setting
                    if (Array.isArray(categoriesData)) {
                        setCategories(categoriesData);
                    } else {
                        console.warn('Categories API returned non-array data:', categoriesData);
                        setCategories([]);
                    }
                })
                .catch(error => {
                    console.error('Failed to fetch categories:', error);
                    setCategories([]);
                });
        }
    }, [categories.length]); // Include categories.length dependency

    const conditionForApi = (condition?: ProductCondition) => {
        if (condition === 'likeNew') return 'like_new';
        return condition;
    };

    const sortForApi = (sort?: ProductSortOption) => {
        switch (sort) {
            case 'priceAsc': return 'price_asc';
            case 'priceDesc': return 'price_desc';
            default: return sort;
        }
    };

    // Debounce input changes, then use the backend's filtered and paginated query.
    const debouncedSearch = useMemo(
        () => debounce(async (searchFilters: ProductSearchFilters) => {
            const currentRequest = ++requestVersion.current;
            setLoading(true);
            setProductsError(null);
            try {
                const pageSize = searchFilters.page_size || 10;
                const response = await productsApiService.searchProducts({
                    query: searchFilters.query?.trim() || undefined,
                    category: searchFilters.category,
                    min_price: searchFilters.min_price && searchFilters.min_price > 0
                        ? searchFilters.min_price
                        : undefined,
                    max_price: searchFilters.max_price,
                    condition: conditionForApi(searchFilters.condition),
                    sort_by: sortForApi(searchFilters.sort_by),
                    in_stock: searchFilters.inStock || undefined,
                    page: searchFilters.page || 1,
                    page_size: pageSize,
                });

                if (currentRequest !== requestVersion.current) return;

                setProducts(response.results as Product[]);
                setTotalPages(Math.max(1, Math.ceil(response.count / pageSize)));
            } catch (error: unknown) {
                if (currentRequest !== requestVersion.current) return;
                console.error('Failed to fetch products:', error);
                setProductsError('We couldn\'t load these listings. Please try again.');
                setTotalPages(0);
            } finally {
                if (currentRequest === requestVersion.current) {
                    setLoading(false);
                }
            }
        }, 350),
        []
    );

    // Update URL with current filters, omitting defaults so the URL only shows
    // what the visitor actually chose.
    useEffect(() => {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value === undefined || value === '') return;
            if (key === 'min_price' && value === 0) return;
            if (key === 'page' && value === 1) return;
            if (key === 'page_size') return;
            if (key === 'sort_by' && value === 'newest') return;
            if (key === 'inStock' && value === false) return;

            const urlKey = key === 'inStock' ? 'in_stock' : key === 'query' ? 'q' : key;
            const urlValue = key === 'condition' ? conditionForApi(value as ProductCondition) : value;
            if (urlValue !== undefined && urlValue !== '') {
                params.set(urlKey, urlValue.toString());
            }
        });
        router.replace(`?${params.toString()}`, { scroll: false });
    }, [filters, router]);

    // Load products when filters change
    useEffect(() => {
        debouncedSearch(filters);
        return () => {
            requestVersion.current += 1;
            debouncedSearch.cancel();
        };
    }, [filters, debouncedSearch]);

    const handleFilterChange = (newFilters: Partial<ProductSearchFilters>) => {
        setFilters(prev => ({
            ...prev,
            ...newFilters,
            page: 1 // Reset to first page when filters change
        }));
    };

    const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
        setFilters(prev => ({
            ...prev,
            page: value
        }));
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 3 }}>
            <Box sx={{ width: { xs: '100%', lg: '25%' } }}>
                <ProductFilter
                    categories={categories}
                    filters={filters}
                    onChange={handleFilterChange}
                />
            </Box>
            <Box sx={{ width: { xs: '100%', lg: '75%' }, mt: { xs: 2, lg: 4 } }}>
                <div>
                    {loading && products.length > 0 && (
                        <Box role="status" aria-live="polite" display="flex" alignItems="center" gap={1} mb={2}>
                            <CircularProgress size={18} aria-label="Loading products" />
                            <Typography variant="body2" color="text.secondary">Updating listings…</Typography>
                        </Box>
                    )}
                    {productsError ? (
                        <Box role="alert" sx={{ py: 6, textAlign: 'center' }}>
                            <Typography color="error">{productsError}</Typography>
                            <Button className="mt-2" variant="outline" onClick={() => debouncedSearch(filters)}>
                                Try again
                            </Button>
                        </Box>
                    ) : products.length === 0 ? (
                        loading ? (
                            <Box
                                role="status"
                                aria-live="polite"
                                display="flex"
                                justifyContent="center"
                                alignItems="center"
                                minHeight="400px"
                            >
                                <CircularProgress aria-label="Loading products" />
                            </Box>
                        ) : (
                            <Typography role="status" sx={{ py: 6, textAlign: 'center' }}>
                                No products found matching your criteria.
                            </Typography>
                        )
                    ) : (
                        <>
                            <Box aria-busy={loading}>
                                <ResponsiveProductGrid products={products} />
                            </Box>
                            <Box display="flex" justifyContent="center" mt={4}>
                                <Pagination
                                    count={totalPages}
                                    page={filters.page || 1}
                                    onChange={handlePageChange}
                                    color="primary"
                                    size="large"
                                />
                            </Box>
                        </>
                    )}
                </div>
            </Box>
        </Box>
    );
}
