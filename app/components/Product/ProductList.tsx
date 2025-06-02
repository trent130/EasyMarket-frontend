'use client';

import React, { useState, useEffect, useMemo } from 'react';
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
    console.log('ProductList component rendering with:', {
        initialProducts: initialProducts.length,
        initialCategories: initialCategories.length
    });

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
        console.log('Categories useEffect triggered, categories.length:', categories.length);

        if (categories.length === 0) {
            console.log('Fetching categories...');
            productService.getCategories()
                .then(categoriesData => {
                    console.log('Categories API response:', categoriesData);
                    // Ensure categoriesData is an array before setting
                    if (Array.isArray(categoriesData)) {
                        setCategories(categoriesData);
                        console.log('Categories set:', categoriesData.length, 'items');
                    } else {
                        console.warn('Categories API returned non-array data:', categoriesData);
                        setCategories([]);
                    }
                })
                .catch(error => {
                    console.error('Failed to fetch categories:', error);
                    setCategories([]);
                });
        } else {
            console.log('Categories already loaded, skipping fetch');
        }
    }, []); // Run only once on mount

    // Client-side filtering function
    const applyClientSideFilters = (products: Product[], filters: ProductSearchFilters): Product[] => {
        return products.filter(product => {
            // Category filter
            if (filters.category && product.categoryId !== filters.category) {
                return false;
            }

            // Price range filter
            if (filters.min_price && product.price < filters.min_price) {
                return false;
            }
            if (filters.max_price && product.price > filters.max_price) {
                return false;
            }

            // Condition filter
            if (filters.condition && product.condition !== filters.condition) {
                return false;
            }

            // In stock filter
            if (filters.inStock && (!product.availableStock || product.availableStock <= 0)) {
                return false;
            }

            // Search query filter
            if (filters.query && filters.query.trim() !== '') {
                const query = filters.query.toLowerCase();
                const title = product.title?.toLowerCase() || '';
                const description = product.description?.toLowerCase() || '';
                const categoryName = product.categoryName?.toLowerCase() || '';

                if (!title.includes(query) && !description.includes(query) && !categoryName.includes(query)) {
                    return false;
                }
            }

            return true;
        });
    };

    // Sort products based on sort_by option
    const applySorting = (products: Product[], sortBy: ProductSortOption): Product[] => {
        const sorted = [...products];

        switch (sortBy) {
            case 'priceAsc':
                return sorted.sort((a, b) => a.price - b.price);
            case 'priceDesc':
                return sorted.sort((a, b) => b.price - a.price);
            case 'newest':
                return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            case 'rating':
                return sorted.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
            case 'popularity':
                // Sort by views or sales if available, fallback to rating
                return sorted.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
            default:
                return sorted;
        }
    };

    // Debounced search handler with client-side filtering
    const debouncedSearch = useMemo(
        () => debounce(async (searchFilters: ProductSearchFilters) => {
            setLoading(true);
            try {
                // Always fetch all products first (since backend filtering doesn't work)
                console.log('Fetching all products for client-side filtering...');
                const productsResults = await marketplaceApi.getProducts({});

                if (Array.isArray(productsResults.results)) {
                    console.log('Fetched', productsResults.results.length, 'products from API');

                    // Apply client-side filtering
                    let filteredProducts = applyClientSideFilters(productsResults.results, searchFilters);
                    console.log('After filtering:', filteredProducts.length, 'products');

                    // Apply sorting
                    filteredProducts = applySorting(filteredProducts, searchFilters.sort_by || 'relevance');

                    // Apply pagination
                    const pageSize = searchFilters.page_size || 12;
                    const currentPage = searchFilters.page || 1;
                    const startIndex = (currentPage - 1) * pageSize;
                    const endIndex = startIndex + pageSize;
                    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

                    console.log('After pagination:', paginatedProducts.length, 'products for page', currentPage);

                    setProducts(paginatedProducts);
                    setTotalPages(Math.ceil(filteredProducts.length / pageSize));
                } else {
                    console.warn('Products API returned non-array results:', productsResults);
                    setProducts([]);
                    setTotalPages(0);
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
