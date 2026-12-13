// Unified API Service Layer
import apiClient, { getRefreshToken } from '@/services/api-client';
import { API_CONFIG } from './config';
import { toList } from './pagination';
import { handleApiError } from '@/utils/errorHandling';
import type {
  InitiatePaymentInput,
  PaymentReceipt,
  PaymentResponse,
  PaymentVerification,
  PaymentVerificationResponse,
  RefundRequest,
  RefundResponse,
  Transaction,
} from '@/types/payment';
import type { AuthTokens, ForgotPasswordResponse, RegisterData, User } from '@/types/api';
import type {
  ApiCategory,
  ApiProduct,
  CreateProductData,
  UpdateProductData,
} from '@/types/product';
import type { Order } from '@/types/orders';
import type { AdminUser } from '@/types/admin';

// Generic API response types
export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  status: number;
}

export interface PaginatedResponse<T = unknown> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
  details?: Record<string, string[]>;
}

// Generic CRUD operations interface
interface _CrudOperations<T, CreateData = Partial<T>, UpdateData = Partial<T>> {
  list: (params?: Record<string, unknown>) => Promise<PaginatedResponse<T>>;
  get: (id: number | string) => Promise<ApiResponse<T>>;
  create: (data: CreateData) => Promise<ApiResponse<T>>;
  update: (id: number | string, data: UpdateData) => Promise<ApiResponse<T>>;
  delete: (id: number | string) => Promise<ApiResponse<void>>;
}

// Generic API service factory
export class ApiService<T, CreateData = Partial<T>, UpdateData = Partial<T>> {
  constructor(
    private baseEndpoint: string,
    private options: {
      usePaginatedList?: boolean;
      customEndpoints?: Record<string, string>;
    } = {}
  ) {}

  // Generic CRUD operations
  async list(params?: Record<string, unknown>): Promise<PaginatedResponse<T> | ApiResponse<T[]>> {
    try {
      const response = await apiClient.get(this.baseEndpoint, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async get(id: number | string): Promise<ApiResponse<T>> {
    try {
      const response = await apiClient.get(`${this.baseEndpoint}${id}/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async create(data: CreateData): Promise<ApiResponse<T>> {
    try {
      const response = await apiClient.post(this.baseEndpoint, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async update(id: number | string, data: UpdateData): Promise<ApiResponse<T>> {
    try {
      const response = await apiClient.patch(`${this.baseEndpoint}${id}/`, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async delete(id: number | string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.delete(`${this.baseEndpoint}${id}/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  // Custom endpoint method
  async customRequest<T = unknown>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    endpoint: string,
    data?: unknown,
    params?: Record<string, unknown>
  ): Promise<ApiResponse<T>> {
    try {
      const response = await apiClient.request<ApiResponse<T>>({
        method,
        url: `${this.baseEndpoint}${endpoint}`,
        data,
        params,
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}

// Specialized API services
export class AuthApiService extends ApiService<User> {
  constructor() {
    super(API_CONFIG.ENDPOINTS.AUTH.ME);
  }

  async login(credentials: { username: string; password: string }) {
    try {
      const response = await apiClient.post<AuthTokens>(API_CONFIG.ENDPOINTS.AUTH.SIGNIN, {
        username_or_email: credentials.username,
        password: credentials.password,
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async register(data: RegisterData) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.REGISTER, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async logout() {
    try {
      // Send the refresh token only on logout (to blacklist it), never as a
      // default header on every request.
      const refresh = getRefreshToken();
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT, refresh ? { refresh } : {});
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async refreshToken(refreshToken: string) {
    try {
      const response = await apiClient.post<AuthTokens>(API_CONFIG.ENDPOINTS.AUTH.REFRESH, {
        refresh: refreshToken
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getCurrentUser() {
    try {
      const response = await apiClient.get<User>(API_CONFIG.ENDPOINTS.AUTH.ME);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async updateProfile(data: Partial<User>) {
    try {
      const response = await apiClient.patch(API_CONFIG.ENDPOINTS.AUTH.PROFILE, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async forgotPassword(email: string) {
    try {
      const response = await apiClient.post<ForgotPasswordResponse>(API_CONFIG.ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async resetPassword(token: string, password: string, confirmPassword: string) {
    try {
      // The backend requires the confirmation field (users/views.py).
      const response = await apiClient.post<{ message: string }>(API_CONFIG.ENDPOINTS.AUTH.RESET_PASSWORD, {
        token,
        new_password: password,
        confirm_password: confirmPassword
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}

export class TwoFactorApiService {
  /**
   * Complete a login that was paused by the backend's 2FA requirement.
   * `token` accepts a TOTP code or a backup code.
   */
  async challenge(challengeToken: string, token: string) {
    try {
      const response = await apiClient.post<AuthTokens>(API_CONFIG.ENDPOINTS.TWO_FA.CHALLENGE, {
        challenge_token: challengeToken,
        token,
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async enable() {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.TWO_FA.ENABLE);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async verify(token: string, secret: string) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.TWO_FA.VERIFY, {
        token,
        secret
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async disable(token: string) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.TWO_FA.DISABLE, { token });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getStatus() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.TWO_FA.STATUS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async validateToken(token: string) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.TWO_FA.VALIDATE, { code: token });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async regenerateBackupCodes() {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.TWO_FA.REGENERATE_BACKUP);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}

export class ProductsApiService extends ApiService<ApiProduct, CreateProductData, UpdateProductData> {
  constructor() {
    super(API_CONFIG.ENDPOINTS.PRODUCTS.LIST);
  }

  async search(params: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.SEARCH, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getBySlug(slug: string) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.DETAIL(slug));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getMyProducts() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.MY_PRODUCTS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getConditions() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.CONDITIONS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getFeatured() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.FEATURED);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getReviews(productId: number) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PRODUCTS.REVIEWS(productId));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}

export class CategoriesApiService extends ApiService<ApiCategory> {
  constructor() {
    super(API_CONFIG.ENDPOINTS.CATEGORIES.LIST);
  }

  // The backend category endpoint is read-only (ReadOnlyModelViewSet).
  override async create(): Promise<ApiResponse<ApiCategory>> {
    throw new Error('Creating categories is not supported by the backend API.');
  }

  override async update(): Promise<ApiResponse<ApiCategory>> {
    throw new Error('Updating categories is not supported by the backend API.');
  }

  override async delete(): Promise<ApiResponse<void>> {
    throw new Error('Deleting categories is not supported by the backend API.');
  }

  async getBySlug(slug: string) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.CATEGORIES.DETAIL(slug));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getStats() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.CATEGORIES.STATS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}

export class OrdersApiService extends ApiService<Order> {
  constructor() {
    super(API_CONFIG.ENDPOINTS.ORDERS.LIST);
  }

  async getHistory() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ORDERS.HISTORY);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getStats() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ORDERS.STATS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async cancel(id: number) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.ORDERS.CANCEL(id));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async track(id: number) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ORDERS.TRACK(id));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}

export class PaymentsApiService {
  async initiate(data: InitiatePaymentInput): Promise<PaymentResponse> {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.PAYMENTS.INITIATE, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async verify(data: PaymentVerification): Promise<PaymentVerificationResponse> {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.PAYMENTS.VERIFY, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getReceipt(transactionId: string | number): Promise<PaymentReceipt> {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PAYMENTS.RECEIPT(transactionId));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async refund(transactionId: string | number, data?: RefundRequest): Promise<RefundResponse> {
    try {
      const response = await apiClient.post<RefundResponse>(API_CONFIG.ENDPOINTS.PAYMENTS.REFUND(transactionId), data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getHistory(): Promise<Transaction[]> {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.PAYMENTS.HISTORY);
      return toList<Transaction>(response.data);
    } catch (error) {
      throw handleApiError(error);
    }
  }

  // M-Pesa specific methods
  async mpesaStkPush(data: InitiatePaymentInput): Promise<PaymentResponse> {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.PAYMENTS.MPESA.STK_PUSH, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async mpesaQuery(data: PaymentVerification): Promise<PaymentVerificationResponse> {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.PAYMENTS.MPESA.QUERY, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}

export class MarketplaceApiService {
  async getWishlist() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async addToWishlist(productId: number) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST_ADD, {
        product_id: productId
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async removeFromWishlist(productId: number) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.MARKETPLACE.WISHLIST_REMOVE, {
        product_id: productId
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getCart() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.MARKETPLACE.CART);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async addToCart(data: { product_id: number; quantity?: number }) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.MARKETPLACE.CART_ADD, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async updateCartItem(id: number, data: { quantity: number }) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.MARKETPLACE.CART_UPDATE_QUANTITY, { product_id: id, ...data });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async removeFromCart(id: number) {
    try {
      // Use update_quantity with quantity=0; backend deletes the item when quantity reaches 0.
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.MARKETPLACE.CART_UPDATE_QUANTITY, {
        product_id: id,
        quantity: 0
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getRecommendations() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.MARKETPLACE.RECOMMENDATIONS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async search(params: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.MARKETPLACE.SEARCH, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}

export class ChatApiService {
  async getConversations() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.CHAT.CONVERSATIONS);
      return toList<unknown>(response.data);
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getConversation(id: number) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.CHAT.CONVERSATION(id));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getMessages(conversationId: number) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.CHAT.MESSAGES(conversationId));
      return toList<unknown>(response.data);
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async sendMessage(conversationId: number, content: string) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.CHAT.MESSAGES(conversationId), { content });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async markAsRead(conversationId: number) {
    try {
      const response = await apiClient.patch(API_CONFIG.ENDPOINTS.CHAT.READ(conversationId));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}

export class AdminApiService extends ApiService<AdminUser> {
  constructor() {
    super(API_CONFIG.ENDPOINTS.ADMIN.USERS);
  }

  async getStats() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ADMIN.STATS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getAnalytics() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ADMIN.ANALYTICS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getReports() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ADMIN.REPORTS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}

export class AnalyticsApiService {
  async getDashboard() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ANALYTICS.DASHBOARD);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getSales(params?: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ANALYTICS.SALES, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getProducts(params?: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ANALYTICS.PRODUCTS, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getUsers(params?: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ANALYTICS.USERS, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getOrders(params?: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ANALYTICS.ORDERS, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getRevenue(params?: Record<string, unknown>) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ANALYTICS.REVENUE, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}

// Export singleton instances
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

// Export the base API service class for custom implementations
export { ApiService as BaseApiService };
