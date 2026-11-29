import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Bell,
  Clock,
  ShieldCheck,
  AlertCircle,
  Trash2,
  CheckCheck,
  ChevronRight,
  ExternalLink,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Typography } from '../../constants/theme';
import {
  useNotificationStore,
  formatIndonesianRelativeTime,
  AppNotification,
} from '../../stores/notificationStore';
import { useVaultStore } from '../../stores/vaultStore';
import { useSettingsStore } from '../../stores/settingsStore';

type FilterType = 'all' | 'unread' | 'reminder';

export default function NotificationHistoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    notifications,
    unreadCount,
    loadNotifications,
    markAsRead,
    markAllRead,
    deleteNotification,
    clearAll,
    syncAccountNotifications,
  } = useNotificationStore();

  const { accounts, loadAccounts } = useVaultStore();
  const { notifications: notifSettings, loadSettings } = useSettingsStore();

  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    loadSettings();
    loadAccounts();
    loadNotifications();
  }, []);

  // Sinkronkan notifikasi rotasi saat data akun berubah
  useEffect(() => {
    if (accounts.length > 0) {
      syncAccountNotifications(accounts, notifSettings);
    }
  }, [accounts, notifSettings]);

  const handleNotificationPress = async (item: AppNotification) => {
    if (!item.read) {
      await markAsRead(item.id);
    }

    // Jika notifikasi terikat dengan akun tertentu, navigasikan ke detail akun di tab Sandi
    if (item.accountId) {
      const exists = accounts.some((a) => a.id === item.accountId);
      if (exists) {
        router.push({
          pathname: '/(tabs)',
          params: { openAccountId: item.accountId },
        });
      }
    }
  };

  const handleClearAll = () => {
    Alert.alert(
      'Hapus Semua Notifikasi?',
      'Seluruh riwayat notifikasi brankas akan dibersihkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus Semua',
          style: 'destructive',
          onPress: () => clearAll(),
        },
      ]
    );
  };

  const handleDeleteItem = (id: string) => {
    deleteNotification(id);
  };

  const filteredNotifications = notifications.filter((item) => {
    if (filter === 'unread') return !item.read;
    if (filter === 'reminder') return item.type === 'reminder';
    return true;
  });

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'reminder':
        return <Clock size={20} color="#ff9900" />;
      case 'security':
        return <AlertCircle size={20} color={Colors.sparkBlue} />;
      case 'success':
        return <ShieldCheck size={20} color={Colors.eagerGreen} />;
      default:
        return <Bell size={20} color={Colors.pencilGray} />;
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      {/* FIXED Header */}
      <View style={[styles.fixedHeader, { paddingTop: Math.max(insets.top + 8, 20) }]}>
        <View style={styles.headerTopRow}>
          <View>
            <Text style={styles.headerTitle}>Notifikasi</Text>
            <Text style={styles.headerSubtitle}>
              {unreadCount > 0 ? `${unreadCount} belum dibaca` : 'Semua sudah dibaca'}
            </Text>
          </View>

          {notifications.length > 0 && (
            <View style={styles.headerActions}>
              {unreadCount > 0 && (
                <TouchableOpacity
                  style={styles.actionIconBtn}
                  onPress={markAllRead}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessibilityLabel="Tandai semua dibaca"
                >
                  <CheckCheck size={22} color={Colors.eagerGreen} />
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.actionIconBtn}
                onPress={handleClearAll}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityLabel="Hapus semua"
              >
                <Trash2 size={20} color={Colors.pencilGray} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Filter Chips */}
        {notifications.length > 0 && (
          <View style={styles.filterRow}>
            <TouchableOpacity
              style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
              onPress={() => setFilter('all')}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === 'all' && styles.filterTextActive,
                ]}
              >
                Semua ({notifications.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterChip, filter === 'unread' && styles.filterChipActive]}
              onPress={() => setFilter('unread')}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === 'unread' && styles.filterTextActive,
                ]}
              >
                Belum Dibaca ({unreadCount})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterChip, filter === 'reminder' && styles.filterChipActive]}
              onPress={() => setFilter('reminder')}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === 'reminder' && styles.filterTextActive,
                ]}
              >
                Pengingat
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Scrollable Notification List */}
      <FlatList
        data={filteredNotifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Math.max(insets.bottom, 10) + 70 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconCircle}>
              <Bell size={40} color={Colors.eagerGreen} strokeWidth={2} />
            </View>
            <Text style={styles.emptyTitle}>
              {filter === 'unread'
                ? 'Tidak Ada Notifikasi Baru'
                : 'Belum Ada Histori Notifikasi'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {filter === 'unread'
                ? 'Seluruh pemberitahuan telah dibaca. Anda selalu terkini!'
                : 'Pengingat rotasi kata sandi berkala dan histori aktivitas brankas Anda akan muncul di sini secara otomatis.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const hasAccountTarget = Boolean(item.accountId && accounts.some((a) => a.id === item.accountId));

          return (
            <TouchableOpacity
              style={[styles.notificationCard, !item.read && styles.unreadCard]}
              onPress={() => handleNotificationPress(item)}
              activeOpacity={0.7}
            >
              <View style={styles.iconCircle}>{getIcon(item.type)}</View>

              <View style={styles.cardContent}>
                <View style={styles.cardTopRow}>
                  <Text style={styles.notifTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  {!item.read && <View style={styles.unreadDot} />}
                </View>

                <Text style={styles.notifMessage}>{item.message}</Text>

                <View style={styles.cardBottomRow}>
                  <Text style={styles.notifTime}>
                    {formatIndonesianRelativeTime(item.timestamp)}
                  </Text>

                  <View style={styles.bottomActions}>
                    {hasAccountTarget && (
                      <View style={styles.accountActionPill}>
                        <Text style={styles.accountActionText}>Buka Item</Text>
                        <ChevronRight size={13} color={Colors.sparkBlue} />
                      </View>
                    )}

                    <TouchableOpacity
                      onPress={(e) => {
                        e.stopPropagation();
                        handleDeleteItem(item.id);
                      }}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      style={styles.deleteItemBtn}
                    >
                      <Trash2 size={14} color={Colors.fadedGray} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paperWhite,
  },
  fixedHeader: {
    backgroundColor: Colors.paperWhite,
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    zIndex: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    ...Typography.titleLarge,
    fontSize: 26,
    color: Colors.charcoal,
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.pencilGray,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionIconBtn: {
    padding: 8,
    borderRadius: Radius.button,
    backgroundColor: Colors.surface,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1.2,
    borderColor: Colors.borderLight,
  },
  filterChipActive: {
    backgroundColor: Colors.successSurface,
    borderColor: Colors.eagerGreen,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.pencilGray,
  },
  filterTextActive: {
    color: Colors.eagerGreen,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: Colors.paperWhite,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    borderRadius: Radius.card,
    padding: 14,
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  unreadCard: {
    backgroundColor: '#f7fdf4',
    borderColor: `${Colors.eagerGreen}60`,
    borderWidth: 1.8,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  cardContent: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notifTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.charcoal,
    flex: 1,
  },
  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: Colors.eagerGreen,
    marginLeft: 6,
  },
  notifMessage: {
    fontSize: 13,
    color: Colors.charcoal,
    lineHeight: 18,
    marginBottom: 8,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notifTime: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.pencilGray,
  },
  bottomActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  accountActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${Colors.sparkBlue}15`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
    gap: 2,
  },
  accountActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.sparkBlue,
  },
  deleteItemBtn: {
    padding: 3,
  },
  emptyState: {
    paddingVertical: 80,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.successSurface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: `${Colors.eagerGreen}40`,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.charcoal,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.pencilGray,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 280,
  },
});
