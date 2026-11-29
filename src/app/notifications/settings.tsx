import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Bell } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Typography } from '../../constants/theme';
import { useSettingsStore } from '../../stores/settingsStore';
import { SelectModal, SelectOption } from '../../components/SelectModal';
import { DuolingoButton } from '../../components/DuolingoButton';

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { notifications, updateNotifications } = useSettingsStore();

  const [activeModal, setActiveModal] = useState<'interval' | 'advance' | 'time' | null>(null);

  const intervalOptions: SelectOption<number>[] = [
    { label: '7 Hari (1 Minggu)', value: 7 },
    { label: '14 Hari (2 Minggu)', value: 14 },
    { label: '30 Hari (1 Bulan)', value: 30 },
    { label: '60 Hari (2 Bulan)', value: 60 },
    { label: '90 Hari (3 Bulan)', value: 90 },
    { label: '180 Hari (6 Bulan)', value: 180 },
    { label: '365 Hari (1 Tahun)', value: 365 },
  ];

  const advanceOptions: SelectOption<number>[] = [
    { label: '1 Hari Sebelumnya', value: 1 },
    { label: '3 Hari Sebelumnya', value: 3 },
    { label: '7 Hari Sebelumnya', value: 7 },
  ];

  const timeOptions: SelectOption<string>[] = [
    { label: '08:00 Pagi', value: '08:00 Pagi' },
    { label: '09:00 Pagi', value: '09:00 Pagi' },
    { label: '12:00 Siang', value: '12:00 Siang' },
    { label: '18:00 Sore', value: '18:00 Sore' },
    { label: '20:00 Malam', value: '20:00 Malam' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* FIXED Navigation Bar */}
      <View style={[styles.navBar, { paddingTop: Math.max(insets.top + 8, 20) }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <ChevronLeft size={28} color={Colors.charcoal} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Notifikasi</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Master Switch Banner */}
        <View style={styles.masterBanner}>
          <View style={styles.bannerIconBox}>
            <Bell size={26} color={Colors.eagerGreen} />
          </View>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>Izinkan Notifikasi</Text>
            <Text style={styles.bannerSubtitle}>Dapatkan pengingat untuk rotasi kata sandi berkala</Text>
          </View>
          <Switch
            value={notifications.enabled}
            onValueChange={(val) => updateNotifications({ enabled: val })}
            trackColor={{ false: Colors.border, true: Colors.eagerGreen }}
            thumbColor={Colors.paperWhite}
          />
        </View>

        {/* GROUP 1: PENGINGAT ROTASI */}
        <Text style={styles.sectionHeader}>PENGINGAT ROTASI</Text>
        <View style={styles.cardGroup}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => setActiveModal('interval')}
            activeOpacity={0.7}
          >
            <Text style={styles.rowLabel}>Interval Bawaan</Text>
            <Text style={styles.actionText}>{notifications.defaultIntervalDays} Hari ▾</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.row}
            onPress={() => setActiveModal('advance')}
            activeOpacity={0.7}
          >
            <Text style={styles.rowLabel}>Peringatan Awal</Text>
            <Text style={styles.actionText}>{notifications.advanceDays} Hari Sebelumnya ▾</Text>
          </TouchableOpacity>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Peringatan Jatuh Tempo</Text>
            <Switch
              value={notifications.alertOverdue}
              onValueChange={(val) => updateNotifications({ alertOverdue: val })}
              trackColor={{ false: Colors.border, true: Colors.eagerGreen }}
              thumbColor={Colors.paperWhite}
            />
          </View>

          <TouchableOpacity
            style={[styles.row, styles.noBorder]}
            onPress={() => setActiveModal('time')}
            activeOpacity={0.7}
          >
            <Text style={styles.rowLabel}>Waktu Notifikasi Terjadwal</Text>
            <Text style={styles.actionText}>{notifications.scheduledTime} ▾</Text>
          </TouchableOpacity>
        </View>

        {/* GROUP 2: PRIVASI PADA LAYAR KUNCI */}
        <Text style={styles.sectionHeader}>PRIVASI PADA LAYAR KUNCI</Text>
        <View style={styles.cardGroup}>
          <View style={[styles.row, styles.noBorder]}>
            <View style={styles.textGroup}>
              <Text style={styles.rowLabel}>Sembunyikan Nama Akun</Text>
              <Text style={styles.sublabel}>Menampilkan "Tinjau kata sandi" alih-alih nama bank/akun</Text>
            </View>
            <Switch
              value={notifications.hideAccountNames}
              onValueChange={(val) => updateNotifications({ hideAccountNames: val })}
              trackColor={{ false: Colors.border, true: Colors.eagerGreen }}
              thumbColor={Colors.paperWhite}
            />
          </View>
        </View>

        {/* GROUP 3: WAKTU TENANG */}
        <Text style={styles.sectionHeader}>WAKTU TENANG</Text>
        <View style={styles.cardGroup}>
          <View style={[styles.row, styles.noBorder]}>
            <View style={styles.textGroup}>
              <Text style={styles.rowLabel}>Jangan Ganggu</Text>
              <Text style={styles.actionText}>22:00 – 07:00</Text>
            </View>
            <Switch
              value={notifications.quietHoursEnabled}
              onValueChange={(val) => updateNotifications({ quietHoursEnabled: val })}
              trackColor={{ false: Colors.border, true: Colors.eagerGreen }}
              thumbColor={Colors.paperWhite}
            />
          </View>
        </View>
      </ScrollView>

      {/* Select Modals */}
      <SelectModal
        visible={activeModal === 'interval'}
        title="Periode Rotasi Bawaan"
        options={intervalOptions}
        selectedValue={notifications.defaultIntervalDays}
        onSelect={(val) => updateNotifications({ defaultIntervalDays: val })}
        onClose={() => setActiveModal(null)}
      />

      <SelectModal
        visible={activeModal === 'advance'}
        title="Peringatan Awal"
        options={advanceOptions}
        selectedValue={notifications.advanceDays}
        onSelect={(val) => updateNotifications({ advanceDays: val })}
        onClose={() => setActiveModal(null)}
      />

      <SelectModal
        visible={activeModal === 'time'}
        title="Waktu Notifikasi Terjadwal"
        options={timeOptions}
        selectedValue={notifications.scheduledTime}
        onSelect={(val) => updateNotifications({ scheduledTime: val })}
        onClose={() => setActiveModal(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.paperWhite,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    backgroundColor: Colors.paperWhite,
    zIndex: 10,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  backBtn: {
    padding: 4,
  },
  navTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  placeholder: {
    width: 32,
  },
  masterBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successSurface,
    borderWidth: 1.5,
    borderColor: Colors.storybookGreen,
    borderRadius: Radius.card,
    padding: 16,
    marginBottom: 26,
  },
  bannerIconBox: {
    marginRight: 14,
  },
  bannerContent: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  bannerSubtitle: {
    fontSize: 13,
    color: Colors.pencilGray,
    marginTop: 2,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.pencilGray,
    letterSpacing: 0.5,
    marginBottom: 10,
    marginLeft: 4,
  },
  cardGroup: {
    backgroundColor: Colors.paperWhite,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Radius.card,
    paddingHorizontal: 16,
    marginBottom: 26,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  noBorder: {
    borderBottomWidth: 0,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.charcoal,
  },
  textGroup: {
    flex: 1,
    paddingRight: 12,
  },
  sublabel: {
    fontSize: 12,
    color: Colors.pencilGray,
    marginTop: 2,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.sparkBlue,
  },
});
