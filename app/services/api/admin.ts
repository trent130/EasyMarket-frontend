import apiClient from "@/services/api-client";
import { Product } from "../../types/product";
import { AdminDashboardData, UserManagementFilters } from '@/types/admin';  // UserManagementData,
import { AxiosResponse } from "axios";
import { Student } from "@/types/common";
import { Orders } from "@/types/orders";
import { handleApiError } from "@/utils/errorHandling";


export const adminApi = {
  // Dashboard Statistics
  getDashboardData: (): Promise<AdminDashboardData> =>
    apiClient.get<AdminDashboardData>('/api/admin/dashboard').then((response: AxiosResponse<AdminDashboardData>) => response.data)
      .then(data => data),

  // User Management
  getUsers: async (filters?: UserManagementFilters): Promise<{
    results: Student[];
    total: number;
    page: number;
    total_pages: number;
  }> => {
    const response = await apiClient.get<{
      results: Student[];
      total: number;
      page: number;
      total_pages: number;
    }>("/admin/users/", { params: filters });
    return response.data;
  },

  updateUserStatus: (userId: number, status: string): Promise<void> =>
    apiClient.put<void>(`/api/admin/users/${userId}/status`, { status }).then(() => { }),

  suspendUser: async (userId: number, reason: string): Promise<any> => {
    const response = await apiClient.post(`/admin/users/${userId}/suspend/`, {
      reason,
    });
    return response.data;
  },

  activateUser: async (userId: number): Promise<any> => {
    const response = await apiClient.post(`/admin/users/${userId}/activate/`);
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
    status?: Orders["status"];
    payment_status?: "pending" | "completed" | "failed";
    start_date?: string;
    end_date?: string;
    page?: number;
  }): Promise<{
    results: Orders[];
    total: number;
    page: number;
  }> => {
    try {
      const response = await apiClient.get<{
        results: Orders[];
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
  }): Promise<any> => {
    try {
      const response = await apiClient.get("/admin/verifications/", { params });
      return response.data;
    } catch(error) {
      throw handleApiError(error)
    }
  },

  handleVerificationRequest: async (
    requestId: number,
    action: "approve" | "reject",
    reason?: string
  ): Promise<any> => {
    try {
      const response = await apiClient.post(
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
  }): Promise<any> => {
    try {
      const response = await apiClient.get("/admin/reports/", { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  handleReport: async (
    reportId: number,
    action: "resolve" | "dismiss",
    notes?: string
  ): Promise<any> => {
    try {
      const response = await apiClient.post(
        `/admin/reports/${reportId}/${action}/`,
        { notes }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // System Settings
  getSystemSettings: async (): Promise<any> => {
    try {
      const response = await apiClient.get("/admin/settings/");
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
  }): Promise<any> => {
    try {
      const response = await apiClient.put("/admin/settings/", settings);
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
  }): Promise<any> => {
    try {
      const response = await apiClient.get("/admin/audit-logs/", { params });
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
  }): Promise<any> => {
    try {
      const response = await apiClient.get("/admin/analytics/", { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // System Health
  getSystemHealth: async (): Promise<any> => {
    try {
      const response = await apiClient.get("/admin/system/health/");
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Backup Management
  createBackup: async (): Promise<any> => {
    try {
      const response = await apiClient.post("/admin/system/backup/");
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  restoreBackup: async (backupId: string): Promise<any> => {
    try {
      const response = await apiClient.post(`/admin/system/restore/${backupId}/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },
};