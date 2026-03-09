import { create } from 'zustand';
import type { AppNotification, NotificationType } from '../models';

interface NotificationStore {
  notifications: AppNotification[];
  addNotification: (type: NotificationType, message: string, shiftId?: string, employeeId?: string) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  getUnreadCount: () => number;
}

export const useNotificationStore = create<NotificationStore>()((set, get) => ({
  notifications: [],
  addNotification: (type, message, shiftId, employeeId) =>
    set((state) => ({
      notifications: [
        {
          id: crypto.randomUUID(),
          type,
          message,
          timestamp: new Date().toISOString(),
          read: false,
          shiftId,
          employeeId,
        },
        ...state.notifications,
      ],
    })),
  markRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),
  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
  clearAll: () => set({ notifications: [] }),
  getUnreadCount: () => get().notifications.filter((n) => !n.read).length,
}));
