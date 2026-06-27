// Simplified Auth API using unified service
import { authApi, twoFactorApi } from './unified';
import { SecurityQuestion } from '@/types/security';
import { 
  AuthResponse,
  AuthTokens, 
  LoginCredentials, 
  RegisterData, 
  Session, 
  User,
  AdminUser
} from '@/types/api';
import { handleApiError } from '@/utils/errorHandling';
import { 
  UpdatePreferencesData, 
  UpdateSettingsData, 
  UserSettings 
} from '@/types/common';
import apiClient, { 
  STORAGE_KEYS, 
  clearAuthData, 
  setAuthToken 
} from '@/services/api-client';

// Re-export 2FA API from unified service
export { twoFactorApi };

// Simplified auth API service
export const authApiService = {
  // Authentication
  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    try {
      const response = await authApi.login({
        username: credentials.username_or_email,
        password: credentials.password
      });

      const token = response.access;
      if (token) {
        setAuthToken(token);
        localStorage.setItem(STORAGE_KEYS.TOKEN, token);
        if (response.refresh) {
          apiClient.defaults.headers.common['X-Refresh-Token'] = response.refresh;
        }
      } else {
        console.error('No access token in response');
        throw new Error('No access token received');
      }

      return response;
    } catch (error: any) {
      console.error('Login error:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });

      if (error.response?.data?.error) {
        throw new Error(error.response.data.error);
      }

      throw handleApiError(error);
    }
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const response = await authApi.register(data);
      return response;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async logout(): Promise<void> {
    try {
      await authApi.logout();
    } catch (error) {
      throw handleApiError(error);
    } finally {
      clearAuthData();
    }
  },

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      const response = await authApi.refreshToken(refreshToken);
      return response;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getCurrentUser(): Promise<User> {
    try {
      const response = await authApi.getCurrentUser();
      // Backend returns flat User object; support legacy nested {user: ...} shape too
      if (response && typeof response === 'object' && 'user' in response && !('username' in response)) {
        return (response as AuthResponse).user;
      }
      return response as User;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    try {
      const response = await authApi.updateProfile(data);
      return response;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async forgotPassword(email: string): Promise<any> {
    try {
      const response = await authApi.forgotPassword(email);
      return response;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async resetPassword(token: string, password: string): Promise<any> {
    try {
      const response = await authApi.resetPassword(token, password);
      return response;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // Additional auth methods
  async verifyEmail(token: string): Promise<void> {
    try {
      await apiClient.post('/users/auth/verify-email/', { token });
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async resendVerification(): Promise<void> {
    try {
      await apiClient.post('/users/auth/resend-verification/');
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      await apiClient.post('/users/auth/change-password/', {
        current_password: currentPassword,
        new_password: newPassword
      });
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async deleteAccount(password: string): Promise<void> {
    try {
      await apiClient.delete('/users/auth/me/', {
        data: { password }
      });
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async checkSecurityQuestions(): Promise<{ hasSecurityQuestions: boolean }> {
    try {
      const response = await apiClient.get('/users/auth/security-questions/');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async setSecurityQuestions(questions: SecurityQuestion[]): Promise<void> {
    try {
      await apiClient.post('/users/auth/security-questions/', { securityQuestions: questions });
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async verifySecurityQuestions(answers: SecurityQuestion[]): Promise<boolean> {
    try {
      const response = await apiClient.post('/users/auth/security-questions/verify/', { answers });
      return response.data.verified;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getSessions(): Promise<Session[]> {
    try {
      const response = await apiClient.get('/users/auth/sessions/');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async terminateSession(sessionId: string): Promise<void> {
    try {
      await apiClient.delete(`/users/auth/sessions/${sessionId}/`);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async terminateAllSessions(): Promise<void> {
    try {
      await apiClient.delete('/users/auth/sessions/');
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async updatePreferences(data: UpdatePreferencesData): Promise<AuthResponse['user']> {
    try {
      const response = await apiClient.patch('/users/auth/preferences/', data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getSettings(): Promise<UserSettings> {
    try {
      const response = await apiClient.get('/users/auth/settings/');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async updateSettings(data: UpdateSettingsData): Promise<UserSettings> {
    try {
      const formData = new FormData();

      if (data.avatar) {
        formData.append('avatar', data.avatar);
      }

      Object.entries(data).forEach(([key, value]) => {
        if (key !== 'avatar' && value !== undefined) {
          if (typeof value === 'object') {
            formData.append(key, JSON.stringify(value));
          } else {
            formData.append(key, value.toString());
          }
        }
      });

      const response = await apiClient.patch('/users/auth/settings/', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getUsers(): Promise<{ data: AdminUser[] }> {
    try {
      const response = await apiClient.get('/admin/users/');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
};

// Export individual functions for backward compatibility
export const {
  login,
  register,
  logout,
  refreshToken,
  getCurrentUser,
  updateProfile,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  changePassword,
  deleteAccount,
  checkSecurityQuestions,
  setSecurityQuestions,
  verifySecurityQuestions,
  getSessions,
  terminateSession,
  terminateAllSessions,
  updatePreferences,
  getSettings,
  updateSettings,
  getUsers
} = authApiService;

// Export the service as default
export default authApiService;