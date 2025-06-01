"use client";

import React, { useState, useMemo } from 'react';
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
import { ProductSearchFilters, Category, ProductCondition } from '@/types/product';
import { useHydration } from '@/hooks/useHydration';

interface ProductFilterProps {
    categories: Category[];
    filters: ProductSearchFilters;
    onChange: (filters: Partial<ProductSearchFilters>) => void;
}

const conditions: { value: ProductCondition; label: string }[] = [
    { value: 'new', label: 'New' },
    { value: 'likeNew', label: 'Like New' },
    { value: 'good', label: 'Good' },
    { value: 'fair', label: 'Fair' },
    { value: 'poor', label: 'Poor' }
];

export default function ProductFilter({ categories, filters, onChange }: ProductFilterProps) {
    const [showFilterMenu, setShowFilterMenu] = useState(false);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const isHydrated = useHydration();

    // Ensure consistent default values for hydration
    const safeFilters = useMemo(() => ({
        min_price: filters.min_price ?? 0,
        max_price: filters.max_price ?? 1000,
        category: filters.category ?? '',
        condition: filters.condition ?? '',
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
        onChange({ condition: event.target.value === '' ? undefined : event.target.value as ProductCondition });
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
                    >
                        <MenuItem value="">All Conditions</MenuItem>
                        {conditions.map((condition) => (
                            <MenuItem key={condition.value} value={condition.value}>
                                {condition.label}
                            </MenuItem>
                        ))}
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
