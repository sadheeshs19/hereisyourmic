import * as Haptics from 'expo-haptics';
import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { C, F } from '../lib/theme';
import { Check, Lock, Minus, Plus } from './icons';

export function tap() {
  Haptics.selectionAsync().catch(() => {});
}

export function PrimaryButton({ label, onPress, style, loading, sub, disabled }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle>; loading?: boolean; sub?: string; disabled?: boolean }) {
  return (
    <Pressable
      disabled={disabled || loading}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [s.primary, disabled && { opacity: 0.45 }, pressed && { transform: [{ scale: 0.98 }], opacity: 0.92 }, style]}
    >
      {loading ? (
        <ActivityIndicator color={C.onAccent} />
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

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Eyebrow({ children, color = C.dim }: { children: React.ReactNode; color?: string }) {
  return <Text style={[s.eyebrow, { color }]}>{children}</Text>;
}

export function Tick({ on, onPress, label, sub, locked }: { on: boolean; onPress: () => void; label: string; sub?: string; locked?: boolean }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [s.tickRow, pressed && { opacity: 0.7 }]}
    >
      <View style={[s.tickBox, on && s.tickBoxOn]}>{locked ? <Lock size={13} color={C.faint} /> : on ? <Check size={14} /> : null}</View>
      <View style={{ flex: 1 }}>
        <Text style={[s.tickLabel, on && { color: C.dim, textDecorationLine: 'line-through' }, locked && { color: C.faint }]}>{label}</Text>
        {sub ? <Text style={s.tickSub}>{sub}</Text> : null}
      </View>
    </Pressable>
  );
}

export function Stepper({ value, onChange, min, max, step = 1, format }: { value: number; onChange: (v: number) => void; min: number; max: number; step?: number; format: (v: number) => string }) {
  const b = (d: number) => {
    const v = Math.min(max, Math.max(min, value + d));
    if (v !== value) {
      tap();
      onChange(v);
    }
  };
  return (
    <View style={s.stepper}>
      <Pressable accessibilityLabel="Less" onPress={() => b(-step)} hitSlop={8} style={({ pressed }) => [s.stepBtn, pressed && { opacity: 0.6 }]}>
        <Minus color={C.text} />
      </Pressable>
      <Text style={s.stepValue}>{format(value)}</Text>
      <Pressable accessibilityLabel="More" onPress={() => b(step)} hitSlop={8} style={({ pressed }) => [s.stepBtn, pressed && { opacity: 0.6 }]}>
        <Plus color={C.text} />
      </Pressable>
    </View>
  );
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [s.chip, on && s.chipOn, pressed && { opacity: 0.75 }]}
    >
      <Text style={[s.chipLabel, on && { color: C.onAccent }]}>{label}</Text>
    </Pressable>
  );
}

export function PlusBadge() {
  return (
    <View style={s.badge}>
      <Text style={s.badgeText}>PLUS</Text>
    </View>
  );
}

export function Bar({ value, color = C.accent, track = C.surface2 }: { value: number; color?: string; track?: string }) {
  return (
    <View style={[s.bar, { backgroundColor: track }]}>
      <View style={[s.barFill, { width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, backgroundColor: color }]} />
    </View>
  );
}

const s = StyleSheet.create({
  primary: {
    backgroundColor: C.accent,
    borderRadius: 18,
    minHeight: 58,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.accentDeep,
    shadowOpacity: 0.25,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  primaryLabel: { color: C.onAccent, fontFamily: F.semi, fontSize: 17, letterSpacing: 0.2 },
  primarySub: { color: '#FFE7D9', fontFamily: F.medium, fontSize: 12, marginTop: 2 },
  ghost: { paddingVertical: 10, paddingHorizontal: 12, alignItems: 'center' },
  ghostLabel: { color: C.dim, fontFamily: F.medium, fontSize: 14 },
  card: { backgroundColor: C.surface, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: C.line },
  eyebrow: { fontFamily: F.semi, fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase' },
  tickRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 10 },
  tickBox: { width: 24, height: 24, borderRadius: 8, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center', marginTop: 1, backgroundColor: C.surface },
  tickBoxOn: { backgroundColor: C.moss, borderColor: C.moss },
  tickLabel: { color: C.text, fontFamily: F.medium, fontSize: 15, lineHeight: 21 },
  tickSub: { color: C.dim, fontFamily: F.body, fontSize: 13, lineHeight: 18, marginTop: 2 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.surface, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 8 },
  stepBtn: { width: 48, height: 48, borderRadius: 14, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  stepValue: { color: C.text, fontFamily: F.serif, fontSize: 24 },
  chip: { paddingHorizontal: 16, paddingVertical: 11, borderRadius: 14, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  chipOn: { backgroundColor: C.accent, borderColor: C.accent },
  chipLabel: { color: C.text, fontFamily: F.medium, fontSize: 15 },
  badge: { backgroundColor: C.accent, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { color: C.onAccent, fontFamily: F.semi, fontSize: 10, letterSpacing: 1 },
  bar: { height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
});
