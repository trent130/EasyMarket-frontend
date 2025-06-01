import React, { useState, useRef, useEffect } from 'react';
import { Bell, X, Package, CreditCard, AlertTriangle, CheckCircle } from 'lucide-react';
import { notificationsApi } from '@/services/api/notificationsApi';
import { formatDistanceToNow } from 'date-fns';
import { Notification } from '@/types/common';

// Interface for raw notification data from API
interface ApiNotificationResponse {
  id?: number;
  userId?: number;
  user_id?: number;
  type?: string;
  title?: string;
  message?: string;
  content?: string;
  read?: boolean;
  createdAt?: string;
  created_at?: string;
}

export default function NotificationPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      const data = await notificationsApi.getNotifications();
      // Ensure data is an array and has the correct structure
      if (Array.isArray(data)) {
        // Transform API response to match our Notification type if needed
        const transformedNotifications = data.map((item: ApiNotificationResponse): Notification => ({
          id: item.id || 0,
          userId: item.userId || item.user_id || 0,
          type: (item.type as Notification['type']) || 'system',
          title: item.title || 'Notification',
          message: item.message || item.content || '',
          read: item.read || false,
          createdAt: item.createdAt || item.created_at || new Date().toISOString()
        }));
        setNotifications(transformedNotifications);
      } else {
        console.warn('Notifications API returned non-array data:', data);
        setNotifications([]);
      }
    } catch (err) {
      // Log error for debugging but don't show to user
      console.error('Error fetching notifications:', err);
      setNotifications([]);
    } finally {
      setIsLoading(false);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'order':
        return <Package className="h-5 w-5 text-primary" />;
      case 'payment':
        return <CreditCard className="h-5 w-5 text-green-500" />;
      case 'alert':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'message':
        return <Bell className="h-5 w-5 text-primary" />;
      case 'system':
      default:
        return <Bell className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const deleteNotification = async (id: number) => {
    try {
      await notificationsApi.deleteNotification(id);
      setNotifications(notifications.filter(n => n.id !== id));
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  const markAsRead = async (id: number) => {
    try {
      await notificationsApi.markAsRead(id);
      setNotifications(notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      ));
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  return (
    <div className="relative" ref={popupRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary rounded-full transition-colors"
      >
        <Bell className="mr-2 h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center px-2 py-1 bg-destructive text-[10px] font-bold text-destructive-foreground leading-none transform translate-x-1/2 -translate-y-1/2 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-popover rounded-lg shadow-lg ring-1 ring-border z-[100]">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-popover-foreground">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-sm text-primary hover:text-primary/80 transition-colors"
                >
                  Mark all as read
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center text-muted-foreground">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                No notifications
              </div>
            ) : (
              <div className="divide-y divide-border">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer ${!notification.read ? 'bg-primary/10' : ''
                      }`}
                    onClick={() => !notification.read && markAsRead(notification.id)}
                  >
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="ml-3 flex-1">
                        <div className="flex items-start justify-between">
                          <p className="text-sm font-medium text-popover-foreground">
                            {notification.title}
                          </p>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                            className="ml-2 text-muted-foreground hover:text-destructive transition-colors"
                            aria-label="Delete notification"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {notification.message}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground/70">
                          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 border-t border-border">
            <button
              onClick={() => setIsOpen(false)}
              className="w-full px-4 py-2 text-sm text-center text-primary hover:text-primary/80 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}