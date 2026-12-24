import * as Haptics from 'expo-haptics';
import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import type { Style, Swatch } from '../lib/catalog';
import { C, F } from '../lib/theme';
import { Check } from './icons';

export const tap = () => void Haptics.selectionAsync().catch(() => {});

export function Button({
  label,
  sub,
  onPress,
  kind = 'primary',
  loading,
  disabled,
  style,
}: {
  label: string;
  sub?: string;
  onPress: () => void;
  kind?: 'primary' | 'quiet' | 'plain';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const off = disabled || loading;
  const fg = kind === 'primary' ? C.onPine : C.pine;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={() => (tap(), onPress())}
      style={({ pressed }) => [s.btn, kind === 'primary' ? s.primary : kind === 'quiet' ? s.quiet : s.plain, pressed && { opacity: 0.8 }, disabled && { opacity: 0.45 }, style]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          <Text style={[s.btnText, { color: fg }]}>{label}</Text>
          {sub ? <Text style={[s.btnSub, { color: fg }]}>{sub}</Text> : null}
        </>
      )}
    </Pressable>
  );
}

export function IconButton({ label, onPress, children, style }: { label: string; onPress: () => void; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={6} onPress={() => (tap(), onPress())} style={({ pressed }) => [s.icon, pressed && { opacity: 0.6 }, style]}>
      {children}
    </Pressable>
  );
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => (tap(), onPress())} style={[s.chip, on && s.chipOn]}>
      <Text style={[s.chipText, on && { color: C.onPine }]}>{label}</Text>
    </Pressable>
  );
}

// One full-width answer, used in the quiz.
export function Choice({ label, line, on, onPress }: { label: string; line?: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => (tap(), onPress())} style={[s.choice, on && s.choiceOn]}>
      <View style={{ flex: 1 }}>
        <Text style={s.choiceText}>{label}</Text>
        {line ? <Text style={s.choiceLine}>{line}</Text> : null}
      </View>
      {on ? <Check color={C.pine} /> : null}
    </Pressable>
  );
}

// A style shown the way a paint shop shows colour: a chip with its name printed underneath.
export function StyleChip({ style, on, onPress }: { style: Style; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${style.name}. ${style.line}`} accessibilityState={{ selected: on }} onPress={() => (tap(), onPress())} style={[s.paint, on && s.paintOn]}>
      <View style={{ height: 84, flexDirection: 'row' }}>
        {style.swatches.map(w => (
          <View key={w.hex} style={{ flex: 1, backgroundColor: w.hex }} />
        ))}
      </View>
      <View style={s.paintLabel}>
        <Text style={s.paintName}>{style.name}</Text>
        <Text style={s.paintLine}>{style.line}</Text>
      </View>
      {on ? (
        <View style={s.paintTick}>
          <Check size={14} color={C.text} />
        </View>
      ) : null}
    </Pressable>
  );
}

export function Palette({ swatches }: { swatches: Swatch[] }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {swatches.map(w => (
        <View key={w.hex} accessible accessibilityLabel={`${w.name}, ${w.hex}`} style={s.swatch}>
          <View style={{ height: 62, backgroundColor: w.hex }} />
          <Text numberOfLines={2} style={s.swatchName}>
            {w.name}
          </Text>
        </View>
      ))}
    </View>
  );
}

export const T = StyleSheet.create({
  h1: { fontFamily: F.display, fontSize: 32, lineHeight: 36, letterSpacing: -0.6, color: C.text },
  h2: { fontFamily: F.heading, fontSize: 20, lineHeight: 25, letterSpacing: -0.2, color: C.text },
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 23, color: C.dim },
  small: { fontFamily: F.body, fontSize: 13, lineHeight: 18, color: C.dim },
  link: { fontFamily: F.semi, fontSize: 14, color: C.pine, textDecorationLine: 'underline' },
});

const s = StyleSheet.create({
  btn: { minHeight: 54, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: C.pine },
  quiet: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: C.pine },
  plain: { backgroundColor: 'transparent', minHeight: 44 },
  btnText: { fontFamily: F.semi, fontSize: 17, textAlign: 'center' },
  btnSub: { fontFamily: F.medium, fontSize: 13, marginTop: 2, textAlign: 'center' },
  icon: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' },
  chip: { minHeight: 44, paddingHorizontal: 16, borderRadius: 10, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, justifyContent: 'center' },
  chipOn: { backgroundColor: C.pine, borderColor: C.pine },
  chipText: { fontFamily: F.medium, fontSize: 15, color: C.text },
  choice: { flexDirection: 'row', alignItems: 'center', minHeight: 58, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 12, backgroundColor: C.surface, borderWidth: 2, borderColor: C.surface },
  choiceOn: { borderColor: C.pine },
  choiceText: { fontFamily: F.semi, fontSize: 17, color: C.text },
  choiceLine: { fontFamily: F.body, fontSize: 14, color: C.dim, marginTop: 2 },
  paint: { flexGrow: 1, flexBasis: '46%', backgroundColor: C.surface, borderRadius: 6, overflow: 'hidden', borderWidth: 2, borderColor: C.surface },
  paintOn: { borderColor: C.pine },
  paintLabel: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12, minHeight: 78 },
  paintName: { fontFamily: F.heading, fontSize: 17, color: C.text },
  paintLine: { fontFamily: F.body, fontSize: 13, lineHeight: 17, color: C.dim, marginTop: 2 },
  paintTick: { position: 'absolute', top: 8, right: 8, width: 26, height: 26, borderRadius: 13, backgroundColor: C.yellow, alignItems: 'center', justifyContent: 'center' },
  swatch: { flex: 1, backgroundColor: C.surface, borderRadius: 4, overflow: 'hidden' },
  swatchName: { fontFamily: F.medium, fontSize: 11, lineHeight: 14, color: C.text, padding: 6, minHeight: 40 },
});
