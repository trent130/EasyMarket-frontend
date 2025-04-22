import apiClient from '@/services/api-client';
import { Conversation, Message } from '@/types/message';

export const chatApi = {
    getConversations: (params?: Record<string, string | number>): Promise<Conversation[]> =>
        apiClient.get<Conversation[]>('/api/chat/conversations', { params }).then(response => response.data),

    getMessages: (conversationId: number, params?: Record<string, string | number>): Promise<Message[]> =>
        apiClient.get<Message[]>(`/api/chat/conversations/${conversationId}/messages`, { params }).then(response => response.data),

    sendMessage: async (conversationId: number, content: string, attachments?: File[]): Promise<Message> => {
        const formData = new FormData();
        formData.append('content', content);
        attachments?.forEach(file => formData.append('attachments', file));

        const response = await apiClient.post<Message>(`/api/chat/conversations/${conversationId}/messages`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data' // Set content type to multipart/form-data
            }
        });
        return response.data;
    },

    markAsRead: (conversationId: number): Promise<void> =>
        apiClient.put<void>(`/api/chat/conversations/${conversationId}/read`).then(() => { }),
};

export type ChatApi = typeof chatApi;

// TODO: backend implimentations not sufficient
