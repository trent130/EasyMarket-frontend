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

export default function ProductFilter({ categories, filters, onChange }: ProductFilterProps) {
    const [showFilterMenu, setShowFilterMenu] = useState(false);
    const [conditions, setConditions] = useState<ProductConditionOption[]>([]);
    const [loadingConditions, setLoadingConditions] = useState(true);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const isHydrated = useHydration();

    // Debug logging
    console.log('ProductFilter - categories:', categories);
    console.log('ProductFilter - conditions:', conditions);
    console.log('ProductFilter - loadingConditions:', loadingConditions);
    console.log('ProductFilter - isHydrated:', isHydrated);

    // Fetch conditions on component mount - run regardless of hydration status
    useEffect(() => {
        console.log('🚀 CONDITIONS USEEFFECT IS RUNNING!');
        const fetchConditions = async () => {
            console.log('🔍 Starting to fetch conditions...');
            try {
                console.log('📡 Calling productsApiService.getProductConditions()...');
                const response = await productsApiService.getProductConditions();
                console.log('✅ Conditions API response received:', response);
                console.log('📊 Conditions array:', response.conditions);
                console.log('🔢 Number of conditions:', response.conditions?.length);

                setConditions(ensureArray(response.conditions));
                console.log('✅ Conditions set successfully from API');
            } catch (error) {
                console.error('❌ Failed to fetch conditions from API:', error);
                console.log('🔄 Using fallback conditions...');
                // Use fallback conditions
                const fallback = await productsApiService.getProductConditions();
                console.log('📋 Fallback conditions:', fallback);
                setConditions(ensureArray(fallback.conditions || fallback));
                console.log('✅ Fallback conditions set');
            } finally {
                setLoadingConditions(false);
                console.log('🏁 Conditions loading completed');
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
        max_price: filters.max_price ?? 1000,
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
            max_price: 1000,
            condition: undefined,
            inStock: false
        });
    };

    const FilterContent = () => {
        // Show loading state until hydration is complete
        if (!isHydrated) {
            return (
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
                    <CircularProgress size={24} />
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
                        max={1000}
                        step={10}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography>${safeFilters.min_price}</Typography>
                        <Typography>${safeFilters.max_price}</Typography>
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
                    sx={{ mb: 2 }}
                >
                    <FilterList />
                </IconButton>
                <Drawer
                    anchor="right"
                    open={showFilterMenu}
                    onClose={() => setShowFilterMenu(false)}
                >
                    <Box sx={{ width: 300 }}>
                        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="h6">Filters</Typography>
                            <IconButton onClick={() => setShowFilterMenu(false)}>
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
