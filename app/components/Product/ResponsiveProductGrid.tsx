'use client';

import React, { useState, useEffect } from 'react';
import { Box } from '@mui/material';
import { Product } from '@/types/product';
import UnifiedProductCard from './UnifiedProductCard';

interface ResponsiveProductGridProps {
  products: Product[];
}

export default function ResponsiveProductGrid({ products }: ResponsiveProductGridProps) {
  const [containerWidth, setContainerWidth] = useState(0);
  const [gridRef, setGridRef] = useState<HTMLDivElement | null>(null);
  const [isFirefox, setIsFirefox] = useState(false);

  // Debug logging
  console.log('ResponsiveProductGrid received products:', products?.length || 0, products);

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      setIsFirefox(navigator.userAgent.includes('Firefox'));
    }
  }, []);

  useEffect(() => {
    if (!gridRef) return;

    const updateWidth = () => {
      const rect = gridRef.getBoundingClientRect();
      setContainerWidth(rect.width);
    };

    // Initial measurement
    updateWidth();

    // Use ResizeObserver for accurate container size tracking
    const resizeObserver = new ResizeObserver(updateWidth);
    resizeObserver.observe(gridRef);

    // Fallback for window resize
    window.addEventListener('resize', updateWidth);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, [gridRef]);

  // Calculate optimal columns based on container width with browser-specific adjustments
  const getOptimalColumns = () => {
    const minCardWidth = 280;
    const spacing = 24;
    const maxColumns = 4; // Maximum columns we want to show

    if (containerWidth === 0) return 2; // Default to 2 columns while measuring

    // Adjust container width based on browser quirks
    let adjustedWidth = containerWidth;
    if (isFirefox) {
      // Firefox tends to report slightly smaller widths
      adjustedWidth = containerWidth + 10;
    }

    // Calculate how many cards can actually fit
    const availableWidth = adjustedWidth - spacing; // Account for container spacing
    const cardWidthWithSpacing = minCardWidth + spacing;
    const calculatedColumns = Math.floor(availableWidth / cardWidthWithSpacing);

    // Apply smart column logic based on available width
    let columns;
    if (adjustedWidth >= 1400) {
      // Very large screens: 4 columns
      columns = Math.min(calculatedColumns, 4);
    } else if (adjustedWidth >= 1000) {
      // Large screens: 3 columns
      columns = Math.min(calculatedColumns, 3);
    } else if (adjustedWidth >= 700) {
      // Medium screens: 2-3 columns
      columns = Math.min(calculatedColumns, 3);
    } else if (adjustedWidth >= 400) {
      // Small screens: 1-2 columns
      columns = Math.min(calculatedColumns, 2);
    } else {
      // Mobile: 1 column
      columns = 1;
    }

    // Ensure we have at least 1 column and don't exceed max
    columns = Math.max(1, Math.min(columns, maxColumns));

    // Debug logging
    if (process.env.NODE_ENV === 'development') {
      console.log('Grid calculation:', {
        browser: isFirefox ? 'Firefox' : 'Other',
        containerWidth,
        adjustedWidth,
        availableWidth,
        cardWidthWithSpacing,
        calculatedColumns,
        finalColumns: columns
      });
    }

    return columns;
  };

  const columns = getOptimalColumns();

  return (
    <Box
      ref={setGridRef}
      sx={{
        width: '100%',
        position: 'relative',
        // Debug info - simplified to avoid template literal issues
        ...(process.env.NODE_ENV === 'development' && {
          '&::before': {
            content: `"Width: ${containerWidth}px | Columns: ${columns}"`,
            position: 'absolute',
            top: -30,
            left: 0,
            fontSize: '12px',
            color: 'text.secondary',
            zIndex: 1,
            display: 'block',
            backgroundColor: 'background.paper',
            padding: '2px 8px',
            borderRadius: '4px',
            border: '1px solid',
            borderColor: 'divider',
          }
        })
      }}
    >
      {/* Custom CSS Grid with forced consistency */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gap: 3,
          width: '100%',
          boxSizing: 'border-box',
          // Force consistent behavior across browsers
          gridAutoRows: 'min-content',
          alignItems: 'stretch',
          // Responsive fallbacks for very small screens
          '@media (max-width: 400px)': {
            gridTemplateColumns: '1fr !important',
          },
          '@media (max-width: 700px) and (min-width: 401px)': {
            gridTemplateColumns: columns > 2 ? 'repeat(2, 1fr) !important' : `repeat(${columns}, 1fr) !important`,
          },
          // Browser-specific fixes
          '@supports (-moz-appearance: none)': {
            // Firefox specific
            display: 'grid !important',
            gridTemplateColumns: `repeat(${columns}, 1fr) !important`,
          },
          '@supports (-webkit-appearance: none)': {
            // Chrome/Safari specific
            display: 'grid',
            gridTemplateColumns: `repeat(${columns}, 1fr)`,
          },
        }}
        style={{
          // Inline styles for maximum compatibility
          display: 'grid',
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gap: '24px',
          width: '100%',
        }}
      >
        {Array.isArray(products) ? products.map((product: Product) => (
          <Box
            key={product.id || product.slug}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
              width: '100%',
            }}
          >
            <UnifiedProductCard product={product} />
          </Box>
        )) : null}
      </Box>
    </Box>
  );
}
