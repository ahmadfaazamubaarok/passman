import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
} from 'react-native';
import { Bell, Clock, ShieldCheck, AlertCircle, Trash2, CheckCheck } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Typography } from '../../constants/theme';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'reminder' | 'security' | 'success';
  read: boolean;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    title: 'Pengingat Rotasi Sandi',
    message: 'Kata sandi Bank Mandiri sudah mendekati batas 90 hari. Disarankan untuk segera memperbarui.',
    time: 'Hari ini, 09:00',
    type: 'reminder',
    read: false,
  },
  {
    id: 'n-2',
    title: 'Peringatan Jatuh Tempo',
    message: 'Kata sandi Bank BCA telah jatuh tempo rotasi (terlambat 3 hari).',
    time: 'Kemarin, 08:30',
    type: 'reminder',
    read: false,
  },
  {
    id: 'n-3',
    title: 'Sandi Berhasil Diperbarui',
    message: 'Kata sandi item Google berhasil diperbarui dan masa rotasi direset.',
    time: '3 hari yang lalu',
    type: 'success',
    read: true,
  },
  {
    id: 'n-4',
    title: 'Brankas Terkunci Otomatis',
    message: 'Passman dikunci otomatis setelah tidak aktif selama 5 menit.',
    time: '5 hari yang lalu',
    type: 'security',
    read: true,
  },
  {
    id: 'n-5',
    title: 'Cadangan Brankas Berhasil',
    message: 'Data brankas terenkripsi berhasil disalin ke papan klip.',
    time: '1 minggu yang lalu',
    type: 'success',
    read: true,
  },
];

export default function NotificationHistoryScreen() {
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const markAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const getIcon = (type: NotificationItem['type']) => {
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

      {/* FIXED Header - Tidak ikut discroll */}
      <View style={[styles.fixedHeader, { paddingTop: Math.max(insets.top + 8, 20) }]}>
        <View style={styles.headerTopRow}>
          <Text style={styles.headerTitle}>Histori Notifikasi</Text>

          {notifications.length > 0 && (
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.actionIconBtn}
                onPress={markAllRead}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <CheckCheck size={20} color={Colors.eagerGreen} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionIconBtn}
                onPress={clearAll}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Trash2 size={20} color={Colors.pencilGray} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* Scrollable Notification List */}
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Math.max(insets.bottom, 10) + 70 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Bell size={48} color={Colors.fadedGray} strokeWidth={1.5} />
            <Text style={styles.emptyTitle}>Belum Ada Histori Notifikasi</Text>
            <Text style={styles.emptySubtitle}>
              Pemberitahuan pengingat rotasi sandi dan aktivitas brankas akan muncul di sini.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.notificationCard, !item.read && styles.unreadCard]}>
            <View style={styles.iconCircle}>{getIcon(item.type)}</View>

            <View style={styles.cardContent}>
              <View style={styles.cardTopRow}>
                <Text style={styles.notifTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                {!item.read && <View style={styles.unreadDot} />}
              </View>

              <Text style={styles.notifMessage}>{item.message}</Text>
              <Text style={styles.notifTime}>{item.time}</Text>
            </View>
          </View>
        )}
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
    paddingBottom: 16,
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
    fontSize: 28,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionIconBtn: {
    padding: 6,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: Colors.paperWhite,
    borderWidth: 1.2,
    borderColor: Colors.borderLight,
    borderRadius: Radius.button,
    padding: 14,
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  unreadCard: {
    backgroundColor: '#f7fdf4',
    borderColor: `${Colors.eagerGreen}50`,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.eagerGreen,
    marginLeft: 6,
  },
  notifMessage: {
    fontSize: 13,
    color: Colors.charcoal,
    lineHeight: 18,
    marginBottom: 6,
  },
  notifTime: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.pencilGray,
  },
  emptyState: {
    paddingVertical: 80,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.charcoal,
    marginTop: 14,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.pencilGray,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
});
