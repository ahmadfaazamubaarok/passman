import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Copy, Check, Star } from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Typography } from '../../constants/theme';
import { useVaultStore } from '../../stores/vaultStore';
import { BrandIcon } from '../../components/BrandIcon';
import { Account } from '../../types';

export default function FavoritesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { accounts } = useVaultStore();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const favoriteAccounts = accounts.filter((acc) => acc.isFavorite);

  const handleCopyPrimary = async (account: Account, e: any) => {
    e.stopPropagation();
    const primaryField =
      account.fields.find((f) => f.isPrimary) ||
      account.fields.find((f) => f.type === 'password') ||
      account.fields[0];

    if (primaryField) {
      await Clipboard.setStringAsync(primaryField.value);
      setCopiedId(account.id);
      setTimeout(() => setCopiedId(null), 1500);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 8, 20) }]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Favorit</Text>
      </View>

      <FlatList
        data={favoriteAccounts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.accountsList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Star size={48} color={Colors.fadedGray} strokeWidth={1.5} />
            <Text style={styles.emptyText}>Belum ada akun favorit</Text>
            <Text style={styles.emptySubtext}>
              Ketuk ikon bintang pada akun mana pun untuk menyematkannya di sini.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const primaryField =
            item.fields.find((f) => f.isPrimary) ||
            item.fields.find((f) => f.type === 'text') ||
            item.fields[0];

          return (
            <TouchableOpacity
              style={styles.accountRow}
              onPress={() => router.push(`/account/${item.id}`)}
              activeOpacity={0.7}
            >
              <BrandIcon
                name={item.icon || item.name}
                color={item.color}
                backgroundColor={`${item.color}15`}
                size={22}
                boxSize={46}
              />

              <View style={styles.accountDetails}>
                <Text style={styles.accountName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.accountUser} numberOfLines={1}>
                  {primaryField ? primaryField.value : 'Tanpa nama pengguna'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.copyBtn}
                onPress={(e) => handleCopyPrimary(item, e)}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              >
                {copiedId === item.id ? (
                  <Check size={20} color={Colors.eagerGreen} />
                ) : (
                  <Copy size={20} color={Colors.sparkBlue} />
                )}
              </TouchableOpacity>
            </TouchableOpacity>
          );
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
    marginBottom: 20,
  },
  headerTitle: {
    ...Typography.titleLarge,
    fontSize: 30,
  },
  accountsList: {
    paddingBottom: 28,
    gap: 12,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.paperWhite,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Radius.button,
    padding: 12,
  },
  accountDetails: {
    flex: 1,
    marginLeft: 14,
    marginRight: 8,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  accountUser: {
    fontSize: 13,
    color: Colors.pencilGray,
    marginTop: 3,
  },
  copyBtn: {
    padding: 8,
  },
  emptyState: {
    paddingVertical: 80,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.charcoal,
    marginTop: 14,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.pencilGray,
    marginTop: 6,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
});
