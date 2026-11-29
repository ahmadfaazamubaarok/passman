import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { X, Bell } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Typography } from '../../../constants/theme';
import { useVaultStore, normalizeCategory } from '../../../stores/vaultStore';
import { AccountCategory, CredentialField } from '../../../types';
import { SelectModal, SelectOption } from '../../../components/SelectModal';

const CATEGORIES: AccountCategory[] = ['Pribadi', 'Pekerjaan', 'Keuangan', 'Lainnya'];

const REMINDER_OPTIONS: SelectOption<number>[] = [
  { label: 'Setiap 7 hari (1 Minggu)', value: 7 },
  { label: 'Setiap 14 hari (2 Minggu)', value: 14 },
  { label: 'Setiap 30 hari (1 Bulan)', value: 30 },
  { label: 'Setiap 60 hari (2 Bulan)', value: 60 },
  { label: 'Setiap 90 hari (3 Bulan)', value: 90 },
  { label: 'Setiap 180 hari (6 Bulan)', value: 180 },
  { label: 'Setiap 365 hari (1 Tahun)', value: 365 },
];

export default function EditAccountScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getAccount, updateAccount } = useVaultStore();

  const account = getAccount(id);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<AccountCategory>('Keuangan');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderDays, setReminderDays] = useState(90);
  const [isReminderModalVisible, setIsReminderModalVisible] = useState(false);
  const [fields, setFields] = useState<CredentialField[]>([]);

  useEffect(() => {
    if (account) {
      setName(account.name);
      setCategory(normalizeCategory(account.category) as AccountCategory);
      setReminderEnabled(account.reminderIntervalDays !== null);
      setReminderDays(account.reminderIntervalDays || 90);
      setFields(account.fields);
    }
  }, [account]);

  if (!account) {
    return null;
  }

  const handleAddField = () => {
    setFields([
      ...fields,
      { id: `f-${Date.now()}`, label: 'Kunci Kustom', value: '', type: 'text', isSecret: false },
    ]);
  };

  const handleRemoveField = (fieldId: string) => {
    setFields(fields.filter((f) => f.id !== fieldId));
  };

  const handleUpdateField = (fieldId: string, key: keyof CredentialField, val: any) => {
    setFields(fields.map((f) => (f.id === fieldId ? { ...f, [key]: val } : f)));
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Wajib Diisi', 'Silakan masukkan nama akun.');
      return;
    }

    await updateAccount(account.id, {
      name: name.trim(),
      category,
      reminderIntervalDays: reminderEnabled ? reminderDays : null,
      fields,
    });

    router.back();
  };

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top + 8, 20) }]}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: Math.max(insets.bottom + 24, 40) }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Navigation */}
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Text style={styles.navCancel}>Batal</Text>
          </TouchableOpacity>
          <Text style={styles.navTitle}>Edit Akun</Text>
          <TouchableOpacity onPress={handleSave} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Text style={styles.navSave}>Simpan</Text>
          </TouchableOpacity>
        </View>

        {/* Account Name */}
        <Text style={[Typography.caption, styles.sectionHeader]}>NAMA</Text>
        <View style={styles.inputCard}>
          <TextInput
            style={styles.textInput}
            value={name}
            onChangeText={setName}
            placeholder="Nama Akun"
            placeholderTextColor={Colors.pencilGray}
          />
        </View>

        {/* Category Chips */}
        <Text style={[Typography.caption, styles.sectionHeader]}>KATEGORI</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          {CATEGORIES.map((cat) => {
            const isActive = category === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, isActive ? styles.catChipActive : styles.catChipInactive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.catChipText, isActive && styles.catChipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Dynamic Fields */}
        <Text style={[Typography.caption, styles.sectionHeader]}>BIDANG KREDENSIAL</Text>
        <View style={styles.fieldsList}>
          {fields.map((field) => (
            <View key={field.id} style={styles.fieldBox}>
              <View style={styles.fieldInputs}>
                <TextInput
                  style={styles.fieldLabelInput}
                  value={field.label}
                  onChangeText={(val) => handleUpdateField(field.id, 'label', val)}
                  placeholder="Nama Bidang"
                  placeholderTextColor={Colors.pencilGray}
                />
                <TextInput
                  style={styles.fieldValueInput}
                  value={field.value}
                  onChangeText={(val) => handleUpdateField(field.id, 'value', val)}
                  placeholder="Rahasia atau Nilai"
                  placeholderTextColor={Colors.pencilGray}
                />
              </View>

              <TouchableOpacity
                onPress={() => handleRemoveField(field.id)}
                style={styles.removeFieldBtn}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              >
                <X size={18} color={Colors.fadedGray} />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* + Add Field Button */}
        <TouchableOpacity style={styles.addFieldBtn} onPress={handleAddField} activeOpacity={0.7}>
          <Text style={styles.addFieldBtnText}>+ Tambah Bidang</Text>
        </TouchableOpacity>

        {/* Password Rotation Reminder Row */}
        <View style={styles.reminderRow}>
          <View style={styles.reminderIconBox}>
            <Bell size={20} color={Colors.eagerGreen} />
          </View>
          <TouchableOpacity
            style={styles.reminderTexts}
            onPress={() => setIsReminderModalVisible(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.reminderTitle}>Pengingat Rotasi Sandi</Text>
            <Text style={styles.reminderInterval}>Setiap {reminderDays} hari ▾</Text>
          </TouchableOpacity>
          <Switch
            value={reminderEnabled}
            onValueChange={setReminderEnabled}
            trackColor={{ false: Colors.border, true: Colors.eagerGreen }}
            thumbColor={Colors.paperWhite}
          />
        </View>

        {/* Primary Save Account Button */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.8}>
          <Text style={styles.saveBtnText}>Simpan Perubahan</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Rotation Reminder Modal */}
      <SelectModal
        visible={isReminderModalVisible}
        title="Pilih Pengingat Rotasi"
        options={REMINDER_OPTIONS}
        selectedValue={reminderDays}
        onSelect={(val) => setReminderDays(val)}
        onClose={() => setIsReminderModalVisible(false)}
      />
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
    marginBottom: 24,
  },
  navCancel: {
    fontSize: 16,
    color: Colors.pencilGray,
    fontWeight: '600',
  },
  navTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  navSave: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.eagerGreen,
  },
  sectionHeader: {
    marginBottom: 8,
    marginLeft: 4,
  },
  inputCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.button,
    paddingHorizontal: 16,
    height: 52,
    justifyContent: 'center',
    marginBottom: 20,
  },
  textInput: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.nightInk,
  },
  categoryScroll: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  catChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.md,
    marginRight: 8,
  },
  catChipActive: {
    backgroundColor: Colors.eagerGreen,
  },
  catChipInactive: {
    backgroundColor: Colors.surface,
  },
  catChipText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  catChipTextActive: {
    color: Colors.paperWhite,
  },
  fieldsList: {
    gap: 12,
    marginBottom: 14,
  },
  fieldBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.paperWhite,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  fieldInputs: {
    flex: 1,
  },
  fieldLabelInput: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.pencilGray,
    textTransform: 'uppercase',
  },
  fieldValueInput: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.nightInk,
    marginTop: 4,
  },
  removeFieldBtn: {
    padding: 8,
  },
  addFieldBtn: {
    height: 48,
    borderRadius: Radius.button,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  addFieldBtnText: {
    color: Colors.sparkBlue,
    fontSize: 15,
    fontWeight: '700',
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.paperWhite,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Radius.button,
    padding: 14,
    marginBottom: 28,
  },
  reminderIconBox: {
    marginRight: 12,
  },
  reminderTexts: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.charcoal,
  },
  reminderInterval: {
    fontSize: 13,
    color: Colors.sparkBlue,
    marginTop: 3,
    fontWeight: '600',
  },
  saveBtn: {
    height: 54,
    backgroundColor: Colors.eagerGreen,
    borderRadius: Radius.button,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnText: {
    color: Colors.paperWhite,
    fontSize: 16,
    fontWeight: '700',
  },
});
