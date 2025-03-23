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

1. **Image Optimization**
```typescript
// Use Next.js Image component with optimization
<Image
  src={product.image}
  alt={product.name}
  width={300}
  height={200}
  placeholder="blur"
  blurDataURL={product.thumbnail}
/>
```

2. **Responsive Images**
```typescript
// Serve different image sizes based on viewport
<Image
  src={product.image}
  alt={product.name}
  sizes="(max-width: 768px) 100vw, 50vw"
  fill
/>
```

3. **Format Selection**
```typescript
// Use modern image formats with fallbacks
<picture>
  <source srcSet={product.imageWebp} type="image/webp" />
  <source srcSet={product.imageJpg} type="image/jpeg" />
  <img src={product.imageJpg} alt={product.name} />
</picture>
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

## Notes

1. Always measure performance impact before and after optimizations
2. Use performance monitoring tools in production
3. Consider mobile and low-bandwidth users
4. Implement progressive enhancement
5. Regular performance audits are essential

