export type FieldType = 'text' | 'password' | 'pin' | 'number' | 'url';

export interface CredentialField {
  id: string;
  label: string;
  value: string;
  type: FieldType;
  isSecret: boolean;
  isPrimary?: boolean;
}

export type AccountCategory =
  | 'Pribadi'
  | 'Pekerjaan'
  | 'Keuangan'
  | 'Lainnya'
  | 'Hiburan'
  | 'Personal'
  | 'Work'
  | 'Finance'
  | 'Other';

export interface Account {
  id: string;
  name: string;
  category: AccountCategory;
  icon: string;
  color: string;
  isFavorite: boolean;
  reminderIntervalDays: number | null; // e.g. 90 days, null if disabled
  lastRotatedAt: string; // ISO date string
  createdAt: string;
  updatedAt: string;
  fields: CredentialField[];
}

export interface NotificationSettings {
  enabled: boolean;
  defaultIntervalDays: number; // 30, 60, 90, 180
  advanceDays: number; // 1, 3, 7
  alertOverdue: boolean;
  scheduledTime: string; // e.g. "09:00"
  hideAccountNames: boolean; // privacy on lockscreen
  quietHoursEnabled: boolean;
  quietStart: string; // "22:00"
  quietEnd: string; // "07:00"
}

export type AutoLockDuration = 'immediate' | '1m' | '5m' | 'never';
export type ClipboardTimeout = '15s' | '30s' | '60s' | 'never';

export interface SecuritySettings {
  biometricEnabled: boolean;
  autoLockDuration: AutoLockDuration;
  clipboardTimeout: ClipboardTimeout;
}
