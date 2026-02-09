// Centralized API exports
export * from './unified';
export * from './config';

// Export services with specific names to avoid conflicts
export { authApiService as authService } from './auth';
export { marketplaceApiService as marketplaceService } from './marketplace';
export { productsApiService as productsService } from './products';
export { ordersApiService as ordersService } from './orders';
export { paymentApiService as paymentService } from './payment';

// Re-export commonly used services
export { 
  authApi as auth,
  twoFactorApi as twoFactor,
  productsApi as products,
  categoriesApi as categories,
  ordersApi as orders,
  paymentsApi as payments,
  marketplaceApi as marketplace,
  chatApi as chat,
  adminApi as admin,
  analyticsApi as analytics
} from './unified';

// Legacy exports for backward compatibility
export * as adminApi from './admin';
export * as authApi from './auth';
export * as marketplaceApi from './marketplace';
export * as ordersApi from './orders';
export * as paymentApi from './payment';
export * as reviewsApi from './reviews';
export * as securityApi from './security';
export * as staticpagesApi from './staticpages';

// Product API exports (consolidated)
export { productsApiService, addProductApi, myProductsApi } from './products';
