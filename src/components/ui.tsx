import * as Haptics from 'expo-haptics';
import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { C, F } from '../lib/theme';

export function tap() {
  Haptics.selectionAsync().catch(() => {});
}

export function PrimaryButton({
  label,
  onPress,
  style,
  loading,
  sub,
}: {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  loading?: boolean;
  sub?: string;
}) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [s.primary, pressed && { transform: [{ scale: 0.98 }], opacity: 0.92 }, style]}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <View style={{ alignItems: 'center' }}>
          <Text style={s.primaryLabel}>{label}</Text>
          {sub ? <Text style={s.primarySub}>{sub}</Text> : null}
        </View>
      )}
    </Pressable>
  );
}

export function GhostButton({ label, onPress, style, textStyle }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle>; textStyle?: StyleProp<TextStyle> }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} style={({ pressed }) => [s.ghost, pressed && { opacity: 0.6 }, style]}>
      <Text style={[s.ghostLabel, textStyle]}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({ children, onPress, style, label }: { children: React.ReactNode; onPress: () => void; style?: StyleProp<ViewStyle>; label: string }) {
  return (
    <Pressable
      accessibilityLabel={label}
      onPress={() => {
        tap();
        onPress();
      }}
      hitSlop={8}
      style={({ pressed }) => [s.icon, pressed && { opacity: 0.6 }, style]}
    >
      {children}
    </Pressable>
  );
}

export function ProBadge() {
  return (
    <View style={s.badge}>
      <Text style={s.badgeText}>PRO</Text>
    </View>
  );
}

const s = StyleSheet.create({
  primary: {
    backgroundColor: C.tomato,
    borderRadius: 18,
    minHeight: 58,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.tomatoDeep,
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  primaryLabel: { color: '#FFFFFF', fontFamily: F.semi, fontSize: 17, letterSpacing: 0.2 },
  primarySub: { color: '#FFE1D6', fontFamily: F.medium, fontSize: 12, marginTop: 2 },
  ghost: { paddingVertical: 10, paddingHorizontal: 12, alignItems: 'center' },
  ghostLabel: { color: C.dim, fontFamily: F.medium, fontSize: 14 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(35,27,21,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: { backgroundColor: C.tomato, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { color: '#FFFFFF', fontFamily: F.semi, fontSize: 10, letterSpacing: 1 },
});
