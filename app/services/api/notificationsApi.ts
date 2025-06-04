import apiClient from '@/services/api-client';

export const notificationsApi = {
    getNotifications: (params?: Record<string, string | number>): Promise<Notification[]> =>
        apiClient.get<Notification[]>('/notifications', { params })
        .then(response => response.data),

    markAsRead: (id: number): Promise<void> =>
        apiClient.put<void>(`/notifications/${id}/read`)
        .then(() => { }),

    markAllAsRead: (): Promise<void> =>
        apiClient.put<void>('/notifications/mark-all-read')
        .then(() => { }),

    deleteNotification: (id: number): Promise<void> =>
        apiClient.delete<void>(`/notifications/${id}`)
        .then(() => { })
};

export type NotificationsApi = typeof notificationsApi;