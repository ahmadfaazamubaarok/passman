import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  Alert,
  StatusBar,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, Bell, Download, Upload, Clock, CheckCircle } from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Typography } from '../../constants/theme';
import { useSettingsStore } from '../../stores/settingsStore';
import { useAuthStore } from '../../stores/authStore';
import { useVaultStore } from '../../stores/vaultStore';
import { SelectModal, SelectOption } from '../../components/SelectModal';
import { SlideBottomSheet } from '../../components/SlideBottomSheet';
import { AutoLockDuration, ClipboardTimeout } from '../../types';
import { DuolingoButton } from '../../components/DuolingoButton';
import { BrandIcon } from '../../components/BrandIcon';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { security, notifications, loadSettings, updateSecurity, updateNotifications } =
    useSettingsStore();
  const { lockVault } = useAuthStore();
  const { accounts, exportBackup, importBackup, loadAccounts } = useVaultStore();

  const [activeModal, setActiveModal] = useState<'autolock' | 'clipboard' | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');

  useEffect(() => {
    loadSettings();
    loadAccounts();
  }, []);

  const handleExport = async () => {
    const json = await exportBackup();
    await Clipboard.setStringAsync(json);
    Alert.alert(
      'Cadangan Berhasil Disalin',
      'Data cadangan JSON seluruh item Anda telah disalin ke papan klip. Simpan di tempat yang aman.'
    );
  };

  const handlePasteFromClipboard = async () => {
    const text = await Clipboard.getStringAsync();
    setImportJsonText(text);
  };

  const handleExecuteImport = async () => {
    if (!importJsonText.trim()) {
      Alert.alert('Data Kosong', 'Silakan tempel teks cadangan JSON terlebih dahulu.');
      return;
    }

    const success = await importBackup(importJsonText.trim());
    if (success) {
      setIsImportModalOpen(false);
      setImportJsonText('');
      Alert.alert('Impor Berhasil', 'Seluruh data item brankas berhasil dipulihkan.');
      loadAccounts();
    } else {
      Alert.alert('Impor Gagal', 'Format data cadangan JSON tidak valid. Pastikan data yang ditempel benar.');
    }
  };

  const handleLock = () => {
    lockVault();
    router.replace('/unlock');
  };

  const autoLockOptions: SelectOption<AutoLockDuration>[] = [
    { label: 'Segera', value: 'immediate' },
    { label: '1 Menit', value: '1m' },
    { label: '5 Menit', value: '5m' },
    { label: 'Jangan Pernah', value: 'never' },
  ];

  const clipboardOptions: SelectOption<ClipboardTimeout>[] = [
    { label: '15 Detik', value: '15s' },
    { label: '30 Detik', value: '30s' },
    { label: '60 Detik', value: '60s' },
    { label: 'Jangan Pernah', value: 'never' },
  ];

  const getAutoLockLabel = (val: AutoLockDuration) => {
    return autoLockOptions.find((o) => o.value === val)?.label || 'Segera';
  };

  const getClipboardLabel = (val: ClipboardTimeout) => {
    return clipboardOptions.find((o) => o.value === val)?.label || '30 Detik';
  };

  // Filter item yang memiliki pengingat rotasi aktif
  const notificationItems = accounts.filter(
    (a) => a.reminderIntervalDays && a.reminderIntervalDays > 0
  );

  const getItemDueStatus = (lastRotatedAt: string, intervalDays: number) => {
    const last = new Date(lastRotatedAt).getTime();
    const intervalMs = intervalDays * 24 * 60 * 60 * 1000;
    const dueDate = last + intervalMs;
    const daysLeft = Math.ceil((dueDate - Date.now()) / (24 * 60 * 60 * 1000));
    if (daysLeft < 0) return { text: `Terlambat ${Math.abs(daysLeft)} hari`, isLate: true };
    if (daysLeft === 0) return { text: 'Jatuh tempo hari ini', isLate: true };
    return { text: `Sisa ${daysLeft} hari`, isLate: false };
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* FIXED Header - Tidak ikut discroll */}
      <View style={[styles.fixedHeader, { paddingTop: Math.max(insets.top + 8, 20) }]}>
        <Text style={styles.headerTitle}>Pengaturan</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* SECTION 1: KEAMANAN */}
        <Text style={styles.sectionHeader}>KEAMANAN</Text>
        <View style={styles.cardGroup}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Kunci Biometrik / PIN</Text>
            <Switch
              value={security.biometricEnabled}
              onValueChange={(val) => updateSecurity({ biometricEnabled: val })}
              trackColor={{ false: Colors.border, true: Colors.eagerGreen }}
              thumbColor={Colors.paperWhite}
            />
          </View>

          <TouchableOpacity
            style={styles.row}
            onPress={() => setActiveModal('autolock')}
            activeOpacity={0.7}
          >
            <Text style={styles.rowLabel}>Kunci Otomatis</Text>
            <Text style={styles.actionText}>{getAutoLockLabel(security.autoLockDuration)} ▾</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.row, styles.noBorder]}
            onPress={() => setActiveModal('clipboard')}
            activeOpacity={0.7}
          >
            <Text style={styles.rowLabel}>Hapus Papan Klip</Text>
            <Text style={styles.actionText}>{getClipboardLabel(security.clipboardTimeout)} ▾</Text>
          </TouchableOpacity>
        </View>

        {/* SECTION 2: NOTIFIKASI MASTER */}
        <Text style={styles.sectionHeader}>NOTIFIKASI</Text>
        <View style={styles.cardGroup}>
          <View style={[styles.row, styles.noBorder]}>
            <View style={styles.textStack}>
              <Text style={styles.rowLabel}>Izinkan Notifikasi Sistem</Text>
              <Text style={styles.subLabel}>Nyalakan untuk menerima alarm pengingat rotasi</Text>
            </View>
            <Switch
              value={notifications.enabled}
              onValueChange={(val) => updateNotifications({ enabled: val })}
              trackColor={{ false: Colors.border, true: Colors.eagerGreen }}
              thumbColor={Colors.paperWhite}
            />
          </View>
        </View>

        {/* SECTION 3: DAFTAR ITEM DENGAN PENGINGAT ROTASI */}
        <Text style={styles.sectionHeader}>DAFTAR ITEM BERNOTIFIKASI ({notificationItems.length})</Text>
        <View style={styles.cardGroup}>
          {notificationItems.length > 0 ? (
            notificationItems.map((item, index) => {
              const status = getItemDueStatus(item.lastRotatedAt, item.reminderIntervalDays!);
              const isLast = index === notificationItems.length - 1;
              return (
                <View key={item.id} style={[styles.notifItemRow, isLast && styles.noBorder]}>
                  <BrandIcon
                    name={item.icon || item.name}
                    color={item.color}
                    backgroundColor={`${item.color}15`}
                    size={20}
                    boxSize={40}
                  />
                  <View style={styles.notifItemInfo}>
                    <Text style={styles.notifItemName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.notifItemInterval}>
                      Rotasi setiap {item.reminderIntervalDays} hari
                    </Text>
                  </View>
                  <View style={[styles.dueBadge, status.isLate ? styles.dueBadgeLate : styles.dueBadgeOk]}>
                    <Text style={[styles.dueBadgeText, status.isLate ? styles.dueTextLate : styles.dueTextOk]}>
                      {status.text}
                    </Text>
                  </View>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyNotifBox}>
              <Bell size={24} color={Colors.fadedGray} />
              <Text style={styles.emptyNotifText}>
                Belum ada item yang mengaktifkan pengingat rotasi.
              </Text>
              <Text style={styles.emptyNotifSub}>
                Aktifkan opsi pengingat rotasi saat menambah atau mengedit item.
              </Text>
            </View>
          )}
        </View>

        {/* SECTION 4: DATA & CADANGAN */}
        <Text style={styles.sectionHeader}>DATA & CADANGAN</Text>
        <View style={styles.cardGroup}>
          <TouchableOpacity style={styles.row} onPress={handleExport} activeOpacity={0.7}>
            <View style={styles.iconLabelRow}>
              <Download size={18} color={Colors.sparkBlue} style={{ marginRight: 10 }} />
              <Text style={styles.rowLabel}>Ekspor Cadangan</Text>
            </View>
            <ChevronRight size={20} color={Colors.pencilGray} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.row, styles.noBorder]}
            onPress={() => setIsImportModalOpen(true)}
            activeOpacity={0.7}
          >
            <View style={styles.iconLabelRow}>
              <Upload size={18} color={Colors.eagerGreen} style={{ marginRight: 10 }} />
              <Text style={styles.rowLabel}>Impor Cadangan</Text>
            </View>
            <ChevronRight size={20} color={Colors.pencilGray} />
          </TouchableOpacity>
        </View>

        {/* Lock Vault Button dengan Animasi 3D Duolingo */}
        <DuolingoButton
          variant="surface"
          title="Kunci Brankas Sekarang"
          onPress={handleLock}
          height={52}
          style={{ marginTop: 8 }}
        />
      </ScrollView>

      {/* Select Modals */}
      <SelectModal
        visible={activeModal === 'autolock'}
        title="Batas Waktu Kunci Otomatis"
        options={autoLockOptions}
        selectedValue={security.autoLockDuration}
        onSelect={(val) => updateSecurity({ autoLockDuration: val })}
        onClose={() => setActiveModal(null)}
      />

      <SelectModal
        visible={activeModal === 'clipboard'}
        title="Hapus Papan Klip Otomatis"
        options={clipboardOptions}
        selectedValue={security.clipboardTimeout}
        onSelect={(val) => updateSecurity({ clipboardTimeout: val })}
        onClose={() => setActiveModal(null)}
      />

      {/* Modal Impor Cadangan */}
      <SlideBottomSheet
        visible={isImportModalOpen}
        title="Impor Cadangan"
        onClose={() => {
          setIsImportModalOpen(false);
          setImportJsonText('');
        }}
        maxHeight="75%"
      >
        <View style={styles.importModalContent}>
          <Text style={styles.importDesc}>
            Tempel teks JSON cadangan brankas yang telah Anda salin sebelumnya.
          </Text>

          <TextInput
            style={styles.importTextArea}
            placeholder="Tempel data JSON di sini..."
            placeholderTextColor={Colors.pencilGray}
            value={importJsonText}
            onChangeText={setImportJsonText}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />

          <View style={styles.pasteBtnRow}>
            <DuolingoButton
              variant="outline"
              title="Tempel dari Papan Klip"
              onPress={handlePasteFromClipboard}
              height={44}
              style={{ flex: 1, marginRight: 10 }}
            />
          </View>

          <DuolingoButton
            variant="primary"
            title="Pulihkan Data Item"
            onPress={handleExecuteImport}
            height={50}
          />
        </View>
      </SlideBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.paperWhite,
  },
  fixedHeader: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    backgroundColor: Colors.paperWhite,
    zIndex: 10,
  },
  headerTitle: {
    ...Typography.titleLarge,
    fontSize: 28,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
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
    marginBottom: 24,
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
  iconLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textStack: {
    flex: 1,
    marginRight: 10,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.charcoal,
  },
  subLabel: {
    fontSize: 12,
    color: Colors.pencilGray,
    marginTop: 2,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.sparkBlue,
  },
  notifItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  notifItemInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  notifItemName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  notifItemInterval: {
    fontSize: 12,
    color: Colors.pencilGray,
    marginTop: 2,
  },
  dueBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.sm,
  },
  dueBadgeOk: {
    backgroundColor: '#eefae8',
  },
  dueBadgeLate: {
    backgroundColor: '#ffebeb',
  },
  dueBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  dueTextOk: {
    color: Colors.eagerGreen,
  },
  dueTextLate: {
    color: Colors.danger,
  },
  emptyNotifBox: {
    paddingVertical: 24,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  emptyNotifText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.charcoal,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyNotifSub: {
    fontSize: 12,
    color: Colors.pencilGray,
    marginTop: 4,
    textAlign: 'center',
  },
  importModalContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  importDesc: {
    fontSize: 14,
    color: Colors.pencilGray,
    lineHeight: 20,
    marginBottom: 14,
  },
  importTextArea: {
    backgroundColor: '#f7f9fa',
    borderWidth: 1.2,
    borderColor: Colors.borderLight,
    borderRadius: Radius.md,
    padding: 12,
    fontSize: 13,
    color: Colors.nightInk,
    height: 120,
    marginBottom: 14,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  pasteBtnRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },
});
