// Notifications backend is not yet implemented.
// All methods are stubbed to return empty data so the UI does not crash.

import type { NotificationQueryParams } from '@/types/common';

export const notificationsApi = {
    getNotifications(_params?: NotificationQueryParams) {
        return Promise.resolve({ data: { results: [], count: 0 } });
    },

    markAsRead(_id: number) {
        return Promise.resolve({ data: {} });
    },

    markAllAsRead() {
        return Promise.resolve({ data: {} });
    },

    deleteNotification(_id: number) {
        return Promise.resolve({ data: {} });
    },
};

export type NotificationsApi = typeof notificationsApi;
