// Export singleton instances
import { AuthApiService } from './auth';
import { TwoFactorApiService } from './twoFactor';
import { ProductsApiService } from './products';
import { CategoriesApiService } from './categories';
import { OrdersApiService } from './orders';
import { PaymentsApiService } from './payments';
import { MarketplaceApiService } from './marketplace';
import { ChatApiService } from './chat';
import { AdminApiService } from './admin';
import { AnalyticsApiService } from './analytics';

export const authApi = new AuthApiService();
export const twoFactorApi = new TwoFactorApiService();
export const productsApi = new ProductsApiService();
export const categoriesApi = new CategoriesApiService();
export const ordersApi = new OrdersApiService();
export const paymentsApi = new PaymentsApiService();
export const marketplaceApi = new MarketplaceApiService();
export const chatApi = new ChatApiService();
export const adminApi = new AdminApiService();
export const analyticsApi = new AnalyticsApiService();
