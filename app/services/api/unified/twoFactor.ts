import apiClient from '@/services/api-client';
import { API_CONFIG } from '../config';
import { handleApiError } from '@/utils/errorHandling';
import type { AuthTokens } from '@/types/api';

export class TwoFactorApiService {
  /**
   * Complete a login that was paused by the backend's 2FA requirement.
   * `token` accepts a TOTP code or a backup code.
   */
  async challenge(challengeToken: string, token: string) {
    try {
      const response = await apiClient.post<AuthTokens>(API_CONFIG.ENDPOINTS.TWO_FA.CHALLENGE, {
        challenge_token: challengeToken,
        token,
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async enable() {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.TWO_FA.ENABLE);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async verify(token: string, secret: string) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.TWO_FA.VERIFY, {
        token,
        secret
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async disable(token: string) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.TWO_FA.DISABLE, { token });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getStatus() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.TWO_FA.STATUS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async validateToken(token: string) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.TWO_FA.VALIDATE, { code: token });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async regenerateBackupCodes() {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.TWO_FA.REGENERATE_BACKUP);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}
