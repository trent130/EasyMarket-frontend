import { Conversation, Message } from '@/types/message';
import apiClient from '@/services/api-client';
import { handleApiError } from '@/utils/errorHandling';
import { fetchAllPages, toList } from './pagination';

const BASE = '/chat/conversations/';

export const messagesApi = {
  async getConversations(): Promise<Conversation[]> {
    try {
      const response = await apiClient.get<unknown>(BASE);
      return fetchAllPages<Conversation>(
        response.data,
        (url) => apiClient.get(url).then((page) => page.data)
      );
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getConversation(conversationId: number): Promise<Conversation> {
    try {
      const response = await apiClient.get<Conversation>(`${BASE}${conversationId}/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async startConversation(userId: number | string, productId?: number): Promise<Conversation> {
    try {
      const response = await apiClient.post<Conversation>(BASE, {
        user_id: userId,
        ...(productId ? { product_id: productId } : {}),
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getMessages(conversationId: number): Promise<Message[]> {
    try {
      const response = await apiClient.get<unknown>(`${BASE}${conversationId}/messages/`);
      return toList<Message>(response.data);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async sendMessage(conversationId: number, content: string): Promise<Message> {
    try {
      const response = await apiClient.post<Message>(`${BASE}${conversationId}/messages/`, { content });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async markAsRead(conversationId: number): Promise<void> {
    try {
      await apiClient.patch(`${BASE}${conversationId}/read/`);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async deleteConversation(conversationId: number): Promise<void> {
    try {
      await apiClient.delete(`${BASE}${conversationId}/`);
    } catch (error) {
      throw handleApiError(error);
    }
  },
};
