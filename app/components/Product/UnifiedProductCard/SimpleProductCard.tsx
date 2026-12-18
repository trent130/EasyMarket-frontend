import Image from 'next/image';
import Link from "next/link";
import { Product } from "@/types/product";

// Simple variant component for TrendingProducts/FeaturedProducts
export function SimpleProductCard({ product }: { product: Product }) {
  const productSlug = product.slug || product.id?.toString() || '';
  const productImage = product.image || product.imageUrl || '/placeholder.jpg';
  const productPrice = typeof product.price === 'number' ? product.price : 0;
  const productStock = product.availableStock ?? 0;

  if (!product.id && !product.slug) {
    return null;
  }

  return (
    <Link href={`/product/${productSlug}`} className="flex h-full min-w-0 flex-col">
      <div className="group relative card-surface rounded-3xl overflow-hidden transition-transform duration-standard ease-standard hover:scale-[1.02] active:scale-[0.98] flex flex-1 flex-col">
        <div className="aspect-square w-full overflow-hidden">
          <Image
            src={productImage}
            alt={product.title || 'Product image'}
            width={400}
            height={400}
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
            className="h-full w-full object-cover object-center [@media(hover:hover)]:group-hover:opacity-75 transition-opacity duration-standard ease-standard"
          />
        </div>
        <div className="p-4 flex flex-1 flex-col">
          <h3 className="text-base sm:text-lg font-medium text-foreground line-clamp-2">
            {product.title || 'Untitled Product'}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground line-clamp-2 flex-grow">
            {product.description || 'No description available'}
          </p>
          <div className="mt-auto flex items-center justify-between gap-2 pt-3">
            <p className="text-base sm:text-lg font-semibold text-primary">
              Ksh {productPrice.toLocaleString()}
            </p>
            {productStock > 0 ? (
              <span className="text-xs sm:text-sm text-success">In Stock</span>
            ) : (
              <span className="text-xs sm:text-sm text-destructive">Out of Stock</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
