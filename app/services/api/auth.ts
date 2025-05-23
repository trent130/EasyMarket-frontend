import { SecurityQuestion } from '@/types/security';
import apiClient, { 
  STORAGE_KEYS, 
  clearAuthData, 
  setAuthToken 
} from '@/services/api-client';
import { API_CONFIG } from './config';
import { 
  AuthResponse,
  AuthTokens, 
  LoginCredentials, 
  RegisterData, 
  Session, 
  TwoFactorAuthResponse, 
  TwoFactorStatusResponse, 
  TwoFactorVerifyResponse, 
  User 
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
      const response = await apiClient.post<TwoFactorAuthResponse>('/users/auth/2fa/enable/');
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  verify: async (token: string, secret: string): Promise<TwoFactorVerifyResponse> => {
    try {
      const response = await apiClient.post('/users/auth/2fa/verify/', {
        secret,
        token
      });
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },


  getStatus: async (): Promise<TwoFactorStatusResponse> => {
    try {
      const response = await apiClient.get<TwoFactorStatusResponse>('/users/auth/2fa/status/');
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  disable: async (token: string): Promise<TwoFactorVerifyResponse> => {
    try {
      const response = await apiClient.post<TwoFactorVerifyResponse>('/users/auth/2fa/disable/', { token });
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  validateToken: async (token: string): Promise<TwoFactorVerifyResponse> => {
    try {
      const response = await apiClient.post<TwoFactorVerifyResponse>('/users/auth/2fa/validate/', { token });
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  regenerateBackupCodes: async (): Promise<any> => {
    try {
      const response = await apiClient.post('/users/auth/2fa/regenerate/');
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  }
};

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthTokens> => {
    try {
      // Try different possible login endpoints
      let response;
      try {
        // First try the endpoint from the Django URLs
        response = await apiClient.post<AuthTokens>('/users/auth/signin/', credentials);
      } catch (err: any) {
        if (err.response?.status === 404) {
          // Try alternative endpoint
          response = await apiClient.post<AuthResponse>(API_CONFIG.ENDPOINTS.AUTH.TOKEN, credentials);
        } else {
          throw err;
        }
      }

      const data = response.data;

      // Validate response
      if (!data?.token && !data?.access) {
        throw new Error('Invalid authentication response from server');
      }

      // Store tokens securely
      const token = data.token || data.access;
      const refreshToken = data.refreshToken || data.refresh;

      if (token) {
        setAuthToken(token);
      }

      if (refreshToken) {
        localStorage.setItem(STORAGE_KEYS.TOKEN, refreshToken);
      }

      return data;
    } catch (error) {
      console.error('Login API error:', error);
      return handleApiError(error);
    }
  },


  register: async (data: RegisterData): Promise<AuthResponse> => {
    try {
      const response = await apiClient.post<AuthResponse>(API_CONFIG.ENDPOINTS.AUTH.REGISTER, data);
      console.log("Register payload:", data)
      return {
        ...response.data,
        token: response.data.token,
      };
    } catch (error) {
      throw handleApiError(error);
    }
  },

  refreshToken: async (refreshToken: string): Promise<AuthTokens> => {
    try {
      const response = await apiClient.post<AuthTokens>(API_CONFIG.ENDPOINTS.AUTH.REFRESH, {
        refresh: refreshToken
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  verifyToken: async (token: string): Promise<{ valid: boolean }> => {
    try {
      // There's no explicit token verify endpoint in the URLs, so we'll use a profile endpoint
      // to check if the token is valid
      await apiClient.get('/users/profile/');
      return { valid: true };
    } catch (error) {
      return { valid: false };
    }
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT);
    } catch (error) {
      throw handleApiError(error);
    } finally {
      // Always clear auth data regardless of API success
      clearAuthData();
    }
  },

  getCurrentUser: async (): Promise<AuthResponse['user']> => {
    try {
      const response = await apiClient.get<AuthResponse['user']>(API_CONFIG.ENDPOINTS.AUTH.ME);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  checkSecurityQuestions: async (): Promise<{ hasSecurityQuestions: boolean }> => {
    try {
      const response = await apiClient.get('/auth/security-questions');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getProfile: async (): Promise<User> => {
    try {
      // Try the correct profile endpoint from the Django URLs
      try {
        const response = await apiClient.get('/users/profile/');
        return response.data;
      } catch (err: any) {
        if (err.response?.status === 404) {
          // Try alternative endpoint
          const altResponse = await apiClient.get('/users/profile/me/');
          return altResponse.data;
        }
        throw err;
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      // Return a minimal user object based on stored data
      if (typeof window !== 'undefined') {
        const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
        if (storedUser) {
          try {
            return JSON.parse(storedUser);
          } catch (e) {
            console.error('Failed to parse stored user data:', e);
          }
        }
      }
      return handleApiError(error);
    }
  },


  setSecurityQuestions: async (questions: SecurityQuestion[]): Promise<void> => {
    try {
      await apiClient.post('/auth/security-questions', { securityQuestions: questions });
    } catch (error) {
      throw handleApiError(error)
    }
  },

  verifySecurityQuestions: async (answers: SecurityQuestion[]): Promise<boolean> => {
    try {
      const response = await apiClient.post('/auth/security-questions/verify', { answers });
      return response.data.verified;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getSessions: async (): Promise<Session[]> => {
    try {
      const response = await apiClient.get('/auth/sessions');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  terminateSession: async (sessionId: string): Promise<void> => {
    try {
      await apiClient.delete(`/auth/sessions/${sessionId}`);
    } catch (error) {
      throw handleApiError(error)
    }
  },

  terminateAllSessions: async (): Promise<void> => {
    try {
      await apiClient.delete('/auth/sessions');
    } catch (error) {
      throw handleApiError(error)
    }
  },

  updateProfile: async (userData: Partial<User>): Promise<AuthResponse['user']> => {
    try {
      const formData = new FormData();

      // Handle file upload for avatar
      if (userData.image) {
        formData.append('avatar', userData.image);
      }

      // Handle other profile data
      Object.entries(userData).forEach(([key, value]) => {
        if (key !== 'avatar' && value !== undefined) {
          if (typeof value === 'object') {
            formData.append(key, JSON.stringify(value));
          } else {
            formData.append(key, value.toString());
          }
        }
      });

      const response = await apiClient.patch<AuthResponse['user']>(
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

  changePassword: async (data: { current_password: string; new_password: string }): Promise<void> => {
    try {
      await apiClient.post('/users/auth/change-password/', data);
    } catch (error) {
      return handleApiError(error);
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
      return handleApiError(error);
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