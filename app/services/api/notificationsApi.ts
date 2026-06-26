// Notifications backend is not yet implemented.
// All methods are stubbed to return empty data so the UI does not crash.

export const notificationsApi = {
    getNotifications(params?: any) {
        return Promise.resolve({ data: { results: [], count: 0 } });
    },

    markAsRead(id: number) {
        return Promise.resolve({ data: {} });
    },

    markAllAsRead() {
        return Promise.resolve({ data: {} });
    },

    deleteNotification(id: number) {
        return Promise.resolve({ data: {} });
    },
};

export type NotificationsApi = typeof notificationsApi;
