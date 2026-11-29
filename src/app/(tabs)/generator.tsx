import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Switch,
  ScrollView,
  StatusBar,
} from 'react-native';
import { Copy, RefreshCw, Check } from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import Slider from '@react-native-community/slider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Typography } from '../../constants/theme';
import { generatePassword, evaluatePasswordStrength } from '../../services/security';
import { DuolingoButton } from '../../components/DuolingoButton';

export default function GeneratorScreen() {
  const insets = useSafeAreaInsets();
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    handleGenerate();
  }, [length, uppercase, lowercase, numbers, symbols]);

  const handleGenerate = () => {
    const pwd = generatePassword({ length, uppercase, lowercase, numbers, symbols });
    setPassword(pwd);
  };

  const handleCopy = async () => {
    if (!password) return;
    await Clipboard.setStringAsync(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const strength = evaluatePasswordStrength(password);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      {/* FIXED Header */}
      <View style={[styles.fixedHeader, { paddingTop: Math.max(insets.top + 8, 20) }]}>
        <Text style={styles.headerTitle}>Generator Sandi</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Generated Password Box */}
        <View style={styles.passwordCard}>
          <Text style={styles.passwordText} numberOfLines={1} adjustsFontSizeToFit>
            {password}
          </Text>

          <View style={styles.cardActions}>
            <TouchableOpacity onPress={handleCopy} style={styles.actionIcon} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              {copied ? (
                <Check size={22} color={Colors.eagerGreen} />
              ) : (
                <Copy size={22} color={Colors.sparkBlue} />
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={handleGenerate} style={styles.actionIcon} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <RefreshCw size={22} color={Colors.charcoal} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Strength Indicator */}
        <View style={styles.strengthRow}>
          <Text style={styles.strengthSub}>Kekuatan: </Text>
          <Text style={[styles.strengthVal, { color: strength.color }]}>
            {strength.label}
          </Text>
        </View>

        {/* Length Controls with Slider + Buttons */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionCaption}>PANJANG KARAKTER</Text>
          <Text style={styles.lengthValue}>{length}</Text>
        </View>

        <View style={styles.sliderRow}>
          <Pressable
            style={({ pressed }) => [
              styles.stepBtn3d,
              pressed ? styles.stepBtnPressed : styles.stepBtnUnpressed,
            ]}
            onPress={() => setLength((prev) => Math.max(8, prev - 1))}
          >
            <Text style={styles.stepBtnText}>-</Text>
          </Pressable>

          <Slider
            style={styles.slider}
            minimumValue={8}
            maximumValue={32}
            step={1}
            value={length}
            onValueChange={(val) => setLength(Math.round(val))}
            minimumTrackTintColor={Colors.eagerGreen}
            maximumTrackTintColor={Colors.border}
            thumbTintColor={Colors.eagerGreen}
          />

          <Pressable
            style={({ pressed }) => [
              styles.stepBtn3d,
              pressed ? styles.stepBtnPressed : styles.stepBtnUnpressed,
            ]}
            onPress={() => setLength((prev) => Math.min(32, prev + 1))}
          >
            <Text style={styles.stepBtnText}>+</Text>
          </Pressable>
        </View>

        {/* Toggles */}
        <View style={styles.togglesList}>
          <ToggleRow label="Huruf Besar (A-Z)" value={uppercase} onValueChange={setUppercase} />
          <ToggleRow label="Huruf Kecil (a-z)" value={lowercase} onValueChange={setLowercase} />
          <ToggleRow label="Angka (0-9)" value={numbers} onValueChange={setNumbers} />
          <ToggleRow label="Simbol (!@#$)" value={symbols} onValueChange={setSymbols} />
        </View>

        {/* Primary Action Button dengan Animasi 3D Duolingo */}
        <View style={styles.actionBtnContainer}>
          <DuolingoButton
            variant="primary"
            title={copied ? 'Tersalin ke Papan Klip!' : 'Salin Kata Sandi'}
            icon={copied ? <Check size={20} color={Colors.paperWhite} /> : <Copy size={20} color={Colors.paperWhite} />}
            onPress={handleCopy}
            height={52}
          />
        </View>
      </ScrollView>
    </View>
  );
}

interface ToggleRowProps {
  label: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ label, value, onValueChange }) => (
  <View style={styles.toggleRow}>
    <Text style={styles.toggleLabel}>{label}</Text>
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: Colors.border, true: Colors.eagerGreen }}
      thumbColor={Colors.paperWhite}
    />
  </View>
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paperWhite,
  },
  fixedHeader: {
    backgroundColor: Colors.paperWhite,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    zIndex: 10,
  },
  headerTitle: {
    ...Typography.titleLarge,
    fontSize: 28,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  passwordCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.paperWhite,
    borderWidth: 2,
    borderColor: Colors.eagerGreen,
    borderRadius: Radius.card,
    paddingHorizontal: 16,
    height: 68,
  },
  passwordText: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.nightInk,
    marginRight: 12,
    letterSpacing: 0.5,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  actionIcon: {
    padding: 6,
  },
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 24,
  },
  strengthSub: {
    fontSize: 14,
    color: Colors.pencilGray,
    fontWeight: '500',
  },
  strengthVal: {
    fontSize: 14,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionCaption: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.pencilGray,
    letterSpacing: 0.5,
  },
  lengthValue: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.eagerGreen,
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
    gap: 12,
  },
  stepBtn3d: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: '#f7f9fa',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopColor: '#d8dcde',
    borderLeftColor: '#d8dcde',
    borderRightColor: '#d8dcde',
    borderBottomColor: '#d8dcde',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBtnUnpressed: {
    borderBottomWidth: 4,
    transform: [{ translateY: 0 }],
  },
  stepBtnPressed: {
    borderBottomWidth: 1,
    transform: [{ translateY: 3 }],
  },
  stepBtnText: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.charcoal,
    lineHeight: 26,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  togglesList: {
    gap: 12,
    marginBottom: 32,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.paperWhite,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.charcoal,
  },
  actionBtnContainer: {
    marginTop: 8,
    marginBottom: 24,
  },
});
