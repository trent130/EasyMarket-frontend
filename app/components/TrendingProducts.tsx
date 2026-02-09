'use client';

import { useEffect, useState } from 'react';
import { Product } from '@/types/product';
import { LoadingState } from './LoadingState';
import UnifiedProductCard from './Product/UnifiedProductCard';
import { productsApiService } from '@/services/api/products';

export const TrendingProducts = ({ products: initialProducts }: { products?: Product[] }) => {
  const [products, setProducts] = useState<Product[]>(initialProducts || []);
  const [isLoading, setIsLoading] = useState(!initialProducts);

  useEffect(() => {
    if (!initialProducts) {
      const fetchTrendingProducts = async () => {
        try {
          setIsLoading(true);
          const data = await productsApiService.getProducts({ trending: true });
          // Ensure data is always an array
          setProducts(Array.isArray(data) ? data : []);
        } catch (err) {
          // Log error for debugging but don't show to user
          console.error('Failed to fetch trending products:', err);
          // Keep empty products - component will render empty state
          setProducts([]);
        } finally {
          setIsLoading(false);
        }
      };

      fetchTrendingProducts();
    }
  }, [initialProducts]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, index) => (
          <LoadingState key={index} variant="skeleton" className="h-[250px] rounded-3xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
      {Array.isArray(products) && products.length > 0 ? (
        products.map((product) => (
          <UnifiedProductCard key={product.id || product.slug} product={product} variant="simple" />
        ))
      ) : (
        <div className="col-span-full text-center py-8 text-muted-foreground">
          No trending products available at the moment.
        </div>
      )}
    </div>
  );
};
