import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, F } from '../lib/theme';

export function tap() {
  Haptics.selectionAsync().catch(() => {});
}

export function Button({ title, onPress, kind = 'primary', style, disabled, loading, small }: {
  title: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'soft' | 'dark'; style?: StyleProp<ViewStyle>; disabled?: boolean; loading?: boolean; small?: boolean;
}) {
  const bg = kind === 'primary' ? C.clay : kind === 'dark' ? C.night : kind === 'soft' ? C.claySoft : 'transparent';
  const fg = kind === 'primary' || kind === 'dark' ? C.ink : kind === 'soft' ? C.clayDeep : C.dim;
  return (
    <Pressable
      onPress={() => { tap(); onPress(); }}
      disabled={disabled || loading}
      style={({ pressed }) => [s.btn, small && s.btnSmall, { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] }, style]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[s.btnText, small && { fontSize: 15 }, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function Title({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.title, style]}>{children}</Text>;
}

export function Body({ children, style, dim }: { children: React.ReactNode; style?: StyleProp<TextStyle>; dim?: boolean }) {
  return <Text style={[s.body, dim && { color: C.dim }, style]}>{children}</Text>;
}

export function Label({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.label, style]}>{children}</Text>;
}

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress)
    return (
      <Pressable onPress={() => { tap(); onPress(); }} style={({ pressed }) => [s.card, { opacity: pressed ? 0.92 : 1 }, style]}>
        {children}
      </Pressable>
    );
  return <View style={[s.card, style]}>{children}</View>;
}

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={[s.chip, on && { backgroundColor: C.text, borderColor: C.text }]}>
      <Text style={[s.chipText, on && { color: C.ink }]}>{label}</Text>
    </Pressable>
  );
}

export const s = StyleSheet.create({
  btn: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  btnSmall: { height: 44, borderRadius: 22, paddingHorizontal: 18 },
  btnText: { fontFamily: F.semi, fontSize: 17, letterSpacing: 0.2 },
  title: { fontFamily: F.serif, fontSize: 30, lineHeight: 36, color: C.text, letterSpacing: -0.3 },
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 23, color: C.text },
  label: { fontFamily: F.semi, fontSize: 12, letterSpacing: 1.4, color: C.faint, textTransform: 'uppercase' },
  card: { backgroundColor: C.card, borderRadius: 24, padding: 18, borderWidth: 1, borderColor: C.line },
  chip: { paddingHorizontal: 16, height: 40, borderRadius: 20, borderWidth: 1, borderColor: C.line, backgroundColor: C.card, justifyContent: 'center' },
  chipText: { fontFamily: F.medium, fontSize: 14, color: C.text },
});
