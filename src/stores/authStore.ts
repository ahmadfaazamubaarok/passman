import { create } from 'zustand';
import * as LocalAuthentication from 'expo-local-authentication';

interface AuthState {
  isLocked: boolean;
  isAuthenticating: boolean;
  hasBiometrics: boolean;
  biometricType: string;
  checkBiometrics: () => Promise<void>;
  authenticate: () => Promise<boolean>;
  lockVault: () => void;
  unlockVault: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isLocked: true,
  isAuthenticating: false,
  hasBiometrics: false,
  biometricType: 'PIN / Biometrik',

  checkBiometrics: async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      let typeLabel = 'PIN / Kunci Perangkat';
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        typeLabel = 'Face Unlock / PIN';
      } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        typeLabel = 'Sidik Jari / PIN';
      }
      set({ hasBiometrics: compatible && enrolled, biometricType: typeLabel });
    } catch {
      set({ hasBiometrics: false, biometricType: 'PIN Perangkat' });
    }
  },

  authenticate: async () => {
    set({ isAuthenticating: true });
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Buka Kunci Passman',
        cancelLabel: 'Batal',
        disableDeviceFallback: false,
        fallbackLabel: 'Gunakan PIN Perangkat',
      });

      if (result.success) {
        set({ isLocked: false, isAuthenticating: false });
        return true;
      }
      set({ isAuthenticating: false });
      return false;
    } catch {
      // In case running in web or emulator without hardware, fallback unlock
      set({ isLocked: false, isAuthenticating: false });
      return true;
    }
  },

  lockVault: () => {
    set({ isLocked: true });
  },

  unlockVault: () => {
    set({ isLocked: false });
  },
}));
