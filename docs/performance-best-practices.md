# Performance Best Practices

This document outlines performance best practices for our Next.js frontend application and its integration with the Django backend.

## Frontend Performance

### Component Optimization

1. **Code Splitting**
```typescript
// Use dynamic imports for large components
const DashboardChart = dynamic(() => import('@/components/DashboardChart'), {
  loading: () => <ChartSkeleton />,
  ssr: false
});
```

2. **Lazy Loading**
```typescript
// Lazy load images and components below the fold
<Image
  src={product.image}
  alt={product.name}
  loading="lazy"
  width={300}
  height={200}
/>
```

3. **Memoization**
```typescript
// Memoize expensive computations or components
const MemoizedProductList = memo(ProductList, (prev, next) => {
  return prev.products === next.products;
});
```

### State Management

1. **Context Optimization**
```typescript
// Split contexts by functionality
const AuthContext = createContext<AuthContextType | null>(null);
const CartContext = createContext<CartContextType | null>(null);
const ThemeContext = createContext<ThemeContextType | null>(null);
```

2. **Local State**
```typescript
// Use local state for component-specific data
const [isOpen, setIsOpen] = useState(false);
const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
```

3. **Debouncing & Throttling**
```typescript
// Debounce search input
const debouncedSearch = useCallback(
  debounce((term: string) => {
    searchProducts(term);
  }, 300),
  []
);
```

### API Integration

1. **Request Caching**
```typescript
// Use SWR for data fetching with caching
const { data, error } = useSWR<Product[]>(
  '/api/products',
  fetcher,
  {
    revalidateOnFocus: false,
    dedupingInterval: 60000
  }
);
```

2. **Pagination**
```typescript
// Implement infinite scroll with cursor-based pagination
const { data, size, setSize } = useSWRInfinite(
  (index) => `/api/products?cursor=${index}&limit=20}`,
  fetcher
);
```

3. **Batch Requests**
```typescript
// Combine multiple requests into a single call
const batchFetch = async (ids: string[]) => {
  const response = await fetch('/api/products/batch', {
    method: 'POST',
    body: JSON.stringify({ ids })
  });
  return response.json();
};
```

## Backend Integration

### API Optimization

1. **Response Shaping**
```typescript
// Request only needed fields
const { data } = await api.get('/products', {
  params: {
    fields: 'id,name,price,thumbnail'
  }
});
```

2. **Caching Headers**
```typescript
// Set appropriate cache headers
export async function getStaticProps() {
  return {
    props: {
      products: data
    },
    revalidate: 60 // Revalidate every minute
  };
}
```

3. **Compression**
```typescript
// Enable compression in API requests
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Accept-Encoding': 'gzip,deflate,compress'
  }
});
```

### Data Loading

1. **Parallel Requests**
```typescript
// Load data in parallel when possible
const [products, categories] = await Promise.all([
  fetchProducts(),
  fetchCategories()
]);
```

2. **Selective Loading**
```typescript
// Load data based on viewport visibility
const ProductDetails = () => {
  const { ref, inView } = useInView();
  
  useEffect(() => {
    if (inView) {
      loadProductDetails();
    }
  }, [inView]);
  
  return <div ref={ref}>{/* Content */}</div>;
};
```

3. **Prefetching**
```typescript
// Prefetch data for likely next actions
const router = useRouter();
const prefetchProduct = (id: string) => {
  router.prefetch(`/products/${id}`);
};
```

## Asset Optimization

### Images

1. **Next.js Image Component (Required)**
```typescript
// ✅ Always use Next.js Image component instead of <img>
import Image from 'next/image';

// For fixed dimensions
<Image
  src={product.imageUrl || '/placeholder-image.jpg'}
  alt={product.title || 'Product'}
  width={300}
  height={200}
  className="object-cover"
/>

// For responsive containers with fill
<div className="relative h-48">
  <Image
    src={product.imageUrl || '/placeholder-image.jpg'}
    alt={product.title || 'Product'}
    fill
    className="object-cover"
  />
</div>
```

2. **Responsive Images with Proper Sizing**
```typescript
// Use sizes prop for responsive images
<Image
  src={product.imageUrl}
  alt={product.title}
  fill
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
  className="object-cover"
/>

// For small images like avatars
<Image
  src={user.avatar || '/placeholder-avatar.jpg'}
  alt={user.name || 'User'}
  width={32}
  height={32}
  className="rounded-full"
/>
```

3. **Image Optimization Configuration**
```typescript
// next.config.js - Automatic format optimization
module.exports = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
};
```

4. **Error Prevention**
```typescript
// ❌ Never use <img> tags directly
<img src={product.image} alt={product.name} />

// ✅ Always use Next.js Image with fallbacks
<Image
  src={product.imageUrl || '/placeholder-image.jpg'}
  alt={product.title || 'Product image'}
  width={300}
  height={200}
/>
```

### Static Assets

1. **Font Loading**
```typescript
// Optimize font loading
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  preload: true
});
```

2. **CSS Optimization**
```typescript
// Use CSS modules for scoped styling
import styles from './Product.module.css';

const Product = () => (
  <div className={styles.container}>
    {/* Content */}
  </div>
);
```

3. **SVG Optimization**
```typescript
// Use optimized SVGs as components
import { Icon } from '@/components/icons';

const IconButton = () => (
  <button>
    <Icon name="cart" />
  </button>
);
```

## Monitoring & Analytics

### Performance Monitoring

1. **Web Vitals**
```typescript
// Track Core Web Vitals
export function reportWebVitals(metric: NextWebVitalsMetric) {
  if (process.env.NODE_ENV === 'production') {
    // Send to analytics
    analytics.track('Web Vitals', metric);
  }
}
```

2. **Error Tracking**
```typescript
// Monitor and report errors
const ErrorBoundary = ({ children }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return <ErrorFallback />;
  }

  return children;
};
```

3. **Performance Metrics**
```typescript
// Track custom performance metrics
const trackTiming = (label: string, timing: number) => {
  if (process.env.NODE_ENV === 'production') {
    analytics.timing(label, timing);
  }
};
```

## Configuration

### Environment Variables
```
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_IMAGE_DOMAIN=images.example.com
NEXT_PUBLIC_MAX_CACHE_AGE=3600
```

## Build Quality & Warnings

### Code Quality Standards

1. **Zero Build Warnings Policy**
```bash
# Build should complete without warnings
npm run build
# ✅ Expected output: "✓ Compiled successfully"
```

2. **Common Warning Fixes**
```typescript
// ❌ Unused imports cause warnings
import React, { useState, useCallback } from 'react'; // useCallback unused

// ✅ Remove unused imports
import React, { useState } from 'react';

// ❌ Missing Image optimization
<img src={product.image} alt={product.name} />

// ✅ Use Next.js Image component
<Image src={product.image} alt={product.name} width={300} height={200} />
```

3. **TypeScript Safety**
```typescript
// ❌ Potential undefined values
<Image src={product.image} alt={product.title} />

// ✅ Provide fallbacks for safety
<Image
  src={product.image || '/placeholder.jpg'}
  alt={product.title || 'Product'}
/>
```

4. **Linting Standards**
```bash
# Run linting before commits
npm run lint
# ✅ Expected: "✔ No ESLint warnings or errors"
```

## Notes

1. Always measure performance impact before and after optimizations
2. Use performance monitoring tools in production
3. Consider mobile and low-bandwidth users
4. Implement progressive enhancement
5. Regular performance audits are essential
6. **Maintain zero build warnings** for production deployments
7. **Use Next.js Image component** for all images to ensure optimal performance

