'use client';

import { useEffect, useState } from 'react';
import { Product } from '@/types/product';
import { LoadingState } from './LoadingState';
import { ProductCard } from './ProductCard';
import { productService } from '@/services/api/products';

export const FeaturedProducts = ({ products: initialProducts }: { products?: Product[] }) => {
  const [products, setProducts] = useState<Product[]>(initialProducts || []);
  const [isLoading, setIsLoading] = useState(!initialProducts);

  useEffect(() => {
    if (!initialProducts) {
      const fetchFeaturedProducts = async () => {
        try {
          setIsLoading(true);
          const data = await productService.getFeaturedProducts();
          setProducts(data);
        } catch (err) {
          // Log error for debugging but don't show to user
          console.error('Failed to fetch featured products:', err);
          // Keep empty products - component will render empty state
        } finally {
          setIsLoading(false);
        }
      };

      fetchFeaturedProducts();
    }
  }, [initialProducts]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, index) => (
          <LoadingState key={index} variant="skeleton" className="h-[300px] rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Featured Products</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};