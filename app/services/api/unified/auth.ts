import apiClient, { getRefreshToken } from '@/services/api-client';
import { API_CONFIG } from '../config';
import { handleApiError } from '@/utils/errorHandling';
import type { AuthTokens, ForgotPasswordResponse, RegisterData, User } from '@/types/api';
import { ApiService } from './base';

export class AuthApiService extends ApiService<User> {
  constructor() {
    super(API_CONFIG.ENDPOINTS.AUTH.ME);
  }

  async login(credentials: { username: string; password: string }) {
    try {
      const response = await apiClient.post<AuthTokens>(API_CONFIG.ENDPOINTS.AUTH.SIGNIN, {
        username_or_email: credentials.username,
        password: credentials.password,
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async register(data: RegisterData) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.REGISTER, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async logout() {
    try {
      // Send the refresh token only on logout (to blacklist it), never as a
      // default header on every request.
      const refresh = getRefreshToken();
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT, refresh ? { refresh } : {});
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async refreshToken(refreshToken: string) {
    try {
      const response = await apiClient.post<AuthTokens>(API_CONFIG.ENDPOINTS.AUTH.REFRESH, {
        refresh: refreshToken
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getCurrentUser() {
    try {
      const response = await apiClient.get<User>(API_CONFIG.ENDPOINTS.AUTH.ME);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async updateProfile(data: Partial<User>) {
    try {
      const response = await apiClient.patch(API_CONFIG.ENDPOINTS.AUTH.PROFILE, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async forgotPassword(email: string) {
    try {
      const response = await apiClient.post<ForgotPasswordResponse>(API_CONFIG.ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async resetPassword(token: string, password: string, confirmPassword: string) {
    try {
      // The backend requires the confirmation field (users/views.py).
      const response = await apiClient.post<{ message: string }>(API_CONFIG.ENDPOINTS.AUTH.RESET_PASSWORD, {
        token,
        new_password: password,
        confirm_password: confirmPassword
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}
