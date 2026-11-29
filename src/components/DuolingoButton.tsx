import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { Colors, Radius } from '../constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'surface' | 'outline';

interface DuolingoButtonProps {
  title?: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  disabled?: boolean;
  height?: number;
}

export const DuolingoButton: React.FC<DuolingoButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  style,
  textStyle,
  icon,
  children,
  disabled = false,
  height = 50,
}) => {
  const getTheme = () => {
    switch (variant) {
      case 'primary':
        return {
          bg: Colors.eagerGreen,
          border: '#46a302',
          textColor: Colors.paperWhite,
        };
      case 'secondary':
        return {
          bg: Colors.sparkBlue,
          border: '#1899d6',
          textColor: Colors.paperWhite,
        };
      case 'danger':
        return {
          bg: Colors.danger,
          border: '#d32f2f',
          textColor: Colors.paperWhite,
        };
      case 'outline':
        return {
          bg: Colors.paperWhite,
          border: '#e5e5e5',
          textColor: Colors.sparkBlue,
        };
      case 'surface':
      default:
        return {
          bg: '#f7f9fa',
          border: '#d8dcde',
          textColor: Colors.charcoal,
        };
    }
  };

  const theme = getTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        {
          height,
          backgroundColor: theme.bg,
          borderTopColor: theme.border,
          borderLeftColor: theme.border,
          borderRightColor: theme.border,
          borderBottomColor: theme.border,
        },
        pressed ? styles.pressed : styles.unpressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.contentRow}>
        {icon && <View style={styles.iconBox}>{icon}</View>}
        {title ? (
          <Text style={[styles.text, { color: theme.textColor }, textStyle]}>
            {title}
          </Text>
        ) : (
          children
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.button,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  unpressed: {
    borderBottomWidth: 4,
    transform: [{ translateY: 0 }],
  },
  pressed: {
    borderBottomWidth: 1,
    transform: [{ translateY: 3 }],
  },
  disabled: {
    opacity: 0.5,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBox: {
    marginRight: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
