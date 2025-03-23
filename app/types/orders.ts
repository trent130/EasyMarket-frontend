// import { Address } from "cluster";
// import { User } from "next-auth";
import { Product } from "./product";

export interface Orders {
    id: number;
    user: {
        id: number;
        username: string;
        email: string;
    };
    items: OrderItem[];
    total_amount: number;
    status: OrderStatus;
    shipping_address: {
        street: string;
        city: string;
        state: string;
        postal_code: string;
        country: string;
    };
    paymentStatus: PaymentStatus;
    created_at: string;
    updated_at: string;
}

export interface OrderItem {
    id: number;
    product: Product;
    quantity: number;
    price: number;
}

export type OrderStatus =
    | 'pending'
    | 'confirmed'
    | 'shipped'
    | 'delivered'
    | 'cancelled';

export type PaymentStatus =
    | 'pending'
    | 'paid'
    | 'failed'
    | 'refunded';

export interface OrderQueryParams {
    page?: number;
    pageSize?: number;
    status?: OrderStatus;
    startDate?: string;
    endDate?: string;
    userId?: number;
} 

export interface OrdersResponse {
  data: Orders[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface OrderFilters {
  page?: number;
  per_page?: number;
  status?: Orders['status'];
  payment_status?: Orders['paymentStatus'];
  search?: string;
  start_date?: string;
  end_date?: string;
}
