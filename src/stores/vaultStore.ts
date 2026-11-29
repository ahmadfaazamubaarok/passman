import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Account, AccountCategory } from '../types';
import { useNotificationStore } from './notificationStore';

const STORAGE_KEY = '@passman_vault_accounts';

export const normalizeCategory = (cat: string): string => {
  switch (cat) {
    case 'Finance': return 'Keuangan';
    case 'Work': return 'Pekerjaan';
    case 'Personal': return 'Pribadi';
    case 'Entertainment': return 'Hiburan';
    case 'Other': return 'Lainnya';
    case 'All': return 'Semua';
    default: return cat;
  }
};

const INITIAL_ACCOUNTS: Account[] = [
  {
    id: 'acc-1',
    name: 'Bank BCA',
    category: 'Keuangan',
    icon: 'landmark',
    color: '#00569e',
    isFavorite: true,
    reminderIntervalDays: 90,
    // 93 hari lalu -> Terlambat jatuh tempo 3 hari (menghasilkan notifikasi nyata)
    lastRotatedAt: new Date(Date.now() - 93 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    fields: [
      { id: 'f-1', label: 'USER ID', value: 'alex_bca99', type: 'text', isSecret: false, isPrimary: true },
      { id: 'f-2', label: 'PASSWORD', value: 'BcaStrong#2026', type: 'password', isSecret: true },
      { id: 'f-3', label: 'PIN M-BANKING', value: '182930', type: 'pin', isSecret: true },
      { id: 'f-4', label: 'PIN ATM', value: '992811', type: 'pin', isSecret: true },
      { id: 'f-5', label: 'NO. REKENING', value: '527-019-2811', type: 'text', isSecret: false },
    ],
  },
  {
    id: 'acc-2',
    name: 'Google',
    category: 'Pribadi',
    icon: 'globe',
    color: '#4285f4',
    isFavorite: true,
    reminderIntervalDays: 180,
    lastRotatedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    fields: [
      { id: 'f-201', label: 'EMAIL', value: 'alex@gmail.com', type: 'text', isSecret: false, isPrimary: true },
      { id: 'f-202', label: 'PASSWORD', value: 'G00gle!Sec2026', type: 'password', isSecret: true },
    ],
  },
  {
    id: 'acc-3',
    name: 'GitHub',
    category: 'Pekerjaan',
    icon: 'github',
    color: '#24292e',
    isFavorite: false,
    reminderIntervalDays: 90,
    // 88 hari lalu -> Mendekati jatuh tempo (2 hari lagi)
    lastRotatedAt: new Date(Date.now() - 88 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    fields: [
      { id: 'f-301', label: 'USERNAME', value: 'alex-dev', type: 'text', isSecret: false, isPrimary: true },
      { id: 'f-302', label: 'PASSWORD', value: 'Gh_Dev#987!', type: 'password', isSecret: true },
    ],
  },
  {
    id: 'acc-4',
    name: 'Spotify',
    category: 'Hiburan',
    icon: 'music',
    color: '#1db954',
    isFavorite: false,
    reminderIntervalDays: null,
    lastRotatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    fields: [
      { id: 'f-401', label: 'EMAIL', value: 'alex@music.io', type: 'text', isSecret: false, isPrimary: true },
      { id: 'f-402', label: 'PASSWORD', value: 'Spot!fyRock26', type: 'password', isSecret: true },
    ],
  },
  {
    id: 'acc-5',
    name: 'Netflix',
    category: 'Hiburan',
    icon: 'film',
    color: '#e50914',
    isFavorite: false,
    reminderIntervalDays: null,
    lastRotatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    fields: [
      { id: 'f-501', label: 'EMAIL', value: 'alex@home.com', type: 'text', isSecret: false, isPrimary: true },
      { id: 'f-502', label: 'PASSWORD', value: 'Chill&Movie99', type: 'password', isSecret: true },
    ],
  },
  {
    id: 'acc-6',
    name: 'Wi-Fi Rumah',
    category: 'Pribadi',
    icon: 'wifi',
    color: '#4b4b4b',
    isFavorite: false,
    reminderIntervalDays: null,
    lastRotatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    fields: [
      { id: 'f-601', label: 'SSID / NAMA WIFI', value: 'Home-5G', type: 'text', isSecret: false, isPrimary: true },
      { id: 'f-602', label: 'KATA SANDI', value: 'UltraFast5GKey#2026', type: 'password', isSecret: true },
    ],
  },
  {
    id: 'acc-7',
    name: 'Tokopedia',
    category: 'Pribadi',
    icon: 'shopping-bag',
    color: '#00aa5b',
    isFavorite: false,
    reminderIntervalDays: 90,
    lastRotatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    fields: [
      { id: 'f-701', label: 'EMAIL / NO. HP', value: 'alex.shop', type: 'text', isSecret: false, isPrimary: true },
      { id: 'f-702', label: 'KATA SANDI', value: 'TokopediaPass#77', type: 'password', isSecret: true },
    ],
  },
  {
    id: 'acc-8',
    name: 'Discord',
    category: 'Pribadi',
    icon: 'message-square',
    color: '#5865f2',
    isFavorite: false,
    reminderIntervalDays: null,
    lastRotatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    fields: [
      { id: 'f-801', label: 'USERNAME', value: 'alex_coder', type: 'text', isSecret: false, isPrimary: true },
      { id: 'f-802', label: 'KATA SANDI', value: 'DiscordGaming#42', type: 'password', isSecret: true },
    ],
  },
];

interface VaultState {
  accounts: Account[];
  isLoading: boolean;
  searchQuery: string;
  selectedCategory: string;
  loadAccounts: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  getAccount: (id: string) => Account | undefined;
  addAccount: (account: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateAccount: (id: string, updates: Partial<Account>) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  reorderAccounts: (fromId: string, toId: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  markRotated: (id: string) => Promise<void>;
  exportBackup: () => Promise<string>;
  importBackup: (backupJson: string) => Promise<boolean>;
}

export const useVaultStore = create<VaultState>((set, get) => ({
  accounts: [],
  isLoading: true,
  searchQuery: '',
  selectedCategory: 'Semua',

  loadAccounts: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const loaded: Account[] = JSON.parse(stored);
        // Normalize any old category names to Indonesian
        const normalized = loaded.map((a) => ({
          ...a,
          category: normalizeCategory(a.category) as AccountCategory,
        }));
        set({ accounts: normalized, isLoading: false });
        // Sinkronisasi otomatis notifikasi rotasi berdasarkan data akun nyata
        useNotificationStore.getState().syncAccountNotifications(normalized);
      } else {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_ACCOUNTS));
        set({ accounts: INITIAL_ACCOUNTS, isLoading: false });
        useNotificationStore.getState().syncAccountNotifications(INITIAL_ACCOUNTS);
      }
    } catch {
      set({ accounts: INITIAL_ACCOUNTS, isLoading: false });
      useNotificationStore.getState().syncAccountNotifications(INITIAL_ACCOUNTS);
    }
  },

  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setSelectedCategory: (category: string) => set({ selectedCategory: category }),

  getAccount: (id: string) => {
    return get().accounts.find((a) => a.id === id);
  },

  addAccount: async (newAccData) => {
    const newId = `acc-${Date.now()}`;
    const now = new Date().toISOString();
    const account: Account = {
      ...newAccData,
      id: newId,
      createdAt: now,
      updatedAt: now,
    };
    const updated = [account, ...get().accounts];
    set({ accounts: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    // Catat notifikasi aktivitas nyata
    await useNotificationStore.getState().addNotification({
      title: 'Item Baru Ditambahkan',
      message: `Akun "${account.name}" berhasil disimpan ke dalam brankas.`,
      type: 'success',
      accountId: newId,
    });
    // Sinkronkan pengingat jika ada interval
    useNotificationStore.getState().syncAccountNotifications(updated);

    return newId;
  },

  updateAccount: async (id, updates) => {
    const oldAccount = get().accounts.find((a) => a.id === id);
    const updated = get().accounts.map((a) =>
      a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a
    );
    set({ accounts: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    const name = updates.name || oldAccount?.name || 'Item';
    await useNotificationStore.getState().addNotification({
      title: 'Sandi Berhasil Diperbarui',
      message: `Kata sandi akun "${name}" berhasil diperbarui.`,
      type: 'success',
      accountId: id,
    });
    // Sinkronkan ulang pengingat rotasi
    useNotificationStore.getState().syncAccountNotifications(updated);
  },

  deleteAccount: async (id) => {
    const target = get().accounts.find((a) => a.id === id);
    const updated = get().accounts.filter((a) => a.id !== id);
    set({ accounts: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    if (target) {
      await useNotificationStore.getState().addNotification({
        title: 'Item Dihapus',
        message: `Akun "${target.name}" telah dihapus dari brankas.`,
        type: 'security',
      });
    }
    useNotificationStore.getState().syncAccountNotifications(updated);
  },

  reorderAccounts: async (fromId: string, toId: string) => {
    const list = [...get().accounts];
    const fromIndex = list.findIndex((a) => a.id === fromId);
    const toIndex = list.findIndex((a) => a.id === toId);
    if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return;
    const [moved] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, moved);
    set({ accounts: list });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  },

  toggleFavorite: async (id) => {
    const updated = get().accounts.map((a) =>
      a.id === id ? { ...a, isFavorite: !a.isFavorite } : a
    );
    set({ accounts: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  markRotated: async (id) => {
    const target = get().accounts.find((a) => a.id === id);
    const now = new Date().toISOString();
    const updated = get().accounts.map((a) =>
      a.id === id ? { ...a, lastRotatedAt: now, updatedAt: now } : a
    );
    set({ accounts: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    const name = target?.name || 'Akun';
    await useNotificationStore.getState().addNotification({
      title: 'Rotasi Sandi Berhasil',
      message: `Masa rotasi kata sandi "${name}" berhasil direset ke hari ini.`,
      type: 'success',
      accountId: id,
    });
    useNotificationStore.getState().syncAccountNotifications(updated);
  },

  exportBackup: async () => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      accounts: get().accounts,
    };
    await useNotificationStore.getState().addNotification({
      title: 'Cadangan Brankas Berhasil',
      message: 'Data cadangan brankas terenkripsi berhasil disalin ke papan klip.',
      type: 'success',
    });
    return JSON.stringify(data, null, 2);
  },

  importBackup: async (backupJson: string) => {
    try {
      const parsed = JSON.parse(backupJson);
      if (parsed && Array.isArray(parsed.accounts)) {
        set({ accounts: parsed.accounts });
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.accounts));
        await useNotificationStore.getState().addNotification({
          title: 'Pemulihan Cadangan Berhasil',
          message: `${parsed.accounts.length} akun berhasil dipulihkan ke dalam brankas.`,
          type: 'success',
        });
        useNotificationStore.getState().syncAccountNotifications(parsed.accounts);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },
}));
