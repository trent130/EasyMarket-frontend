import { Conversation, Message } from '@/types/message';
import apiClient from '@/services/api-client';
import { API_CONFIG } from './config';
import { handleApiError } from '@/utils/errorHandling';

export const messagesApi = {
  getConversations: async (): Promise<Conversation[]> => {
    try {
      const response = await apiClient.get<Conversation[]>(API_CONFIG.ENDPOINTS.CHAT.CONVERSATIONS);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  getMessages: async (conversationId: number, params?: {
    page?: number;
    limit?: number;
  }): Promise<{
    results: Message[];
    total: number;
    page: number;
  }> => {
    try {
      const response = await apiClient.get<{
        results: Message[];
        total: number;
        page: number;
      }>(`${API_CONFIG.ENDPOINTS.CHAT.MESSAGES}${conversationId}/messages/`, { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  sendMessage: async (conversationId: number, content: string): Promise<Message> => {
    try {
      const response = await apiClient.post<Message>(`${API_CONFIG.ENDPOINTS.CHAT.MESSAGES}${conversationId}/messages/`, {
        content
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  markAsRead: async (conversationId: number): Promise<void> => {
    try {
      await apiClient.post<void>(`${API_CONFIG.ENDPOINTS.CHAT.MESSAGES}${conversationId}/read/`);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  deleteMessage: async (conversationId: number, messageId: number): Promise<void> => {
    try {
      await apiClient.delete<void>(`${API_CONFIG.ENDPOINTS.CHAT.MESSAGES}${conversationId}/messages/${messageId}/`);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  deleteConversation: async (conversationId: number): Promise<void> => {
    try {
      await apiClient.delete<void>(`${API_CONFIG.ENDPOINTS.CHAT.MESSAGES}${conversationId}/`);
    } catch (error) {
      throw handleApiError(error);
    }
  }
};

/**
 * TODO: look at the types here and the integration to avoid repetions between the groupChatAPI, and chatApi and this one messages
 */