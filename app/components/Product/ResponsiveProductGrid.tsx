'use client';

import React from 'react';
import { Box } from '@mui/material';
import { Product } from '@/types/product';
import UnifiedProductCard from './UnifiedProductCard';

interface ResponsiveProductGridProps {
  products: Product[];
}

/**
 * Keep layout decisions in CSS so the grid can respond to orientation,
 * zoom, and container changes without measuring the DOM on every resize.
 */
export default function ResponsiveProductGrid({ products }: ResponsiveProductGridProps) {
  return (
    <Box
      className="product-grid-container"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))',
        gap: { xs: 2, sm: 3 },
        alignItems: 'stretch',
        width: '100%',
      }}
    >
      {products.map((product) => (
        <Box key={product.id || product.slug} sx={{ minWidth: 0, display: 'flex' }}>
          <UnifiedProductCard product={product} />
        </Box>
      ))}
    </Box>
  );
}
