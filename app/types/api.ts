import { Student } from "./common";
import { Product } from "./product";
import { AdminUser } from "./admin";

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
  username_or_email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  password_confirm: string;
  first_name: string;
  last_name: string;
  user_type: 'customer' | 'student';
}

export interface UserImage {
  file?: File;
  url?: string;
}

export interface User {
  address?: string;
  id: string | number;
  username: string;
  email: string;
  user_type: 'admin' | 'customer' | 'student';
  user_type_display?: string;
  first_name: string;
  last_name: string;
  full_name?: string;
  is_active?: boolean;
  is_staff?: boolean;
  is_superuser?: boolean;
  date_joined?: string;
  email_verified?: boolean;
  token?: string;
  image?: UserImage;
  phone?: number;
  requires2FA?: boolean;
  // Flattened student profile fields
  avatar?: string | null;
  bio?: string;
  phone_number?: string;
  university?: string;
  student_id?: string | null;
  two_factor_enabled?: boolean;
  // Legacy / role-specific
  studentId?: string;
  course?: string;
  year?: number;
  department?: string;
  permissions?: string[];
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
  message: string;
}

export interface AuthTokens {
  token?: string;
  access?: string;
  refreshToken?: string;
  refresh?: string;
  // The backend user id is a UUID string.
  user_id?: string;
  email?: string;
  username?: string;
  requires2FA?: boolean;
  // 2FA login challenge contract (snake_case mirrors the backend payload).
  requires_2fa?: boolean;
  challenge_token?: string;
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
  cancel2FA: () => void;
  updateUser: (userData: Partial<User>) => Promise<User>;
  refreshUserData: () => Promise<User | undefined>;
}

export interface AuthApi {
  login: (credentials: LoginCredentials) => Promise<AuthTokens>;
  register: (data: RegisterData) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<AuthTokens>;
  getCurrentUser: () => Promise<User>;
  updateProfile: (data: UpdateProfileData) => Promise<User>;
  changePassword: (data: ChangePasswordData) => Promise<void>;
  enable2FA: () => Promise<{ secret: string; qrCode: string }>;
  verify2FA: (code: string) => Promise<void>;
  disable2FA: (code: string) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  getUsers: () => Promise<{ data: AdminUser[] }>;
  updateUser: (userId: number, data: Partial<AdminUser>) => Promise<AdminUser>;
  deleteUser: (userId: number) => Promise<void>;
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
  // Raw error payload from the backend (DRF `DictField`-style): the values
  // are arbitrary JSON until the consumer narrows them.
  details?: Record<string, unknown>
}

export interface StudentQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  course?: string;
  year?: number;
  status?: Student['status'];
}

export type { AdminUser };

export interface UpdateProfileData extends Omit<Partial<User>, 'avatar'> {
  avatar?: File | string | null;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}