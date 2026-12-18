// Consolidated Products API - Single source of truth
export type { ProductSearchApiFilters, MyProductsPage } from './types';
export * from './publicProducts';
export * from './authenticatedProducts';
export * from './drafts';
export * from './categories';
export { productsApiService } from './service';
export { default } from './service';
export { addProductApi, myProductsApi } from './legacy';
