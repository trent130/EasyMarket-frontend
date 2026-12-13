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

/** Generic `{ results, total, page }` envelope used by admin list endpoints. */
export interface AdminPaginatedResponse<T> {
    results: T[];
    total: number;
    page: number;
}

/** adminapp.serializers.VerificationRequestSerializer */
export interface VerificationRequest {
    id: number;
    user: string;
    user_name: string;
    document_type: string;
    document_file: string | null;
    additional_info: string;
    status: 'pending' | 'approved' | 'rejected';
    admin_notes: string;
    reviewed_by: string | null;
    reviewed_by_name: string | null;
    submitted_at: string;
    reviewed_at: string | null;
}

/** adminapp.serializers.ReportSerializer */
export interface AdminReport {
    id: number;
    reporter: string;
    reporter_name: string;
    report_type: 'user' | 'product' | 'review' | 'message';
    object_id: string;
    reason: string;
    status: 'pending' | 'resolved' | 'dismissed';
    admin_notes: string;
    handled_by: string | null;
    handled_by_name: string | null;
    created_at: string;
    resolved_at: string | null;
}

/** adminapp.serializers.SystemSettingsSerializer */
export interface SystemSettings {
    maintenance_mode: boolean;
    registration_enabled: boolean;
    max_file_size: number;
    allowed_file_types: string[];
    notification_settings: Record<string, boolean>;
    site_name: string;
    contact_email: string;
    contact_phone: string;
    updated_at: string;
}

/** adminapp.serializers.AuditLogSerializer */
export interface AdminAuditLogEntry {
    id: number;
    user: string | null;
    user_name: string | null;
    action: string;
    model_name: string;
    object_id: string;
    object_repr: string;
    changes: Record<string, unknown>;
    ip_address: string | null;
    timestamp: string;
}

/** adminapp.serializers.AnalyticsSerializer */
export interface AdminAnalytics {
    metric: string;
    period: string;
    data: Array<{ date: string; value: number }>;
    total: number;
    growth_rate: number;
}

/** adminapp.serializers.SystemHealthSerializer */
export interface AdminSystemHealth {
    database_status: string;
    cache_status: string;
    storage_usage: {
        total?: number;
        used?: number;
        free?: number;
        percentage?: number;
        error?: string;
    };
    memory_usage: {
        total?: number;
        used?: number;
        free?: number;
        percentage?: number;
        error?: string;
    };
    active_users: number;
    system_load: number;
    uptime: string;
}

/** Response of POST /admin/system/backup/. */
export interface CreateBackupResponse {
    message: string;
    backup_id: string;
    created_at: string;
}

/** Response of POST /admin/system/restore/<backup_id>/. */
export interface RestoreBackupResponse {
    message: string;
    restored_at: string;
}

/** Shared `{ message }` response for admin action endpoints. */
export interface AdminMessageResponse {
    message: string;
}
