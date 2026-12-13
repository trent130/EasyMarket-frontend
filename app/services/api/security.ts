import { 
    SecurityLog, 
    SecuritySettings 
} from '@/types/security';
import { AuthTokens, ForgotPasswordResponse, TwoFactorVerifyResponse } from '@/types/api';
import { UserSettings } from '@/types/common';
import apiClient, { getRefreshToken } from '@/services/api-client';

export const securityApi = {
    // Security Settings
    getSecuritySettings: (settings?: Partial<SecuritySettings>): Promise<SecuritySettings> =>
        apiClient.get<SecuritySettings>('/users/auth/settings/', { params: settings }).then(response => response.data),

    updateSecuritySettings: (settings: Partial<SecuritySettings>): Promise<UserSettings> =>
        apiClient.patch<UserSettings>('/users/auth/settings/', settings).then(response => response.data),

    // Activity Logging
    getActivityLogs: (params?: {
        startDate?: string;
        endDate?: string;
        type?: string;
        page?: number;
        pageSize?: number;
    }): Promise<SecurityLog[]> =>
        apiClient.get<SecurityLog[]>('/admin/audit-logs/', { params }).then(response => response.data),

    // Password Management
    changePassword: (currentPassword: string, newPassword: string): Promise<AuthTokens> =>
        apiClient.patch<AuthTokens>('/users/auth/change-password/', { current_password: currentPassword, new_password: newPassword }).then(response => response.data),

    setupSecurityQuestions: (questions: Array<{ question: string; answer: string }>): Promise<{ message: string; count: number }> =>
        apiClient.post<{ message: string; count: number }>('/users/auth/security-questions/', { securityQuestions: questions }).then(response => response.data),

    // Device Management
    getTrustedDevices: (): Promise<Array<{
        id: string;
        name: string;
        lastUsed: string;
        browser: string;
        os: string;
        isCurrent: boolean;
    }>> =>
        // Stub: the trusted-devices endpoint is not implemented yet.
        Promise.resolve([]),

    removeTrustedDevice: (_deviceId: string): Promise<void> =>
        // Stub: the trusted-devices endpoint is not implemented yet.
        Promise.resolve(),

    // Session Management
    getActiveSessions: (): Promise<Array<{
        id: string;
        ip_address: string;
        device: string;
        last_active: string;
        created_at: string;
        is_current: boolean;
    }>> =>
        apiClient.get<Array<{
            id: string;
            ip_address: string;
            device: string;
            last_active: string;
            created_at: string;
            is_current: boolean;
        }>>('/users/auth/sessions/').then(response => response.data),

    terminateSession: (sessionId: string): Promise<{ message: string }> =>
        apiClient.delete<{ message: string }>(`/users/auth/sessions/${sessionId}/`).then(response => response.data),

    terminateAllOtherSessions: (): Promise<{ message: string }> => {
        const refresh = getRefreshToken();
        return apiClient
            .delete<{ message: string }>(
                '/users/auth/sessions/',
                refresh ? { headers: { 'X-Refresh-Token': refresh } } : undefined
            )
            .then(response => response.data);
    },

    // Login Verification
    requestLoginVerification: (email: string): Promise<ForgotPasswordResponse> =>
        apiClient.post<ForgotPasswordResponse>('/users/auth/forgot-password/', { email }).then(response => response.data),

    verifyLoginCode: (_email: string, code: string): Promise<TwoFactorVerifyResponse> =>
        apiClient.post<TwoFactorVerifyResponse>('/users/auth/2fa/validate/', { code }).then(response => response.data)
};

export type SecurityApi = typeof securityApi;

// Note: The following URLs are not implemented in the backend, so this is a work in progress.
// TODO: review the error handling of these apis
