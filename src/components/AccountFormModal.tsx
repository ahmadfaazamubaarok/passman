import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  Animated,
  PanResponder,
} from 'react-native';
import { Bell, Sparkles, Trash2, GripVertical } from 'lucide-react-native';
import { Colors, Radius } from '../constants/theme';
import { Account, AccountCategory, CredentialField } from '../types';
import { SelectModal, SelectOption } from './SelectModal';
import { SlideBottomSheet } from './SlideBottomSheet';
import { FloatingInput } from './FloatingInput';
import { DuolingoButton } from './DuolingoButton';
import { generatePassword } from '../services/security';

// Urutan kategori: Pribadi, Pekerjaan, Keuangan, Lainnya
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

const FIELD_SLOT = 126; // Tinggi input bertumpuk (112) + margin bawah (14)

interface CredentialRowProps {
  field: CredentialField;
  index: number;
  totalFields: number;
  shiftY?: Animated.Value;
  onUpdateField: (index: number, key: keyof CredentialField, val: any) => void;
  onGeneratePassword: (index: number) => void;
  onRemoveField: (index: number) => void;
  onDragStart: (index: number) => void;
  onDragMove: (dy: number) => void;
  onDragEnd: () => void;
}

const CredentialRowWithHolder: React.FC<CredentialRowProps> = ({
  field,
  index,
  totalFields,
  shiftY,
  onUpdateField,
  onGeneratePassword,
  onRemoveField,
  onDragStart,
  onDragMove,
  onDragEnd,
}) => {
  const dragY = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fallbackZero = useRef(new Animated.Value(0)).current;
  const activeShiftY = shiftY || fallbackZero;
  const rowTranslateY = Animated.add(dragY, activeShiftY);

  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);

  const propsRef = useRef({
    index,
    onDragStart,
    onDragMove,
    onDragEnd,
  });
  propsRef.current = {
    index,
    onDragStart,
    onDragMove,
    onDragEnd,
  };

  // Holder PanResponder untuk drag & drop reorder posisi baris input
  const holderPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,

      onPanResponderGrant: () => {
        isDraggingRef.current = true;
        dragY.setValue(0);
        setIsDragging(true);

        Animated.spring(scaleAnim, {
          toValue: 1.02,
          useNativeDriver: true,
          friction: 6,
        }).start();

        if (propsRef.current.onDragStart) {
          propsRef.current.onDragStart(propsRef.current.index);
        }
      },

      onPanResponderMove: (_, gestureState) => {
        dragY.setValue(gestureState.dy);
        if (propsRef.current.onDragMove) {
          propsRef.current.onDragMove(gestureState.dy);
        }
      },

      onPanResponderTerminationRequest: () => false,

      onPanResponderRelease: () => {
        if (propsRef.current.onDragEnd) {
          propsRef.current.onDragEnd();
        }

        Animated.spring(dragY, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 4,
        }).start();

        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          friction: 6,
        }).start();

        isDraggingRef.current = false;
        setIsDragging(false);
      },

      onPanResponderTerminate: () => {
        if (propsRef.current.onDragEnd) {
          propsRef.current.onDragEnd();
        }

        Animated.spring(dragY, {
          toValue: 0,
          useNativeDriver: true,
        }).start();

        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
        }).start();

        isDraggingRef.current = false;
        setIsDragging(false);
      },
    })
  ).current;

  return (
    <Animated.View
      style={[
        styles.fieldBlockRow,
        isDragging && styles.fieldBlockRowDragging,
        {
          transform: [
            { translateY: rowTranslateY },
            { scale: scaleAnim },
          ],
          zIndex: isDragging ? 99 : 1,
          elevation: isDragging ? 10 : 0,
        },
      ]}
    >
      {/* Kiri: Bidang input Key-Value yang menempel atas-bawah */}
      <View style={styles.stackedInputGroup}>
        <FloatingInput
          label="Nama Bidang"
          value={field.label}
          onChangeText={(val) => onUpdateField(index, 'label', val)}
          containerStyle={styles.topAttachedInput}
        />
        <FloatingInput
          label="Kata Sandi"
          value={field.value}
          onChangeText={(val) => onUpdateField(index, 'value', val)}
          isPassword={true}
          containerStyle={styles.bottomAttachedInput}
          rightAction={
            <TouchableOpacity
              style={styles.shortcutBtn}
              onPress={() => onGeneratePassword(index)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Sparkles size={18} color={Colors.sparkBlue} strokeWidth={2.2} />
            </TouchableOpacity>
          }
        />
      </View>

      {/* Kanan: Kolom Aksi dengan Holder (Atas) & Tombol Hapus (Bawah) */}
      <View style={styles.fieldActionCol}>
        {/* Holder untuk menggeser urutan */}
        <View
          style={[styles.actionBtnBox, styles.holderBox, isDragging && styles.holderBoxActive]}
          {...holderPanResponder.panHandlers}
        >
          <GripVertical
            size={20}
            color={isDragging ? Colors.eagerGreen : Colors.charcoal}
            strokeWidth={2.2}
          />
        </View>

        {/* Tombol Hapus berada persis di bawah holder */}
        <TouchableOpacity
          style={[
            styles.actionBtnBox,
            styles.deleteBox,
            totalFields <= 1 && styles.deleteBoxDisabled,
          ]}
          onPress={() => onRemoveField(index)}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          disabled={totalFields <= 1}
        >
          <Trash2
            size={18}
            color={totalFields <= 1 ? Colors.border : Colors.danger}
            strokeWidth={2.2}
          />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

interface AccountFormModalProps {
  visible: boolean;
  mode: 'create' | 'edit';
  initialAccount?: Account | null;
  onClose: () => void;
  onSave: (data: {
    name: string;
    category: AccountCategory;
    icon: string;
    color: string;
    reminderIntervalDays: number | null;
    fields: CredentialField[];
  }) => Promise<void>;
}

export const AccountFormModal: React.FC<AccountFormModalProps> = ({
  visible,
  mode,
  initialAccount,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<AccountCategory>('Pribadi');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderDays, setReminderDays] = useState(30);
  const [isReminderModalVisible, setIsReminderModalVisible] = useState(false);

  // Template bawaan 1 saja: Kata Sandi
  const [fields, setFields] = useState<CredentialField[]>([
    { id: 'f-1', label: 'Kata Sandi', value: '', type: 'password', isSecret: true, isPrimary: true },
  ]);

  useEffect(() => {
    if (visible) {
      if (mode === 'edit' && initialAccount) {
        setName(initialAccount.name);
        setCategory(initialAccount.category);
        setReminderEnabled(initialAccount.reminderIntervalDays !== null);
        setReminderDays(initialAccount.reminderIntervalDays || 30);
        setFields(
          initialAccount.fields && initialAccount.fields.length > 0
            ? initialAccount.fields
            : [{ id: 'f-1', label: 'Kata Sandi', value: '', type: 'password', isSecret: true, isPrimary: true }]
        );
      } else {
        setName('');
        setCategory('Pribadi');
        setReminderEnabled(true);
        setReminderDays(30);
        setFields([
          { id: `f-${Date.now()}`, label: 'Kata Sandi', value: '', type: 'password', isSecret: true, isPrimary: true },
        ]);
      }
    }
  }, [visible, mode, initialAccount]);

  const handleAddField = () => {
    setFields([
      ...fields,
      {
        id: `f-${Date.now()}-${fields.length}`,
        label: 'Nama Bidang',
        value: '',
        type: 'password',
        isSecret: true,
      },
    ]);
  };

  const handleRemoveField = (index: number) => {
    if (fields.length <= 1) {
      Alert.alert('Perhatian', 'Minimal harus ada 1 bidang kredensial.');
      return;
    }
    setFields(fields.filter((_, idx) => idx !== index));
  };

  // Reorder Drag & Drop states untuk baris input kredensial
  const [draggingFieldIndex, setDraggingFieldIndex] = useState<number | null>(null);
  const [hoverFieldIndex, setHoverFieldIndex] = useState<number | null>(null);
  const draggingFieldRef = useRef<number | null>(null);
  const hoverFieldRef = useRef<number | null>(null);
  const fieldPlaceholderAnim = useRef(new Animated.Value(0)).current;
  const fieldShiftAnims = useRef<Animated.Value[]>([]).current;

  while (fieldShiftAnims.length < fields.length) {
    fieldShiftAnims.push(new Animated.Value(0));
  }

  const handleFieldDragStart = (idx: number) => {
    draggingFieldRef.current = idx;
    hoverFieldRef.current = idx;
    setDraggingFieldIndex(idx);
    setHoverFieldIndex(idx);
    fieldPlaceholderAnim.setValue(0);
    fieldShiftAnims.forEach((anim) => {
      anim.stopAnimation();
      anim.setValue(0);
    });
  };

  const handleFieldDragMove = (dy: number) => {
    const curDrag = draggingFieldRef.current;
    if (curDrag === null) return;
    let slotOffset = 0;
    if (dy > 25) {
      slotOffset = Math.max(1, Math.round((dy - 25) / FIELD_SLOT) + 1);
    } else if (dy < -25) {
      slotOffset = Math.min(-1, Math.round((dy + 25) / FIELD_SLOT) - 1);
    }
    const newHover = Math.max(0, Math.min(fields.length - 1, curDrag + slotOffset));

    if (newHover !== hoverFieldRef.current) {
      hoverFieldRef.current = newHover;
      setHoverFieldIndex(newHover);

      const targetPlaceholderY = (newHover - curDrag) * FIELD_SLOT;
      Animated.spring(fieldPlaceholderAnim, {
        toValue: targetPlaceholderY,
        useNativeDriver: true,
        bounciness: 4,
      }).start();

      fields.forEach((_, i) => {
        if (i === curDrag) return;
        let targetShift = 0;
        if (curDrag < newHover) {
          if (i > curDrag && i <= newHover) {
            targetShift = -FIELD_SLOT;
          }
        } else if (curDrag > newHover) {
          if (i >= newHover && i < curDrag) {
            targetShift = FIELD_SLOT;
          }
        }
        if (fieldShiftAnims[i]) {
          Animated.spring(fieldShiftAnims[i], {
            toValue: targetShift,
            useNativeDriver: true,
            bounciness: 4,
          }).start();
        }
      });
    }
  };

  const handleFieldDragEnd = () => {
    const fromIdx = draggingFieldRef.current;
    const toIdx = hoverFieldRef.current;
    if (fromIdx !== null && toIdx !== null && fromIdx !== toIdx) {
      const newFields = [...fields];
      const [moved] = newFields.splice(fromIdx, 1);
      newFields.splice(toIdx, 0, moved);
      setFields(newFields);

      fieldShiftAnims.forEach((anim) => {
        anim.stopAnimation();
        anim.setValue(0);
      });
    } else {
      fieldShiftAnims.forEach((anim) => {
        Animated.spring(anim, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 4,
        }).start();
      });
    }
    draggingFieldRef.current = null;
    hoverFieldRef.current = null;
    setDraggingFieldIndex(null);
    setHoverFieldIndex(null);
  };

  const handleGenerateFieldPassword = (index: number) => {
    const newPwd = generatePassword({ length: 16, uppercase: true, lowercase: true, numbers: true, symbols: true });
    handleUpdateField(index, 'value', newPwd);
  };

  const handleUpdateField = (index: number, key: keyof CredentialField, val: any) => {
    const updated = [...fields];
    updated[index] = { ...updated[index], [key]: val };
    setFields(updated);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Wajib Diisi', 'Silakan masukkan nama item.');
      return;
    }

    const assignedFields: CredentialField[] = fields.map((f, i) => ({
      ...f,
      id: f.id || `f-${Date.now()}-${i}`,
      isPrimary: i === 0,
    }));

    const colorMap: Record<AccountCategory, string> = {
      Pribadi: '#1cb0f6',
      Pekerjaan: '#24292e',
      Keuangan: '#00569e',
      Lainnya: '#58cc02',
      Hiburan: '#e50914',
      Personal: '#1cb0f6',
      Work: '#24292e',
      Finance: '#00569e',
      Other: '#58cc02',
    };

    const iconMap: Record<AccountCategory, string> = {
      Pribadi: 'globe',
      Pekerjaan: 'briefcase',
      Keuangan: 'landmark',
      Lainnya: 'key',
      Hiburan: 'film',
      Personal: 'globe',
      Work: 'briefcase',
      Finance: 'landmark',
      Other: 'key',
    };

    await onSave({
      name: name.trim(),
      category,
      icon: iconMap[category] || 'key',
      color: colorMap[category] || '#58cc02',
      reminderIntervalDays: reminderEnabled ? reminderDays : null,
      fields: assignedFields,
    });

    onClose();
  };

  return (
    <>
      <SlideBottomSheet
        visible={visible}
        title={mode === 'create' ? 'Tambah Item' : 'Edit Item'}
        onClose={onClose}
        maxHeight="92%"
      >
        <ScrollView
          style={styles.formScroll}
          contentContainerStyle={styles.formContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          scrollEnabled={draggingFieldIndex === null}
        >
          {/* Floating Input: Nama Item (placeholder maks 2 kata) */}
          <FloatingInput
            label="Nama Item"
            value={name}
            onChangeText={setName}
          />

          {/* Pilihan Kategori: 1 baris saja, bisa digeser horizontal jika sempit */}
          <Text style={styles.sectionHeader}>KATEGORI</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
            style={styles.categoryScrollView}
          >
            {CATEGORIES.map((cat) => {
              const isActive = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catChip, isActive ? styles.catChipActive : styles.catChipInactive]}
                  onPress={() => setCategory(cat)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.catChipText, isActive && styles.catChipTextActive]}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Bidang Kredensial Menempel Atas-Bawah, Holder & Delete di Sisi Kanan */}
          <Text style={styles.sectionHeader}>BIDANG KREDENSIAL</Text>
          <View style={styles.fieldsContainer}>
            {/* Bayangan Transparan (Placeholder slot target saat baris input digeser) */}
            {draggingFieldIndex !== null && (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.placeholderBox,
                  {
                    top: draggingFieldIndex * FIELD_SLOT,
                    transform: [{ translateY: fieldPlaceholderAnim }],
                  },
                ]}
              >
                <View style={styles.placeholderInner}>
                  <Text style={styles.placeholderText}>Lepas di sini</Text>
                </View>
              </Animated.View>
            )}

            {fields.map((field, idx) => (
              <CredentialRowWithHolder
                key={field.id}
                field={field}
                index={idx}
                totalFields={fields.length}
                shiftY={fieldShiftAnims[idx]}
                onUpdateField={handleUpdateField}
                onGeneratePassword={handleGenerateFieldPassword}
                onRemoveField={handleRemoveField}
                onDragStart={handleFieldDragStart}
                onDragMove={handleFieldDragMove}
                onDragEnd={handleFieldDragEnd}
              />
            ))}
          </View>

          {/* + Tambah Bidang Button (Duolingo 3D style) */}
          <DuolingoButton
            title="+ Tambah Bidang"
            onPress={handleAddField}
            variant="surface"
            height={46}
            style={{ marginBottom: 20 }}
          />

          {/* Pengingat Rotasi Sandi Row */}
          <View style={styles.reminderRow}>
            <View style={styles.reminderIconBox}>
              <Bell size={22} color={Colors.eagerGreen} />
            </View>
            <TouchableOpacity
              style={styles.reminderTexts}
              onPress={() => setIsReminderModalVisible(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.reminderTitle}>Pengingat Rotasi Sandi</Text>
              <Text style={styles.reminderInterval}>
                {REMINDER_OPTIONS.find((o) => o.value === reminderDays)?.label || `Setiap ${reminderDays} hari`} ▾
              </Text>
            </TouchableOpacity>
            <Switch
              value={reminderEnabled}
              onValueChange={setReminderEnabled}
              trackColor={{ false: Colors.border, true: Colors.eagerGreen }}
              thumbColor={Colors.paperWhite}
            />
          </View>

          {/* Primary Submit Button (Duolingo 3D style) */}
          <DuolingoButton
            title={mode === 'create' ? 'Simpan Item Baru' : 'Simpan Perubahan'}
            onPress={handleSave}
            variant="primary"
            height={54}
          />
        </ScrollView>
      </SlideBottomSheet>

      {/* Select Interval Modal */}
      <SelectModal
        visible={isReminderModalVisible}
        title="Pilih Pengingat Rotasi"
        options={REMINDER_OPTIONS}
        selectedValue={reminderDays}
        onSelect={(val) => setReminderDays(val)}
        onClose={() => setIsReminderModalVisible(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  formScroll: {
    flexGrow: 0,
    width: '100%',
  },
  formContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.pencilGray,
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 4,
    marginLeft: 2,
    textTransform: 'uppercase',
  },
  categoryScrollView: {
    marginBottom: 20,
  },
  categoryScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 10,
  },
  catChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  catChipActive: {
    backgroundColor: Colors.eagerGreen,
    borderColor: Colors.eagerGreen,
  },
  catChipInactive: {
    backgroundColor: Colors.surface,
  },
  catChipText: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.charcoal,
  },
  catChipTextActive: {
    color: Colors.paperWhite,
  },
  fieldsContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  fieldBlockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.paperWhite,
    marginBottom: 14,
    borderRadius: Radius.button,
  },
  fieldBlockRowDragging: {
    shadowColor: Colors.charcoal,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 10,
  },
  placeholderBox: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 112,
    zIndex: 0,
  },
  placeholderInner: {
    flex: 1,
    borderRadius: Radius.button,
    backgroundColor: 'rgba(88, 204, 2, 0.08)',
    borderWidth: 2,
    borderColor: Colors.eagerGreen,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.eagerGreen,
    letterSpacing: 0.5,
  },
  stackedInputGroup: {
    flex: 1,
  },
  topAttachedInput: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 0.6,
    marginBottom: 0,
  },
  bottomAttachedInput: {
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderTopWidth: 0.6,
    marginBottom: 0,
  },
  shortcutBtn: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#eaf6fd',
    marginRight: 4,
  },
  fieldActionCol: {
    marginLeft: 10,
    justifyContent: 'space-between',
    height: 112,
  },
  actionBtnBox: {
    width: 44,
    height: 52,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  holderBox: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  holderBoxActive: {
    backgroundColor: `${Colors.eagerGreen}20`,
    borderColor: Colors.eagerGreen,
  },
  deleteBox: {
    backgroundColor: Colors.dangerSurface,
    borderWidth: 1.5,
    borderColor: '#ffcdd2',
  },
  deleteBoxDisabled: {
    opacity: 0.35,
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: Radius.card,
    padding: 14,
    marginBottom: 24,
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
    color: Colors.sparkBlue,
    marginTop: 2,
  },
});
