import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SecuritySettings, NotificationSettings } from '../types';

const SECURITY_STORAGE_KEY = '@passman_settings_security';
const NOTIFICATION_STORAGE_KEY = '@passman_settings_notifications';

const DEFAULT_SECURITY: SecuritySettings = {
  biometricEnabled: true,
  autoLockDuration: 'immediate',
  clipboardTimeout: '30s',
};

const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  enabled: true,
  defaultIntervalDays: 90,
  advanceDays: 3,
  alertOverdue: true,
  scheduledTime: '09:00 AM',
  hideAccountNames: true,
  quietHoursEnabled: true,
  quietStart: '10:00 PM',
  quietEnd: '07:00 AM',
};

interface SettingsState {
  security: SecuritySettings;
  notifications: NotificationSettings;
  loadSettings: () => Promise<void>;
  updateSecurity: (updates: Partial<SecuritySettings>) => Promise<void>;
  updateNotifications: (updates: Partial<NotificationSettings>) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  security: DEFAULT_SECURITY,
  notifications: DEFAULT_NOTIFICATIONS,

  loadSettings: async () => {
    try {
      const [secStr, notifStr] = await Promise.all([
        AsyncStorage.getItem(SECURITY_STORAGE_KEY),
        AsyncStorage.getItem(NOTIFICATION_STORAGE_KEY),
      ]);
      set({
        security: secStr ? { ...DEFAULT_SECURITY, ...JSON.parse(secStr) } : DEFAULT_SECURITY,
        notifications: notifStr ? { ...DEFAULT_NOTIFICATIONS, ...JSON.parse(notifStr) } : DEFAULT_NOTIFICATIONS,
      });
    } catch {
      // Use defaults
    }
  },

  updateSecurity: async (updates) => {
    const next = { ...get().security, ...updates };
    set({ security: next });
    await AsyncStorage.setItem(SECURITY_STORAGE_KEY, JSON.stringify(next));
  },

  updateNotifications: async (updates) => {
    const next = { ...get().notifications, ...updates };
    set({ notifications: next });
    await AsyncStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(next));
  },
}));
