"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    Typography,
    Grid,
    Card,
    CardContent,
    CardMedia,
    Button,
    Box,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Slider,
    SelectChangeEvent
} from '@mui/material';
import {
    ShoppingCart,
    Favorite,
    Search,
    FilterList
} from '@mui/icons-material';
import Layout from '../components/Layout';
import Link from 'next/link';
import { useToast } from "@/hooks/use-toast"
import { marketplaceApi } from '@/services/api/marketplace';
import { productService } from '@/services/api/products';
import {
    Category,
    Product,
    ProductSearchFilters
} from '@/types/product';

function SearchPageContent() {
    const searchParams = useSearchParams();
    const query = searchParams.get('q');
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState<Category[]>([]);
    const [filters, setFilters] = useState<ProductSearchFilters>({
        query: query || '',
        category: undefined,
        min_price: 0,
        max_price: 1000,
        page: 1,
        page_size: 12,
        sort_by: 'popularity',
    });
    const [showFilters, setShowFilters] = useState(false);
    const { toast } = useToast()
    // const router = useRouter()

    // Fetch categories on component mount
    useEffect(() => {
        const fetchCategories = async () => {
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
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        const performSearch = async () => {
            if (!filters.query && !filters.category) {
                setProducts([]);
                setLoading(false);
                return;
            }

            setLoading(true);

            try {
                // Map sort options to API-compatible values
                const mapSortOption = (sortBy?: string) => {
                    switch (sortBy) {
                        case 'priceAsc': return 'price_asc';
                        case 'priceDesc': return 'price_desc';
                        case 'newest': return 'newest';
                        case 'rating':
                        case 'popularity':
                        default: return 'relevance';
                    }
                };

                const searchResults = await marketplaceApi.search({
                    query: filters.query || '',
                    category: filters.category ? String(filters.category) : undefined,
                    min_price: filters.min_price,
                    max_price: filters.max_price,
                    sort_by: mapSortOption(filters.sort_by),
                    page: filters.page
                });
                setProducts(searchResults.results);
            } catch (e: unknown) {
                // Log error for debugging but don't show to user
                console.error('Failed to fetch search results:', e);
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };

        performSearch();
    }, [filters]);

    const handleFilterChange = (field: keyof ProductSearchFilters, value: string | number | boolean | undefined) => {
        setFilters(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        // Search is already handled by the TextField's onChange event
        // This just prevents the form from submitting
    };

    const handleAddToCart = async (product: Product) => {
        try {
            await marketplaceApi.addToCart(product.slug);
            toast({
                description: 'Product added to cart successfully.'
            })
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : 'Failed to add to cart';
            toast({
                variant: "destructive",
                title: "Uh oh! Something went wrong.",
                description: errorMessage,
            })
        }
    };

    const handleAddToWishlist = async (product: Product) => {
        try {
            await marketplaceApi.addToWishlist(product.slug);
            toast({
                description: 'Product added to wishlist successfully.'
            })
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : 'Failed to add to wishlist';
            toast({
                variant: "destructive",
                title: "Uh oh! Something went wrong.",
                description: errorMessage,
            })
        }
    };

    return (
        <Layout>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" gutterBottom>
                    Search Results {query && `for "${query}"`}
                </Typography>

                <Box component="form" onSubmit={handleSearch} sx={{ mb: 2 }}>
                    <TextField
                        fullWidth
                        variant="outlined"
                        placeholder="Search products..."
                        value={filters.query}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('query', e.target.value)}
                        InputProps={{
                            startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
                        }}
                    />
                </Box>

                <Button
                    startIcon={<FilterList />}
                    onClick={() => setShowFilters(!showFilters)}
                    sx={{ mb: 2 }}
                >
                    {showFilters ? 'Hide Filters' : 'Show Filters'}
                </Button>

                {showFilters && (
                    <Box sx={{ mb: 3, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={4}>
                                <FormControl fullWidth>
                                    <InputLabel>Category</InputLabel>
                                    <Select
                                        value={filters.category || ''}
                                        label="Category"
                                        onChange={(e: SelectChangeEvent<number>) => handleFilterChange('category', e.target.value)}
                                    >
                                        <MenuItem value="">All Categories</MenuItem>
                                        {Array.isArray(categories) ? categories.map((category: Category) => (
                                            <MenuItem key={category.id} value={category.id}>
                                                {category.name}
                                            </MenuItem>
                                        )) : null}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <FormControl fullWidth>
                                    <InputLabel>Sort By</InputLabel>
                                    <Select
                                        value={filters.sort_by || 'popularity'}
                                        label="Sort By"
                                        onChange={(e: SelectChangeEvent<string>) => handleFilterChange('sort_by', e.target.value)}
                                    >
                                        <MenuItem value="priceAsc">Price: Low to High</MenuItem>
                                        <MenuItem value="priceDesc">Price: High to Low</MenuItem>
                                        <MenuItem value="newest">Newest First</MenuItem>
                                        <MenuItem value="rating">Highest Rated</MenuItem>
                                        <MenuItem value="popularity">Most Popular</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Typography gutterBottom>Price Range</Typography>
                                <Slider
                                    value={[filters.min_price || 0, filters.max_price || 1000]}
                                    onChange={(_: Event, newValue: number | number[]) => {
                                        if (Array.isArray(newValue)) {
                                            handleFilterChange('min_price', newValue[0]);
                                            handleFilterChange('max_price', newValue[1]);
                                        }
                                    }}
                                    valueLabelDisplay="auto"
                                    min={0}
                                    max={1000}
                                    step={10}
                                />
                            </Grid>
                        </Grid>
                    </Box>
                )}

                {loading && <Typography>Loading products...</Typography>}
                {products.length === 0 && !loading ? (
                    <Typography>No products found matching your search.</Typography>
                ) : (
                    <Grid container spacing={4}>
                        {products.map((product: Product) => (
                            <Grid item key={product.id} xs={12} sm={6} md={4}>
                                <Card>
                                    <CardMedia
                                        component="img"
                                        height="200"
                                        image={product.imageUrl}
                                        alt={product.title}
                                    />
                                    <CardContent>
                                        <Typography gutterBottom variant="h5" component="div">
                                            {product.title}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" paragraph>
                                            {product.description}
                                        </Typography>
                                        <Typography variant="h6" color="primary" gutterBottom>
                                            ${product.price.toFixed(2)}
                                        </Typography>
                                        <Box sx={{ mt: 2 }}>
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                startIcon={<ShoppingCart />}
                                                onClick={() => handleAddToCart(product)}
                                                sx={{ mr: 1 }}
                                            >
                                                Add to Cart
                                            </Button>
                                            <Button
                                                variant="outlined"
                                                color="secondary"
                                                startIcon={<Favorite />}
                                                onClick={() => handleAddToWishlist(product)}
                                            >
                                                Wishlist
                                            </Button>
                                        </Box>
                                        <Button component={Link} href={`/product/${product.slug}`} sx={{ mt: 1 }}>
                                            View Details
                                        </Button>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Box>
        </Layout>
    );
}

function SearchPageFallback() {
    return (
        <Layout>
            <Box sx={{ mb: 4 }}>
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-300 rounded w-1/3"></div>
                    <div className="h-12 bg-gray-300 rounded"></div>
                    <div className="h-8 bg-gray-300 rounded w-1/4"></div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="bg-gray-300 rounded-lg h-64"></div>
                        ))}
                    </div>
                </div>
            </Box>
        </Layout>
    );
}

export default function SearchPage() {
    return (
        <Suspense fallback={<SearchPageFallback />}>
            <SearchPageContent />
        </Suspense>
    );
}