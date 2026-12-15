// Simplified Auth API using unified service
import { authApi, twoFactorApi } from './unified';
import { SecurityQuestion } from '@/types/security';
import {
  AuthResponse,
  AuthTokens,
  ForgotPasswordResponse,
  LoginCredentials,
  RegisterData,
  User,
} from '@/types/api';
import { handleApiError } from '@/utils/errorHandling';
import { UpdateSettingsData, UserSettings } from '@/types/common';
import apiClient, { 
  beginAuthSession,
  clearAuthData, 
  ensureRefreshedAccessToken,
  getAccessToken,
  getRefreshToken,
  setAuthToken,
  setRefreshToken,
} from '@/services/api-client';

// Re-export 2FA API from unified service
export { twoFactorApi };

/**
 * Returns the backend `error` field from an axios-style rejection, or
 * undefined when the error has no such payload.
 */
const getResponseError = (error: unknown): unknown => {
  if (typeof error !== 'object' || error === null || !('response' in error)) {
    return undefined;
  }
  const response = (error as { response?: { data?: { error?: unknown } } }).response;
  return response?.data?.error;
};

/**
 * The access token lives in memory only, so after a reload there is just a
 * refresh token. Exchange it before calling endpoints that require a session;
 * otherwise /me is sent without an Authorization header and always 401s first.
 *
 * This goes through the api-client's single-flight refresh (the same promise
 * the 401 interceptor awaits) so a concurrent private request cannot redeem
 * the rotating refresh token a second time and invalidate the session.
 */
const ensureSessionAccessToken = async (): Promise<void> => {
  if (!getAccessToken() && getRefreshToken()) {
    await ensureRefreshedAccessToken();
  }

  if (!getAccessToken()) {
    // No usable token: never send /me unauthenticated. A definitive refresh
    // failure has already cleared the session, and this non-auth error keeps
    // AuthContext's handling of real 401s from /me unchanged.
    throw new Error('Unable to refresh the authentication token');
  }
};

// Simplified auth API service
export const authApiService = {
  // Authentication
  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    try {
      const response = await authApi.login({
        username: credentials.username_or_email,
        password: credentials.password
      });

      // The backend pauses the login when 2FA is enabled: no tokens are issued
      // yet, only a short-lived challenge token.
      if (response.requires_2fa || response.requires2FA) {
        return response;
      }

      const token = response.access;
      if (!token) {
        throw new Error('No access token received');
      }

      // A new login supersedes any refresh that is still in flight.
      beginAuthSession();
      setAuthToken(token);
      // Always overwrite: a previous session's refresh token must not survive
      // when the response does not include a new one.
      setRefreshToken(response.refresh ?? null);

      return response;
    } catch (error) {
      const backendError = getResponseError(error);
      if (backendError) {
        throw new Error(String(backendError));
      }

      throw handleApiError(error);
    }
  },

  /**
   * Exchange the login challenge token plus a TOTP/backup code for real tokens.
   */
  async verify2FA(challengeToken: string, token: string): Promise<AuthTokens> {
    try {
      const response: AuthTokens = await twoFactorApi.challenge(challengeToken, token);

      if (!response.access) {
        throw new Error('No access token received');
      }

      // A completed challenge supersedes any refresh that is still in flight.
      beginAuthSession();
      setAuthToken(response.access);
      setRefreshToken(response.refresh ?? null);
      return response;
    } catch (error) {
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
      await ensureSessionAccessToken();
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

  async forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    try {
      const response = await authApi.forgotPassword(email);
      return response;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async resetPassword(token: string, password: string, confirmPassword: string): Promise<{ message: string }> {
    try {
      const response = await authApi.resetPassword(token, password, confirmPassword);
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

  // The backend requires the confirmation field and returns a fresh token pair
  // (it revokes every session after a password change), so return the payload.
  async changePassword(currentPassword: string, newPassword: string, confirmPassword: string): Promise<AuthTokens> {
    try {
      const response = await apiClient.post('/users/auth/change-password/', {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async checkSecurityQuestions(): Promise<{ has_security_questions: boolean; questions: Array<{ id: string; question: string }> }> {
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

  async getSessions(): Promise<Array<{ id: string; ip_address: string; device: string; last_active: string; created_at: string; is_current: boolean }>> {
    try {
      // The backend identifies the caller's session from this header; without
      // it every session looks like someone else's and the UI would offer to
      // terminate the current one. It is sent only for this endpoint.
      const refresh = getRefreshToken();
      const response = await apiClient.get(
        '/users/auth/sessions/',
        refresh ? { headers: { 'X-Refresh-Token': refresh } } : undefined
      );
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
      // The backend needs the caller's refresh token to know which session to
      // keep; without it the request is rejected (users/views.py list_sessions).
      const refresh = getRefreshToken();
      await apiClient.delete(
        '/users/auth/sessions/',
        refresh ? { headers: { 'X-Refresh-Token': refresh } } : undefined
      );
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

};

// Export individual functions for backward compatibility
export const {
  login,
  verify2FA,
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
  checkSecurityQuestions,
  setSecurityQuestions,
  verifySecurityQuestions,
  getSessions,
  terminateSession,
  terminateAllSessions,
  getSettings,
  updateSettings,
} = authApiService;

// Export the service as default
export default authApiService;
