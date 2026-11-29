import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Edit3, Bell, Trash2, RefreshCw } from 'lucide-react-native';
import { Colors, Radius } from '../constants/theme';
import { Account } from '../types';
import { BrandIcon } from './BrandIcon';
import { CustomFieldRow } from './CustomFieldRow';
import { normalizeCategory } from '../stores/vaultStore';
import { SlideBottomSheet } from './SlideBottomSheet';
import { DuolingoButton } from './DuolingoButton';

interface AccountDetailModalProps {
  visible: boolean;
  account: Account | null;
  onClose: () => void;
  onDelete?: () => void;
  onEdit?: () => void;
  onRotate?: () => void;
}

export const AccountDetailModal: React.FC<AccountDetailModalProps> = ({
  visible,
  account,
  onClose,
  onDelete,
  onEdit,
  onRotate,
}) => {
  // Simpan akun terakhir agar saat transisi tutup, isi tidak mendadak blank
  const lastAccountRef = useRef<Account | null>(account);
  if (account) {
    lastAccountRef.current = account;
  }
  const currentAccount = account || lastAccountRef.current;

  if (!currentAccount && !visible) return null;
  if (!currentAccount) return null;

  const targetAccount = currentAccount;

  const getReminderStatus = () => {
    if (!targetAccount.reminderIntervalDays) return 'Pengingat dinonaktifkan';
    const lastRotated = new Date(targetAccount.lastRotatedAt).getTime();
    const intervalMs = targetAccount.reminderIntervalDays * 24 * 60 * 60 * 1000;
    const dueDate = lastRotated + intervalMs;
    const daysLeft = Math.ceil((dueDate - Date.now()) / (24 * 60 * 60 * 1000));
    if (daysLeft < 0) return `Terlambat ${Math.abs(daysLeft)} hari`;
    if (daysLeft === 0) return `Jatuh tempo hari ini`;
    return `Setiap ${targetAccount.reminderIntervalDays} hari • Jatuh tempo dlm ${daysLeft} hari`;
  };

  const fields =
    targetAccount.fields && targetAccount.fields.length > 0
      ? targetAccount.fields
      : [{ id: 'f-1', label: 'Kata Sandi', value: '', type: 'password' as const, isSecret: true }];

  return (
    <SlideBottomSheet
      visible={visible}
      title="Detail Item"
      onClose={onClose}
      maxHeight="92%"
    >
      <ScrollView
        style={styles.contentScroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Header */}
        <View style={styles.hero}>
          <BrandIcon
            name={targetAccount.icon || targetAccount.name}
            color={targetAccount.color}
            backgroundColor={`${targetAccount.color}15`}
            size={36}
            boxSize={68}
          />
          <Text style={styles.accountTitle}>{targetAccount.name}</Text>
          <Text style={styles.accountCategory}>{normalizeCategory(targetAccount.category)}</Text>
        </View>

        {/* Credential Fields Card */}
        <View style={styles.card}>
          {fields.map((field, idx) => (
            <CustomFieldRow
              key={field.id}
              field={field}
              isLast={idx === fields.length - 1}
            />
          ))}
        </View>

        {/* Password Rotation Reminder Card */}
        <View style={styles.reminderRow}>
          <View style={styles.reminderIconBox}>
            <Bell size={22} color={Colors.eagerGreen} />
          </View>
          <View style={styles.reminderTexts}>
            <Text style={styles.reminderTitle}>Pengingat Rotasi Sandi</Text>
            <Text style={styles.reminderInterval}>{getReminderStatus()}</Text>
          </View>
          {targetAccount.reminderIntervalDays && onRotate && (
            <TouchableOpacity
              style={styles.rotateBadgeBtn}
              onPress={onRotate}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <RefreshCw size={13} color={Colors.eagerGreen} />
              <Text style={styles.rotateBadgeText}>Reset</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Tombol Aksi: Hapus di KIRI, Edit di KANAN */}
        <View style={styles.actionButtonsRow}>
          <View style={styles.deleteBtnWrapper}>
            <DuolingoButton
              variant="danger"
              title="Hapus"
              icon={<Trash2 size={18} color={Colors.paperWhite} />}
              height={48}
              onPress={() => {
                onClose();
                if (onDelete) onDelete();
              }}
            />
          </View>

          <View style={styles.editBtnWrapper}>
            <DuolingoButton
              variant="secondary"
              title="Edit Item"
              icon={<Edit3 size={18} color={Colors.paperWhite} />}
              height={48}
              onPress={() => {
                onClose();
                if (onEdit) onEdit();
              }}
            />
          </View>
        </View>
      </ScrollView>
    </SlideBottomSheet>
  );
};

const styles = StyleSheet.create({
  contentScroll: {
    flexGrow: 0,
    width: '100%',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 30,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 8,
  },
  accountTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.charcoal,
    marginTop: 10,
    textAlign: 'center',
  },
  accountCategory: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.pencilGray,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  card: {
    backgroundColor: Colors.paperWhite,
    borderRadius: Radius.card,
    borderWidth: 2,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: 16,
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    borderWidth: 2,
    borderColor: Colors.border,
    marginBottom: 20,
    gap: 12,
  },
  reminderIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: `${Colors.eagerGreen}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reminderTexts: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.charcoal,
  },
  reminderInterval: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.pencilGray,
    marginTop: 2,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  deleteBtnWrapper: {
    flex: 1,
  },
  editBtnWrapper: {
    flex: 1.5,
  },
  rotateBadgeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${Colors.eagerGreen}18`,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: `${Colors.eagerGreen}40`,
    gap: 4,
  },
  rotateBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.eagerGreen,
  },
});
