'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/types/product';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  // Safely access product properties with fallbacks
  const productTitle = product.title || 'Untitled Product';
  const productDescription = product.description || 'No description available';
  const productPrice = typeof product.price === 'number' ? product.price : 0;
  const productStock = product.availableStock ?? 0;
  const productSlug = product.slug || product.id?.toString() || '';
  const productImage = product.image || product.imageUrl || '/placeholder.jpg';

  // Don't render if essential data is missing
  if (!product.id && !product.slug) {
    console.warn('Product missing essential identifiers:', product);
    return null;
  }

  return (
    <Link href={`/product/${productSlug}`}>
      <div className="group relative bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-transform hover:scale-[1.02] h-full">
        <div className="aspect-square w-full overflow-hidden">
          <Image
            src={productImage}
            alt={productTitle}
            width={400}
            height={400}
            className="object-cover object-center group-hover:opacity-75 transition-opacity"
          />
        </div>
        <div className="p-4 flex flex-col h-full">
          <h3 className="text-base sm:text-lg font-medium text-gray-900 dark:text-gray-100 line-clamp-2">{productTitle}</h3>
          <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400 line-clamp-2 flex-grow">{productDescription}</p>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-base sm:text-lg font-semibold text-primary">${productPrice.toFixed(2)}</p>
            {productStock > 0 ? (
              <span className="text-xs sm:text-sm text-green-600 dark:text-green-400">In Stock</span>
            ) : (
              <span className="text-xs sm:text-sm text-red-600 dark:text-red-400">Out of Stock</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};