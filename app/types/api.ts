import { User } from "./common";
import { Product } from "./product";

export interface WishlistItem {
  id: number;
  product: Product;
  added_at: string;
}

export interface Wishlist {
  id: number;
  user: number;
  items: WishlistItem[];
}

export interface LoginCredentials {
  email?: string;
  username?: string;
  password: string;
}

export interface AuthTokens {
  token?: string;
  access?: string;
  refreshToken?: string;
  refresh?: string;
  user_id: number;
  email: string;
  requires2FA?: boolean;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  loading: boolean;
  user: User | null;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => void;
  requires2FA: boolean;
  verify2FA: (token: string) => Promise<void>;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface TwoFactorAuthResponse {
  secret: string;
  qrCodeUrl: string;
  message?: string;
}

export interface TwoFactorStatusResponse {
  isEnabled: boolean;
  isVerified: boolean;
}

export interface SignInResponse {
  message: string;
  token: string;
}

export interface SignUpResponse {
  message: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface TwoFactorVerifyResponse {
  success: boolean;
  message?: string;
  token?: string;
}

export interface SingleResponse<T> {
  data: T;
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
  details?: Record<string, string[]>;
}

export interface ApiErrorResponseData {
  message?: string,
  code?: string,
  details?: any
}