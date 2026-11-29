import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Pressable,
  FlatList,
  ScrollView,
  Animated,
  StatusBar,
} from 'react-native';
import { Search, Plus } from 'lucide-react-native';
import { useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Typography } from '../../constants/theme';
import { useVaultStore, normalizeCategory } from '../../stores/vaultStore';
import { Account, AccountCategory } from '../../types';
import { SwipeableAccountCard } from '../../components/SwipeableAccountCard';
import { AccountFormModal } from '../../components/AccountFormModal';
import { AccountDetailModal } from '../../components/AccountDetailModal';
import { DeleteConfirmModal } from '../../components/DeleteConfirmModal';

// Urutan kategori: Semua, Pribadi, Pekerjaan, Keuangan, Lainnya
const CATEGORIES: string[] = ['Semua', 'Pribadi', 'Pekerjaan', 'Keuangan', 'Lainnya'];
const CARD_SLOT = 84; // Tinggi kartu (72) + margin bawah (12)

export default function VaultScreen() {
  const insets = useSafeAreaInsets();
  const { openAccountId } = useLocalSearchParams<{ openAccountId?: string }>();
  const {
    accounts,
    loadAccounts,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    addAccount,
    updateAccount,
    deleteAccount,
    reorderAccounts,
    markRotated,
  } = useVaultStore();

  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [deletingAccount, setDeletingAccount] = useState<Account | null>(null);

  // Reorder Drag & Drop states
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const draggingIndexRef = useRef<number | null>(null);
  const hoverIndexRef = useRef<number | null>(null);
  const placeholderAnim = useRef(new Animated.Value(0)).current;
  const shiftAnims = useRef<Animated.Value[]>([]).current;

  useEffect(() => {
    loadAccounts();
  }, []);

  // Tangani pembukaan langsung akun saat diarahkan dari notifikasi
  useEffect(() => {
    if (openAccountId && accounts.length > 0) {
      const target = accounts.find((a) => a.id === openAccountId);
      if (target) {
        setSelectedAccount(target);
      }
    }
  }, [openAccountId, accounts]);

  const handleCopyPrimary = async (account: Account) => {
    const primaryField =
      account.fields.find((f) => f.isPrimary) ||
      account.fields[0];

    if (primaryField && primaryField.value) {
      await Clipboard.setStringAsync(primaryField.value);
      setCopiedId(account.id);
      setTimeout(() => setCopiedId(null), 1500);
    }
  };

  const filteredAccounts = accounts.filter((acc) => {
    const matchesSearch =
      acc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      acc.fields.some((f) => f.value.toLowerCase().includes(searchQuery.toLowerCase()));

    const normCat = normalizeCategory(acc.category);
    const matchesCategory =
      selectedCategory === 'Semua' ||
      selectedCategory === 'All' ||
      acc.category === selectedCategory ||
      normCat === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Pastikan Animated.Value tersedia untuk setiap baris kartu
  while (shiftAnims.length < filteredAccounts.length) {
    shiftAnims.push(new Animated.Value(0));
  }

  const handleDragStart = (idx: number) => {
    draggingIndexRef.current = idx;
    hoverIndexRef.current = idx;
    setDraggingIndex(idx);
    setHoverIndex(idx);
    placeholderAnim.setValue(0);
    // Hentikan sisa animasi shift dan nolkan langsung
    shiftAnims.forEach((anim) => {
      anim.stopAnimation();
      anim.setValue(0);
    });
  };

  const handleDragMove = (dy: number) => {
    const curDrag = draggingIndexRef.current;
    if (curDrag === null) return;
    let slotOffset = 0;
    // Ambang batas geser 25px agar sangat responsif mendeteksi slot terdekat
    if (dy > 25) {
      slotOffset = Math.max(1, Math.round((dy - 25) / CARD_SLOT) + 1);
    } else if (dy < -25) {
      slotOffset = Math.min(-1, Math.round((dy + 25) / CARD_SLOT) - 1);
    }
    const newHover = Math.max(0, Math.min(filteredAccounts.length - 1, curDrag + slotOffset));

    if (newHover !== hoverIndexRef.current) {
      hoverIndexRef.current = newHover;
      setHoverIndex(newHover);

      // Animasikan bayangan transparan (placeholder) ke posisi slot tujuan
      const targetPlaceholderY = (newHover - curDrag) * CARD_SLOT;
      Animated.spring(placeholderAnim, {
        toValue: targetPlaceholderY,
        useNativeDriver: true,
        bounciness: 4,
      }).start();

      // Animasikan pergeseran kartu-kartu lainnya untuk memberi ruang
      filteredAccounts.forEach((_, i) => {
        if (i === curDrag) return;
        let targetShift = 0;
        if (curDrag < newHover) {
          if (i > curDrag && i <= newHover) {
            targetShift = -CARD_SLOT;
          }
        } else if (curDrag > newHover) {
          if (i >= newHover && i < curDrag) {
            targetShift = CARD_SLOT;
          }
        }
        if (shiftAnims[i]) {
          Animated.spring(shiftAnims[i], {
            toValue: targetShift,
            useNativeDriver: true,
            bounciness: 4,
          }).start();
        }
      });
    }
  };

  const handleDragEnd = () => {
    const fromIdx = draggingIndexRef.current;
    const toIdx = hoverIndexRef.current;
    if (fromIdx !== null && toIdx !== null && fromIdx !== toIdx) {
      const fromItem = filteredAccounts[fromIdx];
      const toItem = filteredAccounts[toIdx];
      if (fromItem && toItem) {
        reorderAccounts(fromItem.id, toItem.id);
      }
      // Karena item sudah bertukar posisi secara fisik dalam store,
      // langsung nolkan semua animasi shift agar tidak ada offset mundur yang tersisa
      shiftAnims.forEach((anim) => {
        anim.stopAnimation();
        anim.setValue(0);
      });
    } else {
      // Jika dilepas di slot yang sama (batal tukar), kembalikan posisi tetangga dengan halus
      shiftAnims.forEach((anim) => {
        Animated.spring(anim, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 4,
        }).start();
      });
    }
    draggingIndexRef.current = null;
    hoverIndexRef.current = null;
    setDraggingIndex(null);
    setHoverIndex(null);
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      {/* FIXED Header - Tidak ikut discroll */}
      <View style={[styles.fixedHeader, { paddingTop: Math.max(insets.top + 8, 20) }]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Sandi</Text>
        </View>

        {/* Search Bar (Placeholder maks 2 kata) */}
        <View style={styles.searchBar}>
          <Search size={20} color={Colors.pencilGray} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari item"
            placeholderTextColor={Colors.pencilGray}
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
        </View>

        {/* Category Chips: Semua, Pribadi, Pekerjaan, Keuangan, Lainnya */}
        <View style={styles.chipsContainer}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={CATEGORIES}
            keyExtractor={(item) => item}
            contentContainerStyle={styles.chipsList}
            renderItem={({ item }) => {
              const isActive =
                selectedCategory === item ||
                (item === 'Semua' && (selectedCategory === 'All' || !selectedCategory));
              return (
                <TouchableOpacity
                  style={[
                    styles.chip,
                    isActive ? styles.chipActive : styles.chipInactive,
                  ]}
                  onPress={() => setSelectedCategory(item)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      isActive && styles.chipTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </View>

      {/* Items List (Mendukung drag reorder dengan bayangan transparan & pergeseran halus) */}
      <ScrollView
        style={styles.accountsScroll}
        contentContainerStyle={[
          styles.accountsList,
          { paddingBottom: Math.max(insets.bottom, 10) + 80 },
        ]}
        scrollEnabled={draggingIndex === null}
        showsVerticalScrollIndicator={false}
      >
        {filteredAccounts.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Tidak ada item ditemukan</Text>
            <Text style={styles.emptySubtext}>Ketuk tombol + di bawah untuk menambah item baru</Text>
          </View>
        ) : (
          <View style={styles.listRelativeWrapper}>
            {/* Bayangan Transparan (Placeholder slot target saat kartu digeser) */}
            {draggingIndex !== null && (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.placeholderCard,
                  {
                    top: draggingIndex * CARD_SLOT,
                    transform: [{ translateY: placeholderAnim }],
                  },
                ]}
              >
                <View style={styles.placeholderInner}>
                  <Text style={styles.placeholderText}>Lepas di sini</Text>
                </View>
              </Animated.View>
            )}

            {filteredAccounts.map((item, index) => (
              <SwipeableAccountCard
                key={item.id}
                account={item}
                index={index}
                totalItems={filteredAccounts.length}
                shiftY={shiftAnims[index]}
                onDragStart={(idx) => handleDragStart(idx)}
                onDragMove={(dy) => handleDragMove(dy)}
                onDragEnd={() => handleDragEnd()}
                onPress={() => setSelectedAccount(item)}
                onEdit={() => setEditingAccount(item)}
                onDelete={() => setDeletingAccount(item)}
                onCopy={() => handleCopyPrimary(item)}
                isCopied={copiedId === item.id}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* FAB Button di Pojok Kanan Bawah dengan Animasi 3D Duolingo */}
      <Pressable
        style={({ pressed }) => [
          styles.fabBtn,
          pressed ? styles.fabBtnPressed : styles.fabBtnUnpressed,
        ]}
        onPress={() => setIsCreateModalOpen(true)}
      >
        <Plus size={30} color={Colors.paperWhite} strokeWidth={2.8} />
      </Pressable>

      {/* Modal Tambah Item Baru */}
      <AccountFormModal
        visible={isCreateModalOpen}
        mode="create"
        onClose={() => setIsCreateModalOpen(false)}
        onSave={async (data) => {
          await addAccount({
            name: data.name,
            category: data.category,
            icon: data.icon,
            color: data.color,
            isFavorite: false,
            reminderIntervalDays: data.reminderIntervalDays,
            lastRotatedAt: new Date().toISOString(),
            fields: data.fields,
          });
        }}
      />

      {/* Modal Detail Item */}
      <AccountDetailModal
        visible={!!selectedAccount}
        account={selectedAccount}
        onClose={() => setSelectedAccount(null)}
        onEdit={() => {
          if (selectedAccount) {
            const acc = selectedAccount;
            setSelectedAccount(null);
            setTimeout(() => {
              setEditingAccount(acc);
            }, 100);
          }
        }}
        onDelete={() => {
          if (selectedAccount) {
            const acc = selectedAccount;
            setSelectedAccount(null);
            setTimeout(() => {
              setDeletingAccount(acc);
            }, 100);
          }
        }}
        onRotate={async () => {
          if (selectedAccount) {
            await markRotated(selectedAccount.id);
            const nowIso = new Date().toISOString();
            setSelectedAccount({
              ...selectedAccount,
              lastRotatedAt: nowIso,
              updatedAt: nowIso,
            });
          }
        }}
      />

      {/* Modal Edit Item (Ketika swipe kiri dari card depan) */}
      <AccountFormModal
        visible={!!editingAccount}
        mode="edit"
        initialAccount={editingAccount}
        onClose={() => setEditingAccount(null)}
        onSave={async (data) => {
          if (editingAccount) {
            await updateAccount(editingAccount.id, {
              name: data.name,
              category: data.category,
              icon: data.icon,
              color: data.color,
              reminderIntervalDays: data.reminderIntervalDays,
              fields: data.fields,
            });
            if (selectedAccount && selectedAccount.id === editingAccount.id) {
              setSelectedAccount({
                ...selectedAccount,
                ...data,
              });
            }
          }
        }}
      />

      {/* Modal Konfirmasi Hapus Akun */}
      <DeleteConfirmModal
        visible={!!deletingAccount}
        account={deletingAccount}
        onClose={() => setDeletingAccount(null)}
        onConfirmDelete={async () => {
          if (deletingAccount) {
            await deleteAccount(deletingAccount.id);
            if (selectedAccount?.id === deletingAccount.id) {
              setSelectedAccount(null);
            }
          }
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
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    zIndex: 10,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  headerTitle: {
    ...Typography.titleLarge,
    fontSize: 28,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.button,
    paddingHorizontal: 12,
    marginHorizontal: 20,
    height: 44,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: Colors.charcoal,
    fontWeight: '500',
  },
  chipsContainer: {
    marginBottom: 12,
  },
  chipsList: {
    paddingHorizontal: 20,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: Radius.md,
    backgroundColor: Colors.paperWhite,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.eagerGreen,
    borderColor: Colors.eagerGreen,
  },
  chipInactive: {
    backgroundColor: '#f7f9fa',
    borderColor: Colors.borderLight,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  chipTextActive: {
    color: Colors.paperWhite,
  },
  accountsScroll: {
    flex: 1,
  },
  accountsList: {
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  listRelativeWrapper: {
    position: 'relative',
  },
  placeholderCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 72,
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
  emptyState: {
    paddingVertical: 64,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.pencilGray,
    marginTop: 6,
  },
  fabBtn: {
    position: 'absolute',
    right: 20,
    bottom: 24, // Tepat di pojok kanan bawah
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: Colors.eagerGreen,
    justifyContent: 'center',
    alignItems: 'center',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopColor: '#46a302',
    borderLeftColor: '#46a302',
    borderRightColor: '#46a302',
    borderBottomColor: '#46a302',
    shadowColor: '#46a302',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 8,
    zIndex: 999,
  },
  fabBtnUnpressed: {
    borderBottomWidth: 5,
    transform: [{ translateY: 0 }],
  },
  fabBtnPressed: {
    borderBottomWidth: 1,
    transform: [{ translateY: 4 }],
  },
});
