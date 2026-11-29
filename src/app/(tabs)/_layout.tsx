import React, { useEffect } from 'react';
import { Platform, Pressable } from 'react-native';
import { Tabs } from 'expo-router';
import { Key, Bell, Zap, Settings } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/theme';
import { useNotificationStore } from '../../stores/notificationStore';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { unreadCount, loadNotifications } = useNotificationStore();

  useEffect(() => {
    loadNotifications();
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.eagerGreen,
        tabBarInactiveTintColor: Colors.pencilGray,
        tabBarButton: ({ ref, style, ...restProps }: any) => (
          <Pressable
            {...restProps}
            android_ripple={{
              color: 'rgba(88, 204, 2, 0.18)', // Hijau Duolingo lembut & transparan (bukan abu-abu solid)
              borderless: true,
              radius: 30,
            }}
            style={({ pressed }) => [
              style,
              pressed && Platform.OS !== 'android' && {
                backgroundColor: 'rgba(88, 204, 2, 0.12)',
                borderRadius: 20,
              },
            ]}
          />
        ),
        tabBarStyle: {
          backgroundColor: Colors.paperWhite,
          borderTopWidth: 1,
          borderTopColor: Colors.borderLight,
          height: 60 + Math.max(insets.bottom, 10),
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 8,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.05,
          shadowRadius: 4,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Sandi',
          tabBarIcon: ({ color, focused }) => (
            <Key size={23} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Notifikasi',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: Colors.danger,
            color: Colors.paperWhite,
            fontSize: 10,
            fontWeight: '700',
            lineHeight: 14,
          },
          tabBarIcon: ({ color, focused }) => (
            <Bell size={23} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="generator"
        options={{
          title: 'Generator',
          tabBarIcon: ({ color, focused }) => (
            <Zap size={23} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Pengaturan',
          tabBarIcon: ({ color, focused }) => (
            <Settings size={23} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="security"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
