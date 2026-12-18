import apiClient from '@/services/api-client';
import { API_CONFIG } from '../config';
import { toList } from '../pagination';
import { handleApiError } from '@/utils/errorHandling';

export class ChatApiService {
  async getConversations() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.CHAT.CONVERSATIONS);
      return toList<unknown>(response.data);
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getConversation(id: number) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.CHAT.CONVERSATION(id));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getMessages(conversationId: number) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.CHAT.MESSAGES(conversationId));
      return toList<unknown>(response.data);
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async sendMessage(conversationId: number, content: string) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.CHAT.MESSAGES(conversationId), { content });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async markAsRead(conversationId: number) {
    try {
      const response = await apiClient.patch(API_CONFIG.ENDPOINTS.CHAT.READ(conversationId));
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}
