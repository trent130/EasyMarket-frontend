import { User } from "./api";
import { ApiProduct, Product } from "./product";

export interface MarketplaceListing {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  seller: User;
  images: string[];
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: number;
  product: Product;
  quantity: number;
  price: number;
  added_at: string;
}

export interface Cart {
  id: number;
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  userId: number;
}

/** Raw wishlist payload from marketplace.serializers.WishListSerializer. */
export interface ApiWishList {
  id: number;
  user: string;
  products: ApiProduct[];
  total_items: number;
}

/** Raw cart item payload from marketplace.serializers.CartItemSerializer. */
export interface ApiCartItem {
  id: number;
  cart?: number;
  product: ApiProduct;
  quantity: number;
  total_price?: string;
  added_at: string;
}

/** Raw cart payload from marketplace.serializers.CartSerializer. */
export interface ApiCart {
  id: number;
  user: string;
  items: ApiCartItem[];
  total_items: number;
  total_price: string;
  created_at?: string;
  updated_at?: string;
}

export interface Review {
  id: number;
  product: number;
  reviewer: {
    /** CustomUser UUID. */
    id: string;
    username: string;
    avatar?: string;
  };
  rating: number;
  comment: string;
  /** Canonical name (backend serializes it from the model timestamp). */
  created_at: string;
  /** Legacy alias kept by the backend for existing clients. */
  timestamp?: string;
}


export type ListingStatus = 'active' | 'sold' | 'suspended';
