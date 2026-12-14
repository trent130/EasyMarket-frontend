
import { PaginatedResponse, User } from "./api";
import { MarketplaceListing } from "./marketplace";
import { Product, ProductSeller } from "./product";

export type SortOption = 'price_asc' | 'price_desc' | 'newest' | 'rating' | 'popularity';

export interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export type UserRole = 'admin' | 'customer' | 'student';
export type UserStatus = 'active' | 'inactive' | 'suspended';

export interface SingleResponse<T> {
  data: T;
}

export interface Student {
  id: number;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  course: string;
  year: number;
  status: 'active' | 'inactive' | 'graduated';
}

export interface GroupConversation {
  id: number;
  participants: User[];
  lastMessage: GroupMessage;
  unreadCount: number;
  updatedAt: string;
}

export interface ChatParams {
  page?: number;
  pageSize?: number;
  before?: string;
  after?: string;
}

export interface GroupChat {
  id: number;
  name: string;
  description?: string;
  avatar?: string;
  members: User[];
  admins: User[];
  createdAt: string;
  updatedAt: string;
}

export interface GroupMessage {
  id: number;
  groupId: number;
  sender: User;
  content: string;
  attachments?: string[];
  reactions: MessageReaction[];
  createdAt: string;
}

export interface MessageReaction {
  userId: number;
  emoji: string;
  createdAt: string;
}

export interface Notification {
  id: number;
  userId: number;
  type: 'order' | 'payment' | 'system' | 'message' | 'alert' | 'success';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationQueryParams {
  page?: number;
  pageSize?: number;
  type?: Notification['type'];
  read?: boolean;
}

export interface ReviewQueryParams {
  productId?: number;
  /** CustomUser UUID of the reviewer. */
  userId?: string;
  minRating?: number;
  maxRating?: number;
  page?: number;
  pageSize?: number;
}

export interface SearchResults {
  products: PaginatedResponse<Product>;
  listings: PaginatedResponse<MarketplaceListing>;
  categories: string[];
  suggestions: string[];
}

// Category Statistics
export interface CategoryStats {
  total_products: number;
  active_products: number;
  total_sales: number;
  average_price: number;
}

export interface AnalyticsData {
  sales_data: Array<{
    name: string;
    sales: number;
    profit: number | null;
    orders: number;
  }>;
  category_data: Array<{
    name: string;
    value: number;
  }>;
  customer_data: Array<{
    name: string;
    value: number;
  }>;
  metrics: {
    average_order_value: number;
    aov_change: number;
    conversion_rate: number;
    conversion_change: number;
    customer_acquisition_cost: number;
    cac_change: number;
    customer_lifetime_value: number;
    clv_change: number;
  };
}

export interface AnalyticsParams {
  startDate: string;
  endDate: string;
  granularity?: 'day' | 'week' | 'month';
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  total_orders: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
}

export interface CustomersResponse {
  data: Customer[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface CustomerFilters {
  page?: number;
  per_page?: number;
  search?: string;
  user_type?: 'customer' | 'student' | 'admin';
  sort_by?: 'name' | 'email' | 'total_orders' | 'total_spent' | 'created_at';
  sort_order?: 'asc' | 'desc';
}


export interface FooterLink {
  id: number;
  title: string;
  url: string;
  category: 'quick_links' | 'categories';
}

export interface ContactInfo {
  address: {
    street: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
  phone: string;
  email: string;
}

export interface FooterData {
  quickLinks: FooterLink[];
  categories: FooterLink[];
  contactInfo: ContactInfo;
}

export interface CreateOrderInput {
  items: { product_id: number; quantity: number }[];
  shipping_address: {
    street: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
}

export interface TextbookData {
  isbn: string;
  title: string;
  author: string;
  edition?: string;
  condition: 'new' | 'like_new' | 'good' | 'fair';
  price: number;
  description?: string;
  course_code?: string;
  images: string[];
}

export interface TextbookSearchParams {
  isbn?: string;
  course_code?: string;
  title?: string;
  author?: string;
  condition?: string;
  min_price?: number;
  max_price?: number;
  page?: number;
  page_size?: number;
  limit?: number;
  /** Free-text search across title/author/ISBN/course/subject (backend SearchFilter). */
  search?: string;
  subject?: string;
  exchangeOption?: 'sell' | 'exchange' | 'both';
  /** Backend OrderingFilter, e.g. `-created_at`, `price`, `-price`, `title`. */
  ordering?: string;
}

export interface UserSettings {
  username: string;
  email: string;
  email_notifications: boolean;
  push_notifications: boolean;
  dark_mode: boolean;
  language: string;
  currency: string;
  timezone: string;
  avatar?: string | null;
}


export interface UpdateSettingsData {
  email_notifications?: boolean;
  push_notifications?: boolean;
  dark_mode?: boolean;
  language?: string;
  currency?: string;
  timezone?: string;
  avatar?: File;
}

export interface UpdatePreferencesData {
  email: boolean;
  push: boolean;
  marketing: boolean;
  security: boolean;
  updates: boolean;
}

export interface ChatUIProps {
  productId: number | string | undefined;
  sellerId: ProductSeller;
  productName: string;
}