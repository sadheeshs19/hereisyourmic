import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, shadow } from '../lib/theme';
import { Back, Close } from './icons';

export function tap() {
  Haptics.selectionAsync().catch(() => {});
}

export function PrimaryButton({
  label,
  onPress,
  style,
  loading,
  sub,
  disabled,
  color = C.plum,
}: {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  loading?: boolean;
  sub?: string;
  disabled?: boolean;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        s.primary,
        { backgroundColor: color },
        pressed && { transform: [{ scale: 0.98 }], opacity: 0.92 },
        disabled && { opacity: 0.4 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={C.white} />
      ) : (
        <View style={{ alignItems: 'center' }}>
          <Text style={s.primaryLabel}>{label}</Text>
          {sub ? <Text style={s.primarySub}>{sub}</Text> : null}
        </View>
      )}
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [s.secondary, pressed && { opacity: 0.7 }, style]}
    >
      <Text style={s.secondaryLabel}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({ label, onPress, style, textStyle }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle>; textStyle?: StyleProp<TextStyle> }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={10} style={({ pressed }) => [s.ghost, pressed && { opacity: 0.6 }, style]}>
      <Text style={[s.ghostLabel, textStyle]}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          tap();
          onPress();
        }}
        style={({ pressed }) => [s.card, pressed && { opacity: 0.85 }, style]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[s.card, style]}>{children}</View>;
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      onPress={() => {
        tap();
        onPress();
      }}
      style={[s.chip, on && s.chipOn]}
    >
      <Text style={[s.chipText, on && s.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

export function Stepper({ value, onChange, min = 0, max = 99, step = 1, format }: { value: number; onChange: (n: number) => void; min?: number; max?: number; step?: number; format?: (n: number) => string }) {
  return (
    <View style={s.stepper}>
      <Pressable accessibilityLabel="Less" hitSlop={8} onPress={() => { tap(); onChange(Math.max(min, +(value - step).toFixed(2))); }} style={s.stepBtn}>
        <Text style={s.stepSign}>−</Text>
      </Pressable>
      <Text style={s.stepValue}>{format ? format(value) : value}</Text>
      <Pressable accessibilityLabel="More" hitSlop={8} onPress={() => { tap(); onChange(Math.min(max, +(value + step).toFixed(2))); }} style={s.stepBtn}>
        <Text style={s.stepSign}>+</Text>
      </Pressable>
    </View>
  );
}

export function Header({ title, close, right }: { title?: string; close?: boolean; right?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.header, { paddingTop: insets.top + 8 }]}>
      <Pressable
        accessibilityLabel={close ? 'Close' : 'Back'}
        hitSlop={10}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={s.headerBtn}
      >
        {close ? <Close color={C.text} size={14} /> : <Back color={C.text} size={12} />}
      </Pressable>
      <Text style={s.headerTitle} numberOfLines={1}>
        {title ?? ''}
      </Text>
      <View style={s.headerBtnGhost}>{right}</View>
    </View>
  );
}

export function PlusBadge() {
  return (
    <View style={s.badge}>
      <Text style={s.badgeText}>Plus</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  primary: {
    borderRadius: 28,
    minHeight: 56,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryLabel: { color: C.white, fontFamily: F.semi, fontSize: 17, letterSpacing: 0.2 },
  primarySub: { color: 'rgba(255,255,255,0.9)', fontFamily: F.medium, fontSize: 12, marginTop: 2 },
  secondary: {
    borderRadius: 26,
    minHeight: 52,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: C.line,
    backgroundColor: C.surface,
  },
  secondaryLabel: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  ghost: { paddingVertical: 10, paddingHorizontal: 12, alignItems: 'center' },
  ghostLabel: { color: C.dim, fontFamily: F.medium, fontSize: 14 },
  card: { backgroundColor: C.surface, borderRadius: 26, padding: 20, ...shadow },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: C.line,
    backgroundColor: C.surface,
    marginRight: 8,
    marginBottom: 10,
  },
  chipOn: { backgroundColor: C.plum, borderColor: C.plum },
  chipText: { fontFamily: F.medium, fontSize: 15, color: C.text },
  chipTextOn: { color: C.white },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  stepBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: C.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepSign: { fontSize: 26, color: C.plum, fontFamily: F.medium, marginTop: -2 },
  stepValue: { minWidth: 120, textAlign: 'center', fontFamily: F.medium, fontSize: 44, color: C.text },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 8 },
  headerBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  headerBtnGhost: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontFamily: F.semi, fontSize: 16, color: C.text },
  badge: { backgroundColor: C.lilac, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 },
  badgeText: { color: C.text, fontFamily: F.semi, fontSize: 11.5 },
});

export const T = StyleSheet.create({
  h1: { fontFamily: F.serif, fontSize: 34, lineHeight: 41, color: C.text },
  h2: { fontFamily: F.serif, fontSize: 27, lineHeight: 34, color: C.text },
  h3: { fontFamily: F.semi, fontSize: 17, color: C.text },
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.text },
  dim: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.dim },
  small: { fontFamily: F.medium, fontSize: 13, color: C.dim },
  label: { fontFamily: F.semi, fontSize: 14, color: C.dim },
});
