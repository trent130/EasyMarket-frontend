"use client";

import React, { useState, useMemo, useEffect } from 'react';
import {
    Box,
    Typography,
    Slider,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormControlLabel,
    Switch,
    Button,
    IconButton,
    Drawer,
    useMediaQuery,
    useTheme,
    CircularProgress,
    SelectChangeEvent
} from '@mui/material';
import { X } from 'lucide-react';
import { FiFilter as FilterList } from 'react-icons/fi';
import { ProductSearchFilters, Category, ProductCondition, ProductConditionOption } from '@/types/product';
import { productsApiService } from '@/services/api/products';
import { useHydration } from '@/hooks/useHydration';
import { ensureArray } from '@/utils/arrayUtils';

interface ProductFilterProps {
    categories: Category[];
    filters: ProductSearchFilters;
    onChange: (filters: Partial<ProductSearchFilters>) => void;
}

// The products search endpoint does not expose a price range, so the slider
// uses a generous default. An unset max_price is sent as "no cap", which means
// the default never hides expensive listings.
const DEFAULT_MAX_PRICE = 100_000;

export default function ProductFilter({ categories, filters, onChange }: ProductFilterProps) {
    const [showFilterMenu, setShowFilterMenu] = useState(false);
    const [conditions, setConditions] = useState<ProductConditionOption[]>([]);
    const [loadingConditions, setLoadingConditions] = useState(true);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const isHydrated = useHydration();

    // Fetch conditions on component mount - run regardless of hydration status
    useEffect(() => {
        const fetchConditions = async () => {
            try {
                const response = await productsApiService.getProductConditions();
                setConditions(ensureArray(response.conditions));
            } catch (error) {
                console.error('Failed to fetch product conditions:', error);
                setConditions([]);
            } finally {
                setLoadingConditions(false);
            }
        };
        fetchConditions();
    }, []);

    // Map API condition values to frontend types
    const mapCondition = (condition: string): ProductCondition => {
        switch (condition) {
            case 'like_new': return 'likeNew';
            case 'new': return 'new';
            case 'good': return 'good';
            case 'fair': return 'fair';
            case 'poor': return 'poor';
            default: return 'good';
        }
    };

    // Reverse map frontend condition types to API values for display
    const reverseMapCondition = (condition: ProductCondition): string => {
        switch (condition) {
            case 'likeNew': return 'like_new';
            case 'new': return 'new';
            case 'good': return 'good';
            case 'fair': return 'fair';
            case 'poor': return 'poor';
            default: return 'good';
        }
    };

    // Ensure consistent default values for hydration
    const safeFilters = useMemo(() => ({
        min_price: filters.min_price ?? 0,
        max_price: filters.max_price ?? DEFAULT_MAX_PRICE,
        category: filters.category ?? '',
        condition: filters.condition ? reverseMapCondition(filters.condition) : '',
        inStock: filters.inStock ?? false
    }), [filters]);

    const handlePriceChange = (_: Event, newValue: number | number[]) => {
        if (Array.isArray(newValue)) {
            onChange({
                min_price: newValue[0],
                max_price: newValue[1]
            });
        }
    };

    const handleCategoryChange = (event: SelectChangeEvent<string | number>) => {
        onChange({ category: event.target.value === '' ? undefined : Number(event.target.value) });
    };

    const handleConditionChange = (event: SelectChangeEvent<string>) => {
        const value = event.target.value;
        onChange({
            condition: value === '' ? undefined : mapCondition(value)
        });
    };

    const handleInStockChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        onChange({ inStock: event.target.checked });
    };

    const clearFilters = () => {
        onChange({
            category: undefined,
            min_price: 0,
            max_price: undefined,
            condition: undefined,
            inStock: false
        });
    };

    const FilterContent = () => {
        // Show loading state until hydration is complete
        if (!isHydrated) {
            return (
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
                    <CircularProgress size={24} aria-label="Loading filters" />
                </Box>
            );
        }

        return (
            <Box sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                    Filters
                </Typography>

                <Box sx={{ mb: 3 }}>
                    <Typography gutterBottom>Price Range</Typography>
                    <Slider
                        value={[safeFilters.min_price, safeFilters.max_price]}
                        onChange={handlePriceChange}
                        valueLabelDisplay="auto"
                        min={0}
                        max={DEFAULT_MAX_PRICE}
                        step={100}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography>Ksh {safeFilters.min_price}</Typography>
                        <Typography>Ksh {safeFilters.max_price}</Typography>
                    </Box>
                </Box>

                <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Category</InputLabel>
                    <Select
                        value={safeFilters.category}
                        label="Category"
                        onChange={handleCategoryChange}
                    >
                        <MenuItem value="">All Categories</MenuItem>
                        {Array.isArray(categories) ? categories.map((category: Category) => (
                            <MenuItem key={category.id} value={category.id}>
                                {category.name}
                            </MenuItem>
                        )) : null}
                    </Select>
                </FormControl>

                <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Condition</InputLabel>
                    <Select
                        value={safeFilters.condition}
                        label="Condition"
                        onChange={handleConditionChange}
                        disabled={loadingConditions}
                    >
                        <MenuItem value="">All Conditions</MenuItem>
                        {loadingConditions ? (
                            <MenuItem disabled>Loading conditions...</MenuItem>
                        ) : (
                            ensureArray(conditions).map((condition) => (
                                <MenuItem key={condition.value} value={condition.value}>
                                    {condition.display_name}
                                </MenuItem>
                            ))
                        )}
                    </Select>
                </FormControl>

                <FormControlLabel
                    control={
                        <Switch
                            checked={safeFilters.inStock}
                            onChange={handleInStockChange}
                        />
                    }
                    label="In Stock Only"
                    sx={{ mb: 2 }}
                />

                <Button
                    variant="outlined"
                    color="secondary"
                    onClick={clearFilters}
                    fullWidth
                >
                    Clear Filters
                </Button>
            </Box>
        );
    };

    // Wait for hydration before determining mobile layout
    if (!isHydrated) {
        return (
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
                <CircularProgress size={24} />
            </Box>
        );
    }

    if (isMobile) {
        return (
            <>
                <IconButton
                    onClick={() => setShowFilterMenu(true)}
                    aria-label="Open filters"
                    aria-expanded={showFilterMenu}
                    aria-controls="product-filter-drawer"
                    sx={{ mb: 2 }}
                >
                    <FilterList />
                </IconButton>
                <Drawer
                    anchor="right"
                    open={showFilterMenu}
                    onClose={() => setShowFilterMenu(false)}
                >
                    <Box id="product-filter-drawer" sx={{ width: 300 }}>
                        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="h6">Filters</Typography>
                            <IconButton onClick={() => setShowFilterMenu(false)} aria-label="Close filters">
                                <X />
                            </IconButton>
                        </Box>
                        <FilterContent />
                    </Box>
                </Drawer>
            </>
        );
    }

    return <FilterContent />;
}
