import { SecurityQuestion } from '@/types/security';
import apiClient, { 
  STORAGE_KEYS, 
  clearAuthData, 
  setAuthToken 
} from '@/services/api-client';
import { API_CONFIG } from './config';
import type { 
  AuthResponse,
  AuthTokens, 
  LoginCredentials, 
  RegisterData, 
  Session, 
  TwoFactorAuthResponse, 
  TwoFactorStatusResponse, 
  TwoFactorVerifyResponse, 
  User,
  AdminUser, 
  UserImage
} from '@/types/api';
import { handleApiError } from '@/utils/errorHandling';
import { 
  UpdatePreferencesData, 
  UpdateSettingsData, 
  UserSettings 
} from '@/types/common';


export const twoFactorApi = {
  enable: async (): Promise<TwoFactorAuthResponse> => {
    try {
      const response = await apiClient.post<TwoFactorAuthResponse>('/users/enable-2fa/');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  verify: async (token: string, secret: string): Promise<TwoFactorVerifyResponse> => {
    try {
      const response = await apiClient.post('/users/verify-2fa/', {
        secret,
        token
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  getStatus: async (): Promise<TwoFactorStatusResponse> => {
    try {
      const response = await apiClient.get<TwoFactorStatusResponse>('/users/2fa-status/');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  disable: async (token: string): Promise<TwoFactorVerifyResponse> => {
    try {
      const response = await apiClient.post<TwoFactorVerifyResponse>('/users/disable-2fa/', { token });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  validateToken: async (token: string): Promise<TwoFactorVerifyResponse> => {
    try {
      const response = await apiClient.post<TwoFactorVerifyResponse>('/users/validate-2fa/', { token });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  regenerateBackupCodes: async (): Promise<any> => {
    try {
      const response = await apiClient.post('/users/regenerate-2-fa/');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
};

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthTokens> => {
    try {
      console.log('Making login request with:', {
        url: '/users/signin/',
        credentials: { ...credentials, password: '[REDACTED]' }
      });

      const response = await apiClient.post<AuthTokens>(
        '/users/signin/',
        credentials,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('Login response status:', response.status);
      const { data } = response;

      if (!data) {
        console.error('No data received from login response');
        throw new Error('Invalid response from server');
      }

      console.log('Login response data:', {
        ...data,
        access: data.access ? '[TOKEN]' : undefined,
        refresh: data.refresh ? '[TOKEN]' : undefined
      });

      const token = data.access;
      if (token) {
        setAuthToken(token);
        localStorage.setItem(STORAGE_KEYS.TOKEN, token);
        if (data.refresh) {
          // Store refresh token in memory only for security
          apiClient.defaults.headers.common['X-Refresh-Token'] = data.refresh;
        }
      } else {
        console.error('No access token in response');
        throw new Error('No access token received');
      }

      return data;
    } catch (error: any) {
      console.error('Login error:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });

      // Handle specific backend error messages
      if (error.response?.data?.error) {
        throw new Error(error.response.data.error);
      }

      throw handleApiError(error);
    }
  },


  register: async (data: RegisterData): Promise<AuthResponse> => {
    try {
      const response = await apiClient.post<AuthResponse>(
        '/users/signup/', 
        data
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  refreshToken: async (refreshToken: string): Promise<AuthTokens> => {
    try {
      const response = await apiClient.post<AuthTokens>(
        '/users/token/refresh/', 
        { refresh: refreshToken}
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  verifyToken: async (refreshToken: string): Promise<AuthTokens> => {
    try {
      const response =  await apiClient.post<AuthTokens>(
        '/users/token/refresh/',
        { refresh: refreshToken }
      );
  
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  verifyEmail: async (token: string): Promise<void> => {
    try {
      await apiClient.post('/users/verify-email/', { token });
    } catch (error) {
      throw handleApiError(error);
    }
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/users/logout/');
    } catch (error) {
      throw handleApiError(error);
    } finally {
      // Always clear auth data regardless of API success
      clearAuthData();
    }
  },

  getCurrentUser: async (): Promise<AuthResponse['user']> => {
    try {
      const response = await apiClient.get<AuthResponse['user']>('/users/me/');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  checkSecurityQuestions: async (): Promise<{ hasSecurityQuestions: boolean }> => {
    try {
      const response = await apiClient.get('/users/auth/security-questions');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getProfile: async (): Promise<User> => {
    try {
      const response = await apiClient.get<User>(API_CONFIG.ENDPOINTS.AUTH.ME);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },


  setSecurityQuestions: async (questions: SecurityQuestion[]): Promise<void> => {
    try {
      await apiClient.post('/users/auth/security-questions', { securityQuestions: questions });
    } catch (error) {
      throw handleApiError(error)
    }
  },

  verifySecurityQuestions: async (answers: SecurityQuestion[]): Promise<boolean> => {
    try {
      const response = await apiClient.post('/users/auth/security-questions/verify', { answers });
      return response.data.verified;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getSessions: async (): Promise<Session[]> => {
    try {
      const response = await apiClient.get('/users/auth/sessions');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  terminateSession: async (sessionId: string): Promise<void> => {
    try {
      await apiClient.delete(`/users/auth/sessions/${sessionId}`);
    } catch (error) {
      throw handleApiError(error)
    }
  },

  terminateAllSessions: async (): Promise<void> => {
    try {
      await apiClient.delete('/users/auth/sessions');
    } catch (error) {
      throw handleApiError(error)
    }
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    try {
      const formData = new FormData();
      
      // Handle file upload for avatar
      const image = data.image as UserImage;
      if (image?.file) {
        formData.append('avatar', image.file);
      }

      // Add other fields
      Object.entries(data).forEach(([key, value]) => {
        if (key !== 'image' && value !== undefined) {
          formData.append(key, String(value));
        }
      });

      const response = await apiClient.patch<User>(
        API_CONFIG.ENDPOINTS.AUTH.ME,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  updatePreferences: async (data: UpdatePreferencesData): Promise<AuthResponse['user']> => {
    try {
      const response = await apiClient.patch<AuthResponse['user']>(
        `${API_CONFIG.ENDPOINTS.AUTH.ME}preferences/`,
        data
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    try {
      await apiClient.post('/users/auth/change-password/', {
        current_password: currentPassword,
        new_password: newPassword
      });
    } catch (error) {
      throw handleApiError(error);
    }
  },

  deleteAccount: async (password: string): Promise<void> => {
    try {
      await apiClient.delete(API_CONFIG.ENDPOINTS.AUTH.ME, {
        data: { password }
      });
    } catch (error) {
      throw handleApiError(error);
    }
  },

  requestPasswordReset: async (email: string): Promise<void> => {
    try {
      await apiClient.post('/users/auth/password-reset/', { email });
    } catch (error) {
      throw handleApiError(error);
    }
  },

  resetPassword: async (token: string, password: string): Promise<any> => {
    try {
      await apiClient.post('/users/auth/password-reset/confirm/', {
        token,
        password
      });
    } catch (error) {
      throw handleApiError(error);
    }
  },

  forgotPassword: async (email: string): Promise<any> => {
    try {
      const response = await apiClient.post('/users/forgot_password/', { email });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  resetPassword: async (token: string, password: string): Promise<any> => {
    try {
      const response = await apiClient.post('/users/reset_password/', {
        token,
        password
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  resendVerification: async (): Promise<void> => {
    try {
      await apiClient.post('/users/auth/resend-verification/');
    } catch (error) {
      throw handleApiError(error);
    }
  },

  getSettings: async (): Promise<UserSettings> => {
    try {
      const response = await apiClient.get<UserSettings>(`${API_CONFIG.ENDPOINTS.AUTH.ME}settings/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  getUsers: async (): Promise<{ data: AdminUser[] }> => {
    try {
      const response = await apiClient.get<{ data: AdminUser[] }>('/admin/users/');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }, 

  updateSettings: async (data: UpdateSettingsData): Promise<UserSettings> => {
    try {
      const formData = new FormData();

      // Handle file upload for avatar
      if (data.avatar) {
        formData.append('avatar', data.avatar);
      }

      // Handle other settings data
      Object.entries(data).forEach(([key, value]) => {
        if (key !== 'avatar' && value !== undefined) {
          if (typeof value === 'object') {
            formData.append(key, JSON.stringify(value));
          } else {
            formData.append(key, value.toString());
          }
        }
      });

      const response = await apiClient.patch<UserSettings>(
        `${API_CONFIG.ENDPOINTS.AUTH.ME}/settings/`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
};


//TODO: implement the following
/*
  * Verify token endpoint in the backend
  * look at the login and see what is not happening
  * intergrate the fetch wrapper to all the url endpoints
  * also the rate limiter but from the backend
  * 
*/