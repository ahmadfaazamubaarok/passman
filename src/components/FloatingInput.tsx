import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
  Pressable,
  Animated,
  ViewStyle,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { Colors, Radius } from '../constants/theme';

interface FloatingInputProps extends TextInputProps {
  label: string;
  isPassword?: boolean;
  containerStyle?: ViewStyle | (ViewStyle | false | undefined)[];
  rightAction?: React.ReactNode;
}

export const FloatingInput: React.FC<FloatingInputProps> = ({
  label,
  value = '',
  onChangeText,
  isPassword = false,
  containerStyle,
  rightAction,
  style,
  ...rest
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isSecure, setIsSecure] = useState(isPassword);

  const isFloating = isFocused || (value && value.length > 0);
  const animatedValue = useRef(new Animated.Value(isFloating ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isFloating ? 1 : 0,
      duration: 150,
      useNativeDriver: false,
    }).start();
  }, [isFloating]);

  const labelTop = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 7],
  });

  const labelFontSize = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [15, 11],
  });

  const labelColor = isFocused ? Colors.eagerGreen : Colors.pencilGray;

  return (
    <View style={[styles.container, isFocused && styles.containerFocused, containerStyle]}>
      <Animated.Text
        style={[
          styles.label,
          {
            top: labelTop,
            fontSize: labelFontSize,
            color: labelColor,
          },
        ]}
        pointerEvents="none"
      >
        {label}
      </Animated.Text>

      <View style={styles.inputRow}>
        <TextInput
          style={[styles.input, style]}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={isSecure}
          placeholderTextColor="transparent"
          {...rest}
        />

        {rightAction && <View style={styles.rightActionBox}>{rightAction}</View>}

        {isPassword && (
          <Pressable
            style={styles.eyeBtn}
            onPressIn={() => setIsSecure(false)}
            onPressOut={() => setIsSecure(true)}
            hitSlop={{ top: 12, bottom: 12, left: 10, right: 10 }}
          >
            {isSecure ? (
              <EyeOff size={20} color={Colors.fadedGray} />
            ) : (
              <Eye size={20} color={Colors.eagerGreen} />
            )}
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f7f9fa',
    borderWidth: 1.2,
    borderColor: Colors.borderLight,
    borderRadius: Radius.button,
    paddingHorizontal: 16,
    height: 56,
    justifyContent: 'center',
    marginBottom: 14,
    position: 'relative',
  },
  containerFocused: {
    borderColor: Colors.eagerGreen,
    backgroundColor: Colors.paperWhite,
  },
  label: {
    position: 'absolute',
    left: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.nightInk,
    paddingVertical: 0,
    margin: 0,
  },
  eyeBtn: {
    padding: 4,
    marginLeft: 8,
  },
  rightActionBox: {
    padding: 4,
    marginLeft: 4,
  },
});
