import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { Account, NotificationSettings } from '../types';

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
} catch {
  // Safe fallback jika berjalan di lingkungan tanpa notification handler
}

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  } catch {
    return false;
  }
}

export async function schedulePasswordReminder(
  account: Account,
  settings: NotificationSettings
): Promise<string | null> {
  if (!settings.enabled || !account.reminderIntervalDays) {
    return null;
  }

  try {
    const hasPermission = await requestNotificationPermission();
    if (!hasPermission) return null;

    // Calculate trigger time
    const lastRotated = new Date(account.lastRotatedAt).getTime();
    const intervalMs = account.reminderIntervalDays * 24 * 60 * 60 * 1000;
    const advanceMs = settings.advanceDays * 24 * 60 * 60 * 1000;
    const triggerTime = lastRotated + intervalMs - advanceMs;

    const secondsUntilTrigger = Math.max(10, Math.floor((triggerTime - Date.now()) / 1000));

    const title = 'Passman Security Alert';
    const body = settings.hideAccountNames
      ? 'An account credential is due for rotation. Open Passman to review.'
      : `Your ${account.name} password is due for rotation. Open Passman to update.`;

    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { accountId: account.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: secondsUntilTrigger,
      },
    });

    return identifier;
  } catch {
    return null;
  }
}
