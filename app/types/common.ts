import { PaginatedResponse, User } from "./api";
import { MarketplaceListing } from "./marketplace";
import { Product } from "./product";

export type SortOption = 'price_asc' | 'price_desc' | 'newest' | 'rating' | 'popularity';

export interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export type UserRole = 'admin' | 'seller' | 'buyer';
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
  userId?: number;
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