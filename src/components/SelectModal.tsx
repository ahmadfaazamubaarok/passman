import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Check } from 'lucide-react-native';
import { Colors, Radius, Typography } from '../constants/theme';
import { SlideBottomSheet } from './SlideBottomSheet';

export interface SelectOption<T = any> {
  label: string;
  value: T;
}

interface SelectModalProps<T = any> {
  visible: boolean;
  title: string;
  options: SelectOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
  onClose: () => void;
}

export function SelectModal<T = any>({
  visible,
  title,
  options,
  selectedValue,
  onSelect,
  onClose,
}: SelectModalProps<T>) {
  return (
    <SlideBottomSheet
      visible={visible}
      title={title}
      onClose={onClose}
      maxHeight="75%"
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.optionsList}>
          {options.map((opt, idx) => {
            const isSelected = opt.value === selectedValue;
            return (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.optionRow,
                  idx < options.length - 1 && styles.borderBottom,
                ]}
                onPress={() => {
                  onSelect(opt.value);
                  onClose();
                }}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.optionLabel,
                    isSelected && styles.optionLabelSelected,
                  ]}
                >
                  {opt.label}
                </Text>
                {isSelected && (
                  <Check size={20} color={Colors.eagerGreen} strokeWidth={2.5} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SlideBottomSheet>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    paddingHorizontal: 20,
    paddingTop: 16,
    maxHeight: 340,
  },
  optionsList: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.button,
    marginBottom: 20,
    overflow: 'hidden',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  optionLabel: {
    ...Typography.body,
    fontSize: 15,
    color: Colors.charcoal,
  },
  optionLabelSelected: {
    fontWeight: '700',
    color: Colors.eagerGreen,
  },
});
