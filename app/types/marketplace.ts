import { User } from "next-auth";
import { Product } from "./product";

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

export interface Review {
  id: number;
  product: number;
  reviewer: {
    id: number;
    username: string;
    avatar?: string;
  };
  rating: number;
  comment: string;
  images?: string[];
  created_at: string;
  updatedAt: string;
}


export type ListingStatus = 'active' | 'sold' | 'suspended';
