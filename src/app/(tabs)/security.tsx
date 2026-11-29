import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
} from 'react-native';
import { ShieldCheck, AlertTriangle, Clock, ChevronRight, CheckCircle2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Typography } from '../../constants/theme';
import { useVaultStore } from '../../stores/vaultStore';
import { BrandIcon } from '../../components/BrandIcon';
import { Account } from '../../types';
import { AccountDetailModal } from '../../components/AccountDetailModal';
import { AccountFormModal } from '../../components/AccountFormModal';
import { DeleteConfirmModal } from '../../components/DeleteConfirmModal';

export default function SecurityAuditScreen() {
  const insets = useSafeAreaInsets();
  const { accounts, updateAccount, deleteAccount } = useVaultStore();

  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [deletingAccount, setDeletingAccount] = useState<Account | null>(null);

  // Calculate audit stats
  const overdueAccounts = accounts.filter((acc) => {
    if (!acc.reminderIntervalDays) return false;
    const lastRotated = new Date(acc.lastRotatedAt).getTime();
    const intervalMs = acc.reminderIntervalDays * 24 * 60 * 60 * 1000;
    const dueDate = lastRotated + intervalMs;
    return dueDate < Date.now();
  });

  const weakAccounts = accounts.filter((acc) => {
    const pwdField = acc.fields.find(
      (f) => f.type === 'password' || f.isSecret || f.label.toLowerCase().includes('sandi')
    );
    if (!pwdField) return false;
    return pwdField.value.length < 10;
  });

  const totalScore = Math.max(
    20,
    100 - overdueAccounts.length * 15 - weakAccounts.length * 10
  );

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 8, 20) }]}>
      <StatusBar barStyle="dark-content" />

      {/* Top Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Keamanan</Text>
      </View>

      <FlatList
        data={overdueAccounts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Math.max(insets.bottom, 10) + 40 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Health Score Card */}
            <View style={styles.scoreCard}>
              <View style={styles.scoreIconCircle}>
                <ShieldCheck size={36} color={Colors.eagerGreen} strokeWidth={2.4} />
              </View>
              <View style={styles.scoreTexts}>
                <Text style={styles.scoreLabel}>Kesehatan Brankas</Text>
                <Text style={styles.scoreValue}>{totalScore}% Aman</Text>
                <Text style={styles.scoreSubtext}>
                  {overdueAccounts.length === 0 && weakAccounts.length === 0
                    ? 'Semua sandi terlindungi dengan sangat baik.'
                    : `${overdueAccounts.length} sandi perlu rotasi, ${weakAccounts.length} sandi lemah.`}
                </Text>
              </View>
            </View>

            {/* Quick Metrics Bar */}
            <View style={styles.metricsRow}>
              <View style={styles.metricCard}>
                <Clock size={20} color="#ff9900" />
                <Text style={styles.metricNumber}>{overdueAccounts.length}</Text>
                <Text style={styles.metricTitle}>Perlu Rotasi</Text>
              </View>

              <View style={styles.metricCard}>
                <AlertTriangle size={20} color="#ff4b4b" />
                <Text style={styles.metricNumber}>{weakAccounts.length}</Text>
                <Text style={styles.metricTitle}>Sandi Lemah</Text>
              </View>

              <View style={styles.metricCard}>
                <CheckCircle2 size={20} color={Colors.eagerGreen} />
                <Text style={styles.metricNumber}>{accounts.length}</Text>
                <Text style={styles.metricTitle}>Total Akun</Text>
              </View>
            </View>

            {/* List Section Header */}
            <Text style={styles.sectionTitle}>PERLU PERHATIAN (ROTASI SANDI)</Text>
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <CheckCircle2 size={44} color={Colors.eagerGreen} strokeWidth={2} />
            <Text style={styles.emptyTitle}>Semua Sandi Segar!</Text>
            <Text style={styles.emptySubtitle}>
              Tidak ada kata sandi yang jatuh tempo atau terlambat dirotasi.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const lastRotated = new Date(item.lastRotatedAt).getTime();
          const intervalMs = (item.reminderIntervalDays || 90) * 24 * 60 * 60 * 1000;
          const dueDate = lastRotated + intervalMs;
          const daysOverdue = Math.max(1, Math.ceil((Date.now() - dueDate) / (24 * 60 * 60 * 1000)));

          return (
            <TouchableOpacity
              style={styles.overdueCard}
              onPress={() => setSelectedAccount(item)}
              activeOpacity={0.7}
            >
              <BrandIcon
                name={item.icon || item.name}
                color={item.color}
                backgroundColor={`${item.color}15`}
                size={22}
                boxSize={44}
              />

              <View style={styles.overdueDetails}>
                <Text style={styles.accountName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.overdueDays}>
                  Terlambat rotasi {daysOverdue} hari
                </Text>
              </View>

              <ChevronRight size={20} color={Colors.pencilGray} />
            </TouchableOpacity>
          );
        }}
      />

      {/* Account Detail Modal */}
      <AccountDetailModal
        visible={!!selectedAccount}
        account={selectedAccount}
        onClose={() => setSelectedAccount(null)}
        onEdit={() => {
          if (selectedAccount) {
            setEditingAccount(selectedAccount);
          }
        }}
        onDelete={() => {
          if (selectedAccount) {
            setDeletingAccount(selectedAccount);
          }
        }}
      />

      {/* Account Edit Modal */}
      <AccountFormModal
        visible={!!editingAccount}
        mode="edit"
        initialAccount={editingAccount}
        onClose={() => setEditingAccount(null)}
        onSave={async (data) => {
          if (editingAccount) {
            await updateAccount(editingAccount.id, {
              ...data,
              lastRotatedAt: new Date().toISOString(), // mark rotated!
            });
            if (selectedAccount?.id === editingAccount.id) {
              setSelectedAccount({
                ...selectedAccount,
                ...data,
                lastRotatedAt: new Date().toISOString(),
              });
            }
          }
        }}
      />

      {/* Delete Confirm Modal */}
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
  container: {
    flex: 1,
    backgroundColor: Colors.paperWhite,
    paddingHorizontal: 20,
  },
  header: {
    marginBottom: 16,
  },
  headerTitle: {
    ...Typography.titleLarge,
    fontSize: 30,
  },
  listContent: {
    paddingTop: 4,
  },
  scoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successSurface,
    borderWidth: 1.5,
    borderColor: Colors.storybookGreen,
    borderRadius: Radius.card,
    padding: 16,
    marginBottom: 16,
  },
  scoreIconCircle: {
    width: 60,
    height: 60,
    borderRadius: Radius.full,
    backgroundColor: Colors.paperWhite,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  scoreTexts: {
    flex: 1,
  },
  scoreLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.pencilGray,
  },
  scoreValue: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.eagerGreen,
    marginVertical: 2,
  },
  scoreSubtext: {
    fontSize: 13,
    color: Colors.charcoal,
    lineHeight: 18,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  metricCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  metricNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.charcoal,
    marginTop: 6,
  },
  metricTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.pencilGray,
    marginTop: 2,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.pencilGray,
    letterSpacing: 0.5,
    marginBottom: 12,
    marginLeft: 2,
  },
  overdueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.paperWhite,
    borderWidth: 1.2,
    borderColor: Colors.borderLight,
    borderRadius: Radius.button,
    padding: 14,
    marginBottom: 10,
  },
  overdueDetails: {
    flex: 1,
    marginLeft: 12,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  overdueDays: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ff4b4b',
    marginTop: 2,
  },
  emptyState: {
    paddingVertical: 48,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.charcoal,
    marginTop: 10,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.pencilGray,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
});
