import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Eye, EyeOff, Copy, Check } from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import { Colors, Typography } from '../constants/theme';
import { CredentialField } from '../types';

interface CustomFieldRowProps {
  field: CredentialField;
  isLast?: boolean;
}

export const CustomFieldRow: React.FC<CustomFieldRowProps> = ({ field, isLast = false }) => {
  const [isVisible, setIsVisible] = useState(!field.isSecret);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(field.value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const displayValue = isVisible
    ? field.value
    : '•'.repeat(Math.min(field.value?.length || 8, 12));

  return (
    <View style={[styles.container, !isLast && styles.bottomBorder]}>
      <View style={styles.content}>
        <Text style={styles.labelText}>{field.label}</Text>
        <Text style={styles.valueText} numberOfLines={1}>
          {displayValue || '—'}
        </Text>
      </View>

      <View style={styles.actions}>
        {field.isSecret && (
          <TouchableOpacity
            onPress={() => setIsVisible(!isVisible)}
            style={styles.iconBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            {isVisible ? (
              <EyeOff size={20} color={Colors.pencilGray} />
            ) : (
              <Eye size={20} color={Colors.fadedGray} />
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={handleCopy}
          style={styles.iconBtn}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          {copied ? (
            <Check size={20} color={Colors.eagerGreen} />
          ) : (
            <Copy size={20} color={Colors.sparkBlue} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  bottomBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  content: {
    flex: 1,
    paddingRight: 12,
  },
  labelText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.pencilGray,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  valueText: {
    fontSize: 16,
    color: Colors.nightInk,
    fontWeight: '600',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    padding: 8,
  },
});
