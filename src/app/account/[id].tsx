import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Bell } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Typography } from '../../constants/theme';
import { useVaultStore, normalizeCategory } from '../../stores/vaultStore';
import { BrandIcon } from '../../components/BrandIcon';
import { CustomFieldRow } from '../../components/CustomFieldRow';

export default function AccountDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getAccount, deleteAccount, toggleFavorite } = useVaultStore();

  const account = getAccount(id);

  if (!account) {
    return (
      <View style={[styles.screen, { paddingTop: Math.max(insets.top + 8, 20) }]}>
        <View style={styles.notFoundContainer}>
          <Text style={Typography.headline}>Akun Tidak Ditemukan</Text>
          <TouchableOpacity style={styles.backLink} onPress={() => router.back()}>
            <Text style={styles.backLinkText}>Kembali</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert(
      'Hapus Akun',
      `Apakah Anda yakin ingin menghapus ${account.name}? Tindakan ini akan menghapus semua kredensial tersimpan.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            await deleteAccount(account.id);
            router.back();
          },
        },
      ]
    );
  };

  const getReminderStatus = () => {
    if (!account.reminderIntervalDays) return 'Pengingat dinonaktifkan';
    const lastRotated = new Date(account.lastRotatedAt).getTime();
    const intervalMs = account.reminderIntervalDays * 24 * 60 * 60 * 1000;
    const dueDate = lastRotated + intervalMs;
    const daysLeft = Math.ceil((dueDate - Date.now()) / (24 * 60 * 60 * 1000));
    if (daysLeft < 0) return `Terlambat ${Math.abs(daysLeft)} hari`;
    if (daysLeft === 0) return `Jatuh tempo hari ini`;
    return `Setiap ${account.reminderIntervalDays} hari • Jatuh tempo dlm ${daysLeft} hari`;
  };

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top + 8, 20) }]}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: Math.max(insets.bottom + 24, 40) }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Navigation Bar */}
        <View style={styles.navBar}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <ChevronLeft size={26} color={Colors.charcoal} />
          </TouchableOpacity>

          <View style={styles.navActions}>
            <TouchableOpacity
              onPress={() => router.push(`/account/edit/${account.id}`)}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Brand Icon & Account Title */}
        <View style={styles.hero}>
          <BrandIcon
            name={account.icon || account.name}
            color={account.color}
            backgroundColor={`${account.color}15`}
            size={32}
            boxSize={64}
          />
          <Text style={styles.accountTitle}>{account.name}</Text>
          <Text style={styles.accountCategory}>{normalizeCategory(account.category)}</Text>
        </View>

        {/* Dynamic Multi-Key Credential Card */}
        <View style={styles.card}>
          {account.fields.map((field, idx) => (
            <CustomFieldRow
              key={field.id}
              field={field}
              isLast={idx === account.fields.length - 1}
            />
          ))}
        </View>

        {/* Password Rotation Reminder Card */}
        <TouchableOpacity
          style={styles.reminderCard}
          onPress={() => router.push(`/account/edit/${account.id}`)}
          activeOpacity={0.7}
        >
          <View style={styles.reminderIconBox}>
            <Bell size={20} color={Colors.eagerGreen} />
          </View>
          <View style={styles.reminderContent}>
            <Text style={styles.reminderLabel}>Pengingat Rotasi Sandi</Text>
            <Text style={styles.reminderValue}>{getReminderStatus()}</Text>
          </View>
          <ChevronRight size={20} color={Colors.eagerGreen} />
        </TouchableOpacity>

        {/* + Add Key / Field Button */}
        <TouchableOpacity
          style={styles.addFieldBtn}
          onPress={() => router.push(`/account/edit/${account.id}`)}
          activeOpacity={0.8}
        >
          <Text style={styles.addFieldBtnText}>+ Tambah Kunci / Bidang</Text>
        </TouchableOpacity>

        {/* Delete Action */}
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.7}>
          <Text style={styles.deleteBtnText}>Hapus Akun</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paperWhite,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backBtn: {
    padding: 6,
  },
  navActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  favBtn: {
    padding: 6,
  },
  editText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.eagerGreen,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 26,
  },
  accountTitle: {
    ...Typography.titleMedium,
    marginTop: 12,
    fontSize: 24,
  },
  accountCategory: {
    ...Typography.bodySmall,
    color: Colors.pencilGray,
    marginTop: 4,
    fontSize: 15,
  },
  card: {
    backgroundColor: Colors.paperWhite,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Radius.largeCard,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 18,
  },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successSurface,
    borderWidth: 1.5,
    borderColor: Colors.storybookGreen,
    borderRadius: Radius.button,
    padding: 14,
    marginBottom: 18,
  },
  reminderIconBox: {
    marginRight: 12,
  },
  reminderContent: {
    flex: 1,
  },
  reminderLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  reminderValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.eagerGreen,
    marginTop: 3,
  },
  addFieldBtn: {
    height: 52,
    borderRadius: Radius.button,
    borderWidth: 1.5,
    borderColor: Colors.eagerGreen,
    backgroundColor: Colors.paperWhite,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  addFieldBtnText: {
    color: Colors.eagerGreen,
    fontSize: 15,
    fontWeight: '700',
  },
  deleteBtn: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  deleteBtnText: {
    color: Colors.danger,
    fontSize: 15,
    fontWeight: '600',
  },
  notFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backLink: {
    marginTop: 16,
    padding: 10,
  },
  backLinkText: {
    color: Colors.sparkBlue,
    fontSize: 15,
    fontWeight: '600',
  },
});
