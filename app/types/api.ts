import { Student } from "./common";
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

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface User {
  address: string;
  id: number;
  username: string;
  email: string;
  role: 'user' | 'moderator' | 'admin';
  token: string;
  image?: string;
  firstName: string;
  phone: number;
}

export interface Session {
  id: string;
  device: string;
  ip_address: string;
  last_active: string;
  is_current: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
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
  login: (identifier: string, password: string) => Promise<AuthTokens>;
  logout: () => void;
  register: (userData: RegisterData) => Promise<AuthResponse>;
  requires2FA: boolean;
  verify2FA: (token: string) => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<User>;
}

export interface ApiResponse<T> {
  results: never[]; // to check this out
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

export interface StudentQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  course?: string;
  year?: number;
  status?: Student['status'];
}