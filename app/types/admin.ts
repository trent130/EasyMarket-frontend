import { Orders } from "./orders";

export interface AdminUser {
    /** CustomUser pk is a UUID. */
    id: string;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
    user_type: string;
    is_active: boolean;
    is_staff: boolean;
    date_joined: string;
    last_login: string | null;
    last_login_display: string;
    products_count: number;
    orders_count: number;
    total_spent: number;
}

export interface AdminDashboardData {
    total_users: number;
    total_products: number;
    total_orders: number;
    total_revenue: number;
    pending_verifications: number;
    pending_reports: number;
    recent_users: AdminUser[];
    recent_orders: Orders[];
    revenue_chart: Array<{ date: string; revenue: number }>;
    user_growth_chart: Array<{ date: string; users: number }>;
}

export interface UserManagementFilters {
    search?: string;
    user_type?: 'admin' | 'student' | '';
    status?: 'active' | 'inactive' | 'pending' | 'all' | '';
    page?: number;
    page_size?: number;
}

export interface UserStats {
    newUsers: number;
    activeUsers: number;
    inactiveUsers: number;
}

export interface AdminStats {
    total_users: number;
    total_products: number;
    total_orders: number;
    total_revenue: number;
    active_users: number;
    pending_verifications: number;
    recent_transactions: number;
    system_health: {
        cpu_usage: number;
        memory_usage: number;
        disk_usage: number;
        response_time: number;
    };
}
