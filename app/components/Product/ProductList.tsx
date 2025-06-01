'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Grid, Box, Typography, Pagination, CircularProgress } from '@mui/material';
import { Product, ProductSearchFilters, Category, ProductCondition, ProductSortOption } from '@/types/product';
import { marketplaceApi } from '@/services/api/marketplace';
import { productService } from '@/services/api/products';

import ResponsiveProductGrid from './ResponsiveProductGrid';
import ProductFilter from './ProductFilter';
import debounce from 'lodash/debounce';
import { useContainerWidth } from '@/hooks/use-container-width';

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

    const [totalPages, setTotalPages] = useState(0);
    const { containerRef } = useContainerWidth(280, 4);
    const [filters, setFilters] = useState<ProductSearchFilters>({
        query: searchParams.get('q') || '',
        category: searchParams.get('category') ? Number(searchParams.get('category')) : undefined,
        min_price: Number(searchParams.get('min_price')) || 0,
        max_price: Number(searchParams.get('max_price')) || 1000,
        condition: searchParams.get('condition') as ProductCondition || undefined,
        inStock: searchParams.get('in_stock') === 'true',
        sort_by: (searchParams.get('sort_by') as ProductSortOption) || 'relevance',
        page: Number(searchParams.get('page')) || 1,
        page_size: 12
    });

    // Load categories if not provided
    useEffect(() => {
        const loadCategories = async () => {
            if (categories.length === 0) {
                try {
                    const categoriesData = await productService.getCategories();
                    // Ensure categoriesData is an array before setting
                    if (Array.isArray(categoriesData)) {
                        setCategories(categoriesData);
                    } else {
                        console.warn('Categories API returned non-array data:', categoriesData);
                        setCategories([]);
                    }
                } catch (error) {
                    console.error('Failed to fetch categories:', error);
                    setCategories([]);
                }
            }
        };
        loadCategories();
    }, [categories.length]);

    // Debounced search handler
    const debouncedSearch = useMemo(
        () => debounce(async (searchFilters: ProductSearchFilters) => {
            setLoading(true);
            try {
                // Ensure query is not undefined and convert types as needed
                const sortByMapping: Record<string, string> = {
                    'priceAsc': 'price_asc',
                    'priceDesc': 'price_desc',
                    'newest': 'newest',
                    'relevance': 'relevance'
                };

                // Use search API only if there's an actual search query, otherwise use getProducts
                if (searchFilters.query && searchFilters.query.trim() !== '') {
                    // Use search API for actual searches
                    const safeFilters = {
                        query: searchFilters.query,
                        category: searchFilters.category?.toString(),
                        min_price: searchFilters.min_price,
                        max_price: searchFilters.max_price,
                        sort_by: (sortByMapping[searchFilters.sort_by || 'relevance'] || 'relevance') as 'newest' | 'relevance' | 'price_asc' | 'price_desc',
                        page: searchFilters.page
                    };
                    const searchResults = await marketplaceApi.search(safeFilters);
                    // Ensure results is an array before setting
                    if (Array.isArray(searchResults.results)) {
                        setProducts(searchResults.results);
                        setTotalPages(Math.ceil((searchResults.total || 0) / (searchFilters.page_size || 12)));
                    } else {
                        console.warn('Search API returned non-array results:', searchResults);
                        setProducts([]);
                        setTotalPages(0);
                    }
                } else {
                    // Use getProducts API for general product listing
                    const safeFilters = {
                        category: searchFilters.category?.toString(),
                        min_price: searchFilters.min_price,
                        max_price: searchFilters.max_price,
                        condition: searchFilters.condition,
                        in_stock: searchFilters.inStock,
                        sort_by: (sortByMapping[searchFilters.sort_by || 'relevance'] || 'relevance') as 'newest' | 'relevance' | 'price_asc' | 'price_desc',
                        page: searchFilters.page,
                        limit: searchFilters.page_size
                    };
                    const productsResults = await marketplaceApi.getProducts(safeFilters);

                    // Debug logging
                    console.log('Products API response:', {
                        hasResults: !!productsResults.results,
                        resultsType: typeof productsResults.results,
                        resultsIsArray: Array.isArray(productsResults.results),
                        resultsLength: productsResults.results?.length,
                        totalPages: productsResults.total_pages,
                        total: productsResults.total
                    });

                    // Ensure results is an array before setting
                    if (Array.isArray(productsResults.results)) {
                        console.log('Setting products:', productsResults.results.length, 'products');
                        console.log('First product sample:', productsResults.results[0]);
                        setProducts(productsResults.results);
                        setTotalPages(productsResults.total_pages || Math.ceil((productsResults.total || 0) / (searchFilters.page_size || 12)));
                    } else {
                        console.warn('Products API returned non-array results:', productsResults);
                        setProducts([]);
                        setTotalPages(0);
                    }
                }
            } catch (e: unknown) {
                // Log error for debugging but don't show to user
                console.error('Failed to fetch products:', e);
                setProducts([]);
                setTotalPages(0);
            } finally {
                setLoading(false);
            }
        }, 500),
        [setLoading, setProducts, setTotalPages]
    );

    // Update URL with current filters
    useEffect(() => {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== '') {
                params.set(key, value.toString());
            }
        });
        router.push(`?${params.toString()}`);
    }, [filters, router]);

    // Load products when filters change
    useEffect(() => {
        debouncedSearch(filters);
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
        <Box>
            <Grid container spacing={3}>
                <Grid item xs={12} lg={3}>
                    <ProductFilter
                        categories={categories}
                        filters={filters}
                        onChange={handleFilterChange}
                    />
                </Grid>
                <Grid item xs={12} lg={9} sx={{mt: {xs: 2, lg: 4}}}>
                    <div ref={containerRef}>
                        {loading ? (
                            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                                <CircularProgress />
                            </Box>
                        ) : products.length === 0 ? (
                            <div>
                                <Typography>No products found matching your criteria.</Typography>
                                <Typography variant="body2" sx={{ mt: 2 }}>
                                    Debug: Products array length: {products.length}
                                </Typography>
                            </div>
                        ) : (
                            <>
                                <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
                                    Debug: Found {products.length} products
                                </Typography>
                                <ResponsiveProductGrid products={products} />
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
                </Grid>
            </Grid>
        </Box>
    );
}
