

export type OrderStatus =
    | 'pending'
    | 'processing'
    | 'shipped'
    | 'delivered'
    | 'canceled'
    | 'refunded'
    | 'returned';

export type PaymentMethod = 'MPESA';

export interface OrderUser {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
}

export interface ShippingAddress {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postal_code: string;
    is_default: boolean;
}

export interface OrderItem {
    id: number;
    product_id: number;
    product_name: string;
    product_image: string | null;
    quantity: number;
    price: string;
    total: string;
}

export interface Order {
    id: number;
    reference: string;
    user: OrderUser;
    items: OrderItem[];
    total_amount: string;
    status: OrderStatus;
    status_display: string;
    cancellation_reason: string;
    payment_method: PaymentMethod;
    payment_status: boolean;
    payment_date: string | null;
    is_paid: boolean;
    can_request_refund: boolean;
    shipping_address: ShippingAddress | null;
    notes: string;
    created_at: string;
    updated_at: string;
}

export interface OrderStats {
    total: number;
    pending: number;
    processing: number;
    shipped: number;
    delivered: number;
    canceled: number;
    refunded: number;
    returned: number;
}

export interface OrderFilters {
    page?: number;
    per_page?: number;
    status?: OrderStatus;
    search?: string;
    start_date?: string;
    end_date?: string;
}

export interface OrdersResponse {
    data: Order[];
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

/**
 * Order shape returned by GET /admin/orders/ (AdminOrderSerializer).
 * The buyer is a UUID plus `user_name`; items, addresses and the status label
 * are not included.
 */
export interface AdminOrder {
    id: number;
    reference: string;
    user: string;
    user_name: string | null;
    total_amount: string;
    status: OrderStatus;
    payment_method: PaymentMethod;
    payment_status: boolean;
    created_at: string;
    updated_at: string;
    items_count: number;
}

export interface AdminOrderFilters {
    page?: number;
    per_page?: number;
    status?: OrderStatus;
    payment_status?: 'pending' | 'completed' | 'failed';
    start_date?: string;
    end_date?: string;
}

export type AdminOrdersResponse = {
    data: AdminOrder[];
    meta: OrdersResponse['meta'];
};

export interface CreateOrderItem {
    product_id: number;
    quantity: number;
}

export interface CreateOrderInput {
    items: CreateOrderItem[];
    payment_method: PaymentMethod;
    notes?: string;
    shipping_address?: Omit<ShippingAddress, 'id' | 'is_default'>;
}

/** @deprecated use Order instead */
export type Orders = Order;
