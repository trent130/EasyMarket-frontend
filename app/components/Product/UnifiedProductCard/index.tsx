"use client";

import { useProductCard } from './useProductCard';
import { FullProductCard } from './FullProductCard';
import { SimpleProductCard } from './SimpleProductCard';
import type { ProductCardProps } from './types';

export default function UnifiedProductCard({ product, variant = 'full' }: ProductCardProps) {
  // All hooks must be called unconditionally at the top level
  const model = useProductCard(product);

  // Simple variant for TrendingProducts/FeaturedProducts - render after hooks
  if (variant === 'simple') {
    return <SimpleProductCard product={product} />;
  }

  return <FullProductCard product={product} model={model} />;
}
