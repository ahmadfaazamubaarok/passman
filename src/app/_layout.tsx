import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../stores/authStore';
import { useVaultStore } from '../stores/vaultStore';
import { useSettingsStore } from '../stores/settingsStore';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const { isLocked } = useAuthStore();
  const { loadAccounts } = useVaultStore();
  const { loadSettings } = useSettingsStore();

  useEffect(() => {
    loadAccounts();
    loadSettings();
  }, []);

  useEffect(() => {
    // Tangani interaksi saat notifikasi ditekan oleh pengguna
    const handleNotificationInteraction = (response: any) => {
      try {
        const data = response?.notification?.request?.content?.data;
        if (!isLocked) {
          if (data?.accountId) {
            router.push('/(tabs)');
          } else {
            router.push('/(tabs)/notifications');
          }
        }
      } catch {
        // Safe fallback
      }
    };

    // 1. Dengarkan respons saat notifikasi diketuk (foreground / background)
    let subscription: any;
    try {
      const Notifications = require('expo-notifications');
      subscription = Notifications.addNotificationResponseReceivedListener(handleNotificationInteraction);
      Notifications.getLastNotificationResponseAsync?.()
        ?.then((response: any) => {
          if (response) handleNotificationInteraction(response);
        })
        ?.catch(() => {});
    } catch {
      // Safe fallback bila notification module tidak tersedia di platform
    }

    return () => {
      if (subscription?.remove) {
        subscription.remove();
      }
    };
  }, [isLocked, router]);

  useEffect(() => {
    const inUnlockScreen = segments[0] === 'unlock';

    if (isLocked && !inUnlockScreen) {
      router.replace('/unlock');
    } else if (!isLocked && inUnlockScreen) {
      router.replace('/(tabs)');
    }
  }, [isLocked, segments]);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#ffffff' },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="unlock" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="account/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="account/new" options={{ headerShown: false, presentation: 'modal' }} />
        <Stack.Screen name="account/edit/[id]" options={{ headerShown: false, presentation: 'modal' }} />
        <Stack.Screen name="notifications/settings" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
