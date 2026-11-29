import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Shield } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Typography } from '../constants/theme';
import { useAuthStore } from '../stores/authStore';
import { DuolingoButton } from '../components/DuolingoButton';

export default function UnlockScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isAuthenticating, authenticate, checkBiometrics } = useAuthStore();

  useEffect(() => {
    checkBiometrics();
    handleUnlock();
  }, []);

  const handleUnlock = async () => {
    const success = await authenticate();
    if (success) {
      router.replace('/(tabs)');
    }
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(insets.top + 24, 48),
          paddingBottom: Math.max(insets.bottom + 24, 48),
        },
      ]}
    >
      <View style={styles.container}>
        <View style={styles.centerContent}>
          {/* Green Glow Circle with Shield */}
          <View style={styles.badgeContainer}>
            <Shield size={50} color={Colors.eagerGreen} strokeWidth={2.5} />
          </View>

          <Text style={styles.title}>Passman</Text>
          <Text style={styles.subtitle}>Sentuh sensor sidik jari atau masukkan PIN / pola perangkat</Text>
        </View>

        {/* Big Unlock Button dengan Animasi 3D Duolingo */}
        <DuolingoButton
          variant="primary"
          height={56}
          onPress={handleUnlock}
          disabled={isAuthenticating}
        >
          {isAuthenticating ? (
            <ActivityIndicator color={Colors.paperWhite} />
          ) : (
            <Text style={styles.unlockBtnText}>Buka Kunci</Text>
          )}
        </DuolingoButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paperWhite,
  },
  container: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'space-between',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeContainer: {
    width: 104,
    height: 104,
    borderRadius: Radius.full,
    backgroundColor: Colors.storybookGreen,
    borderWidth: 2.5,
    borderColor: Colors.eagerGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
  },
  title: {
    ...Typography.titleLarge,
    fontSize: 30,
    marginBottom: 10,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.pencilGray,
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  unlockBtn: {
    height: 56,
    backgroundColor: Colors.eagerGreen,
    borderRadius: Radius.card,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.eagerGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  unlockBtnText: {
    color: Colors.paperWhite,
    fontSize: 17,
    fontWeight: '700',
  },
});
