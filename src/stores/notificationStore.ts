import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Account, NotificationSettings } from '../types';

export type NotificationType = 'reminder' | 'security' | 'success';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: number; // epoch ms
  type: NotificationType;
  read: boolean;
  accountId?: string;
  categoryKey?: string; // used for updating/deduplicating rotation reminders (e.g. `rotation-${accountId}`)
}

const STORAGE_KEY = '@passman_notifications_v1';

export function formatIndonesianRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diffMs = now - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 45) {
    return 'Baru saja';
  }
  if (diffMin < 60) {
    return `${Math.max(1, diffMin)} menit yang lalu`;
  }

  const date = new Date(timestamp);
  const nowDate = new Date(now);

  const isToday =
    date.getDate() === nowDate.getDate() &&
    date.getMonth() === nowDate.getMonth() &&
    date.getFullYear() === nowDate.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const hoursStr = String(date.getHours()).padStart(2, '0');
  const minutesStr = String(date.getMinutes()).padStart(2, '0');
  const timeStr = `${hoursStr}:${minutesStr}`;

  if (isToday) {
    return `Hari ini, ${timeStr}`;
  }
  if (isYesterday) {
    return `Kemarin, ${timeStr}`;
  }
  if (diffDay < 7) {
    return `${diffDay} hari yang lalu`;
  }

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();

  return `${day} ${month} ${year}, ${timeStr}`;
}

interface NotificationState {
  notifications: AppNotification[];
  isLoading: boolean;
  unreadCount: number;
  loadNotifications: () => Promise<void>;
  addNotification: (item: {
    title: string;
    message: string;
    type: NotificationType;
    accountId?: string;
    categoryKey?: string;
    timestamp?: number;
    read?: boolean;
  }) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
  syncAccountNotifications: (accounts: Account[], settings?: NotificationSettings) => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  isLoading: true,
  unreadCount: 0,

  loadNotifications: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: AppNotification[] = JSON.parse(stored);
        const unread = parsed.filter((n) => !n.read).length;
        set({ notifications: parsed, unreadCount: unread, isLoading: false });
      } else {
        // Initial setup jika belum ada
        const initialList: AppNotification[] = [
          {
            id: `notif-${Date.now()}-1`,
            title: 'Brankas Passman Terenkripsi',
            message: 'Sistem penyimpanan lokal aktif. Seluruh kata sandi Anda terenkripsi aman di perangkat.',
            timestamp: Date.now() - 30 * 60 * 1000, // 30 menit lalu
            type: 'security',
            read: true,
          },
        ];
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initialList));
        set({ notifications: initialList, unreadCount: 0, isLoading: false });
      }
    } catch {
      set({ notifications: [], unreadCount: 0, isLoading: false });
    }
  },

  addNotification: async (item) => {
    const now = Date.now();
    const newNotif: AppNotification = {
      id: `notif-${now}-${Math.random().toString(36).substring(2, 6)}`,
      title: item.title,
      message: item.message,
      timestamp: item.timestamp || now,
      type: item.type,
      read: item.read ?? false,
      accountId: item.accountId,
      categoryKey: item.categoryKey,
    };

    let updatedList = [...get().notifications];

    // Jika ada categoryKey (misal rotasi), replace jika sudah ada
    if (item.categoryKey) {
      const existingIdx = updatedList.findIndex((n) => n.categoryKey === item.categoryKey);
      if (existingIdx !== -1) {
        const existing = updatedList[existingIdx];
        // Pertahankan read status jika pesannya sama
        const keepRead = existing.message === item.message ? existing.read : false;
        updatedList[existingIdx] = {
          ...newNotif,
          id: existing.id,
          read: keepRead,
        };
      } else {
        updatedList.unshift(newNotif);
      }
    } else {
      updatedList.unshift(newNotif);
    }

    // Batasi maksimum 100 notifikasi riwayat
    if (updatedList.length > 100) {
      updatedList = updatedList.slice(0, 100);
    }

    const unread = updatedList.filter((n) => !n.read).length;
    set({ notifications: updatedList, unreadCount: unread });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
  },

  markAsRead: async (id: string) => {
    const updated = get().notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    const unread = updated.filter((n) => !n.read).length;
    set({ notifications: updated, unreadCount: unread });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  markAllRead: async () => {
    const updated = get().notifications.map((n) => ({ ...n, read: true }));
    set({ notifications: updated, unreadCount: 0 });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  deleteNotification: async (id: string) => {
    const updated = get().notifications.filter((n) => n.id !== id);
    const unread = updated.filter((n) => !n.read).length;
    set({ notifications: updated, unreadCount: unread });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  clearAll: async () => {
    set({ notifications: [], unreadCount: 0 });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  },

  syncAccountNotifications: async (accounts: Account[], settings?: NotificationSettings) => {
    // Jika notifikasi dimatikan oleh user di settings
    if (settings && !settings.enabled) {
      return;
    }

    const advanceDays = settings?.advanceDays ?? 3;
    const alertOverdue = settings?.alertOverdue ?? true;
    const hideAccountNames = settings?.hideAccountNames ?? false;

    let currentList = [...get().notifications];
    let changed = false;

    // Periksa setiap akun di brankas
    for (const account of accounts) {
      const categoryKey = `rotation-${account.id}`;
      const existingIdx = currentList.findIndex((n) => n.categoryKey === categoryKey);

      if (!account.reminderIntervalDays) {
        // Akun tidak menyetel pengingat rotasi: jika sebelumnya ada peringatan, hapus
        if (existingIdx !== -1) {
          currentList.splice(existingIdx, 1);
          changed = true;
        }
        continue;
      }

      const lastRotated = new Date(account.lastRotatedAt).getTime();
      const intervalMs = account.reminderIntervalDays * 24 * 60 * 60 * 1000;
      const dueDate = lastRotated + intervalMs;
      const now = Date.now();
      const daysLeft = Math.ceil((dueDate - now) / (24 * 60 * 60 * 1000));

      const accountDisplayName = hideAccountNames ? 'Akun Brankas' : account.name;

      if (daysLeft < 0) {
        // Terlambat / Overdue
        if (alertOverdue) {
          const daysOverdue = Math.abs(daysLeft);
          const title = 'Peringatan Jatuh Tempo';
          const message = `Kata sandi ${accountDisplayName} telah jatuh tempo rotasi (terlambat ${daysOverdue} hari). Disarankan untuk segera memperbarui demi keamanan.`;

          if (existingIdx !== -1) {
            const existing = currentList[existingIdx];
            if (existing.message !== message) {
              currentList[existingIdx] = {
                ...existing,
                title,
                message,
                timestamp: now,
                read: false, // pesan terlambat bertambah -> tandai belum dibaca
              };
              changed = true;
            }
          } else {
            currentList.unshift({
              id: `notif-${now}-${Math.random().toString(36).substring(2, 6)}`,
              title,
              message,
              timestamp: now,
              type: 'reminder',
              read: false,
              accountId: account.id,
              categoryKey,
            });
            changed = true;
          }
        }
      } else if (daysLeft === 0) {
        // Jatuh tempo hari ini
        const title = 'Peringatan Jatuh Tempo';
        const message = `Kata sandi ${accountDisplayName} jatuh tempo rotasi hari ini (siklus ${account.reminderIntervalDays} hari). Disarankan untuk memperbarui sekarang.`;

        if (existingIdx !== -1) {
          const existing = currentList[existingIdx];
          if (existing.message !== message) {
            currentList[existingIdx] = {
              ...existing,
              title,
              message,
              timestamp: now,
              read: false,
            };
            changed = true;
          }
        } else {
          currentList.unshift({
            id: `notif-${now}-${Math.random().toString(36).substring(2, 6)}`,
            title,
            message,
            timestamp: now,
            type: 'reminder',
            read: false,
            accountId: account.id,
            categoryKey,
          });
          changed = true;
        }
      } else if (daysLeft <= advanceDays) {
        // Mendekati batas rotasi
        const title = 'Pengingat Rotasi Sandi';
        const message = `Kata sandi ${accountDisplayName} mendekati batas rotasi (${daysLeft} hari lagi). Disarankan untuk segera memperbarui.`;

        if (existingIdx !== -1) {
          const existing = currentList[existingIdx];
          if (existing.message !== message) {
            currentList[existingIdx] = {
              ...existing,
              title,
              message,
              timestamp: now,
              read: false,
            };
            changed = true;
          }
        } else {
          currentList.unshift({
            id: `notif-${now}-${Math.random().toString(36).substring(2, 6)}`,
            title,
            message,
            timestamp: now,
            type: 'reminder',
            read: false,
            accountId: account.id,
            categoryKey,
          });
          changed = true;
        }
      } else {
        // Sandi masih jauh dari jatuh tempo (sudah dirotasi atau aman)
        // Jika ada peringatan jatuh tempo sebelumnya untuk akun ini, hapus otomatis!
        if (existingIdx !== -1) {
          currentList.splice(existingIdx, 1);
          changed = true;
        }
      }
    }

    // Bersihkan juga notifikasi rotasi untuk akun yang sudah dihapus dari vault
    const accountIdSet = new Set(accounts.map((a) => a.id));
    const cleanedList = currentList.filter((n) => {
      if (n.categoryKey?.startsWith('rotation-') && n.accountId) {
        return accountIdSet.has(n.accountId);
      }
      return true;
    });

    if (cleanedList.length !== currentList.length) {
      currentList = cleanedList;
      changed = true;
    }

    if (changed) {
      const unread = currentList.filter((n) => !n.read).length;
      set({ notifications: currentList, unreadCount: unread });
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(currentList));
    }
  },
}));
