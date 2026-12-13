import apiClient from "@/services/api-client";
import { Product } from "../../types/product";
import {
  AdminAnalytics,
  AdminAuditLogEntry,
  AdminDashboardData,
  AdminMessageResponse,
  AdminPaginatedResponse,
  AdminReport,
  AdminSystemHealth,
  AdminUser,
  CreateBackupResponse,
  RestoreBackupResponse,
  SystemSettings,
  UserManagementFilters,
  VerificationRequest,
} from '@/types/admin';
import { AdminOrder } from "@/types/orders";
import { handleApiError } from "@/utils/errorHandling";


export const adminApi = {
  // Dashboard Statistics
  getDashboardData: (): Promise<AdminDashboardData> =>
    apiClient.get<AdminDashboardData>('/admin/dashboard/').then(response => response.data),

  // User Management
  getUsers: async (filters?: Omit<UserManagementFilters, 'user_type'> & {
    user_type?: 'admin' | 'student' | 'customer' | '';
    is_active?: boolean;
  }): Promise<{
    results: AdminUser[];
    total: number;
    page: number;
    total_pages: number;
  }> => {
    const response = await apiClient.get<{
      results: AdminUser[];
      total: number;
      page: number;
      total_pages: number;
    }>("/admin/users/", { params: filters });
    return response.data;
  },

  createUser: async (user: {
    username: string;
    email: string;
    first_name?: string;
    last_name?: string;
    user_type: 'admin' | 'student' | 'customer';
    password: string;
  }): Promise<AdminUser> => {
    try {
      const response = await apiClient.post<AdminUser>("/admin/users/", user);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  updateUserRole: async (
    userId: string,
    role: 'admin' | 'student' | 'customer'
  ): Promise<void> => {
    try {
      await apiClient.patch(`/admin/users/${userId}/`, { user_type: role });
    } catch (error) {
      throw handleApiError(error);
    }
  },

  updateUserStatus: (userId: string, status: string): Promise<void> =>
    apiClient.put<void>(`/admin/users/${userId}/status/`, { status }).then(() => { }),

  suspendUser: async (userId: string, reason: string): Promise<AdminMessageResponse> => {
    const response = await apiClient.post<AdminMessageResponse>(`/admin/users/${userId}/suspend/`, {
      reason,
    });
    return response.data;
  },

  activateUser: async (userId: string): Promise<AdminMessageResponse> => {
    const response = await apiClient.post<AdminMessageResponse>(`/admin/users/${userId}/activate/`);
    return response.data;
  },

  // Product Management
  getProducts: async (params?: {
    status?: "active" | "reported" | "suspended";
    category?: string;
    search?: string;
    page?: number;
  }): Promise<{
    results: Product[];
    total: number;
    page: number;
  }> => {
    try {
      const response = await apiClient.get<{
        results: Product[];
        total: number;
        page: number;
      }>("/admin/products/", { params });
      return response.data;
    } catch(error) {
      throw handleApiError(error)
    }

  },

  removeProduct: async (productId: number, reason: string): Promise<void> => {
    try {
      await apiClient.post(`/admin/products/${productId}/remove/`, { reason });
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Order Management
  getOrders: async (params?: {
    status?: AdminOrder["status"];
    payment_status?: "pending" | "completed" | "failed";
    start_date?: string;
    end_date?: string;
    page?: number;
    page_size?: number;
  }): Promise<{
    results: AdminOrder[];
    total: number;
    page: number;
  }> => {
    try {
      const response = await apiClient.get<{
        results: AdminOrder[];
        total: number;
        page: number;
      }>("/admin/orders/", { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Verification Requests
  getVerificationRequests: async (params?: {
    status?: "pending" | "approved" | "rejected";
    page?: number;
  }): Promise<AdminPaginatedResponse<VerificationRequest>> => {
    try {
      const response = await apiClient.get<AdminPaginatedResponse<VerificationRequest>>("/admin/verifications/", { params });
      return response.data;
    } catch(error) {
      throw handleApiError(error)
    }
  },

  handleVerificationRequest: async (
    requestId: number,
    action: "approve" | "reject",
    reason?: string
  ): Promise<AdminMessageResponse> => {
    try {
      const response = await apiClient.post<AdminMessageResponse>(
        `/admin/verifications/${requestId}/${action}/`,
        { reason }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Reports Management
  getReports: async (params?: {
    type?: "user" | "product" | "review";
    status?: "pending" | "resolved";
    page?: number;
  }): Promise<AdminPaginatedResponse<AdminReport>> => {
    try {
      const response = await apiClient.get<AdminPaginatedResponse<AdminReport>>("/admin/reports/", { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  handleReport: async (
    reportId: number,
    action: "resolve" | "dismiss",
    notes?: string
  ): Promise<AdminMessageResponse> => {
    try {
      const response = await apiClient.post<AdminMessageResponse>(
        `/admin/reports/${reportId}/${action}/`,
        { notes }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // System Settings
  getSystemSettings: async (): Promise<SystemSettings> => {
    try {
      const response = await apiClient.get<SystemSettings>("/admin/settings/");
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  updateSystemSettings: async (settings: {
    maintenance_mode?: boolean;
    registration_enabled?: boolean;
    max_file_size?: number;
    allowed_file_types?: string[];
    notification_settings?: Record<string, boolean>;
  }): Promise<SystemSettings> => {
    try {
      const response = await apiClient.put<SystemSettings>("/admin/settings/", settings);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Audit Logs
  getAuditLogs: async (params?: {
    user_id?: number;
    action?: string;
    start_date?: string;
    end_date?: string;
    page?: number;
  }): Promise<AdminPaginatedResponse<AdminAuditLogEntry>> => {
    try {
      const response = await apiClient.get<AdminPaginatedResponse<AdminAuditLogEntry>>("/admin/audit-logs/", { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Analytics
  getAnalytics: async (params: {
    metric: "users" | "orders" | "revenue" | "products";
    period: "day" | "week" | "month" | "year";
    start_date?: string;
    end_date?: string;
  }): Promise<AdminAnalytics> => {
    try {
      const response = await apiClient.get<AdminAnalytics>("/admin/analytics/", { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // System Health
  getSystemHealth: async (): Promise<AdminSystemHealth> => {
    try {
      const response = await apiClient.get<AdminSystemHealth>("/admin/system/health/");
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Backup Management
  createBackup: async (): Promise<CreateBackupResponse> => {
    try {
      const response = await apiClient.post<CreateBackupResponse>("/admin/system/backup/");
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  restoreBackup: async (backupId: string): Promise<RestoreBackupResponse> => {
    try {
      const response = await apiClient.post<RestoreBackupResponse>(`/admin/system/restore/${backupId}/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },
};