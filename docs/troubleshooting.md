# Troubleshooting Guide

This document provides solutions for common issues you might encounter while working with our Next.js frontend application and its integration with the Django backend.

## Authentication Issues

### JWT Token Issues

**Problem**: JWT token validation fails or expires unexpectedly

**Solution**:
1. Check token expiration time
2. Verify token format in localStorage
3. Ensure refresh token is working

```typescript
// Check token validity
const checkToken = () => {
  const token = localStorage.getItem('token');
  if (!token) return false;
  
  try {
    const decoded = jwtDecode(token);
    return decoded.exp * 1000 > Date.now();
  } catch (error) {
    return false;
  }
};
```

### OAuth Integration

**Problem**: OAuth login flow fails or returns errors

**Solution**:
1. Verify OAuth provider configuration
2. Check callback URL configuration
3. Validate state parameter

```typescript
// OAuth error handling
const handleOAuthError = (error: OAuthError) => {
  switch (error.code) {
    case 'invalid_state':
      // Clear session and restart flow
      break;
    case 'access_denied':
      // Show user permission denied message
      break;
    default:
      // Handle other errors
  }
};
```

## API Integration

### CORS Issues

**Problem**: API requests fail with CORS errors

**Solution**:
1. Check API domain configuration
2. Verify request headers
3. Ensure proper proxy setup

```typescript
// API client configuration
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true
});
```

### Request Failures

**Problem**: API requests fail or timeout

**Solution**:
1. Implement retry logic
2. Add request timeout
3. Handle network errors

```typescript
// API request with retry
const fetchWithRetry = async (url: string, options: RequestInit, retries = 3) => {
  try {
    return await fetch(url, options);
  } catch (error) {
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return fetchWithRetry(url, options, retries - 1);
    }
    throw error;
  }
};
```

## State Management

### Context Issues

**Problem**: Components not receiving updated context values

**Solution**:
1. Check provider hierarchy
2. Verify context updates
3. Use proper memoization

```typescript
// Context provider with proper memoization
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  
  const value = useMemo(() => ({
    user,
    setUser
  }), [user]);
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
```

### State Updates

**Problem**: Component state not updating properly

**Solution**:
1. Check update timing
2. Verify state dependencies
3. Use proper state update patterns

```typescript
// Proper state update pattern
const [items, setItems] = useState<Item[]>([]);

const addItem = (newItem: Item) => {
  setItems(prev => [...prev, newItem]);
};

const updateItem = (id: string, updates: Partial<Item>) => {
  setItems(prev => prev.map(item => 
    item.id === id ? { ...item, ...updates } : item
  ));
};
```

## Performance Issues

### Slow Page Loads

**Problem**: Pages take too long to load

**Solution**:
1. Implement code splitting
2. Optimize image loading
3. Use proper caching

```typescript
// Dynamic import with loading state
const DynamicComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <LoadingSpinner />,
  ssr: false
});
```

### Memory Leaks

**Problem**: Memory usage grows over time

**Solution**:
1. Clean up event listeners
2. Cancel pending requests
3. Clear intervals/timeouts

```typescript
// Proper cleanup in useEffect
useEffect(() => {
  const controller = new AbortController();
  const interval = setInterval(fetchData, 5000);
  
  return () => {
    controller.abort();
    clearInterval(interval);
  };
}, []);
```

## Build Issues

### TypeScript Errors

**Problem**: TypeScript compilation fails

**Solution**:
1. Check type definitions
2. Update dependencies
3. Verify tsconfig settings

```typescript
// Type checking utility
const isValidResponse = (data: unknown): data is ApiResponse => {
  return (
    typeof data === 'object' &&
    data !== null &&
    'status' in data &&
    'data' in data
  );
};
```

### Next.js Build Failures

**Problem**: Next.js build fails or produces errors

**Solution**:
1. Clear build cache
2. Check environment variables
3. Verify page structure

```bash
# Clear Next.js cache
rm -rf .next
pnpm cache clean
pnpm install
pnpm run build
```

## Development Environment

### Hot Reload Issues

**Problem**: Hot reload not working properly

**Solution**:
1. Check file watching settings
2. Verify development dependencies
3. Clear cache if needed

```json
// next.config.js
{
  "webpack": (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      }
    }
    return config
  }
}
```

### Environment Variables

**Problem**: Environment variables not available

**Solution**:
1. Check .env file location
2. Verify variable naming
3. Restart development server

```bash
# Verify environment variables
echo "NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL"
pnpm run dev
```

## Common Error Messages

### "Invalid Hook Call"

**Problem**: React hooks throwing invalid hook call errors

**Solution**:
1. Check hook usage rules
2. Verify component hierarchy
3. Check for multiple React versions

```typescript
// Custom hook with proper dependencies
const useDataFetching = (url: string) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    let mounted = true;
    
    const fetchData = async () => {
      try {
        const response = await fetch(url);
        const json = await response.json();
        if (mounted) setData(json);
      } catch (error) {
        if (mounted) setError(error);
      }
    };
    
    fetchData();
    return () => { mounted = false; };
  }, [url]);
  
  return { data, error };
};
```

### "Hydration Failed"

**Problem**: React hydration errors in console

**Solution**:
1. Check for SSR/CSR differences
2. Verify data consistency
3. Use proper conditional rendering

```typescript
// Safe hydration component
const SafeHydrate = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  return mounted ? children : null;
};
```

## Debugging Tools

### Browser DevTools

1. React DevTools for component inspection
2. Network tab for API requests
3. Console for error messages

### Logging

```typescript
// Enhanced logging utility
const logger = {
  debug: (...args: any[]) => {
    if (process.env.NODE_ENV === 'development') {
      console.debug(...args);
    }
  },
  error: (error: Error, context?: object) => {
    console.error(error, context);
    // Send to error tracking service
  }
};
```

## Notes

1. Always check browser console for errors
2. Use React DevTools for component debugging
3. Monitor network requests for API issues
4. Keep dependencies up to date
5. Use TypeScript strict mode for better error catching

