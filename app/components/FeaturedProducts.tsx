'use client';

import { useEffect, useState } from 'react';
import { Product } from '@/types/product';
import { LoadingState } from './LoadingState';
import UnifiedProductCard from './Product/UnifiedProductCard';
import { productsApiService } from '@/services/api/products';

export const FeaturedProducts = ({ products: initialProducts }: { products?: Product[] }) => {
  const [products, setProducts] = useState<Product[]>(initialProducts || []);
  const [isLoading, setIsLoading] = useState(!initialProducts);

  useEffect(() => {
    if (!initialProducts) {
      const fetchFeaturedProducts = async () => {
        try {
          setIsLoading(true);
          const data = await productsApiService.getProducts({ featured: true });
          // Ensure data is always an array
          setProducts(Array.isArray(data) ? data : []);
        } catch (err) {
          // Log error for debugging but don't show to user
          console.error('Failed to fetch featured products:', err);
          // Keep empty products - component will render empty state
          setProducts([]);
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
          <LoadingState key={index} variant="skeleton" className="h-[300px] rounded-3xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
      {Array.isArray(products) && products.length > 0 ? (
        products.map((product) => (
          <UnifiedProductCard key={product.id || product.slug} product={product} variant="simple" />
        ))
      ) : (
        <div className="col-span-full text-center py-8 text-muted-foreground">
          No featured products available at the moment.
        </div>
      )}
    </div>
  );
};
