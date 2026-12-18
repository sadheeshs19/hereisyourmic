import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, F } from '@/lib/theme';

export function tap() {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
}

export function Btn({
  label,
  onPress,
  kind = 'ink',
  style,
  disabled,
  small,
}: {
  label: string;
  onPress: () => void;
  kind?: 'ink' | 'stamp' | 'ghost' | 'line';
  style?: ViewStyle;
  disabled?: boolean;
  small?: boolean;
}) {
  const bg = kind === 'ink' ? C.ink : kind === 'stamp' ? C.stamp : 'transparent';
  const fg = kind === 'ink' || kind === 'stamp' ? C.paper : C.ink;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        s.btn,
        small && s.btnSmall,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.82 : 1 },
        kind === 'line' && { borderWidth: 1.5, borderColor: C.ink },
        style,
      ]}>
      <Text style={[s.btnText, small && { fontSize: 14 }, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Header({ title, right, back = true, sub }: { title: string; right?: ReactNode; back?: boolean; sub?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.header, { paddingTop: insets.top + 8 }]}>
      <View style={s.headerRow}>
        {back ? (
          <Pressable hitSlop={12} onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} style={s.back}>
            <Text style={s.backText}>‹ Back</Text>
          </Pressable>
        ) : (
          <View />
        )}
        <View>{right}</View>
      </View>
      <Text style={s.hTitle}>{title}</Text>
      {sub ? <Text style={s.hSub}>{sub}</Text> : null}
    </View>
  );
}

export function Field({ label, hint, ...props }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={C.ink3} {...props} style={[s.input, props.multiline && { minHeight: 76, textAlignVertical: 'top', paddingTop: 12 }, props.style]} />
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={s.section}>{children}</Text>;
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={[s.chip, active && { backgroundColor: C.ink, borderColor: C.ink }]}>
      <Text style={[s.chipText, active && { color: C.paper }]}>{label}</Text>
    </Pressable>
  );
}

export function Pill({ label, tone }: { label: string; tone: 'paid' | 'due' | 'late' | 'draft' | 'ok' }) {
  const map = {
    paid: [C.ledgerSoft, C.ledger],
    ok: [C.ledgerSoft, C.ledger],
    due: [C.amberSoft, C.amber],
    late: [C.stampSoft, C.stamp],
    draft: ['#ECE6DB', C.ink2],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      <Text style={[s.pillText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  btn: { height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  btnSmall: { height: 42, borderRadius: 12, paddingHorizontal: 14 },
  btnText: { fontFamily: F.sansBold, fontSize: 16 },
  header: { paddingHorizontal: 20, paddingBottom: 10, backgroundColor: C.paper },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 32 },
  back: { paddingVertical: 4 },
  backText: { fontFamily: F.sansMed, fontSize: 16, color: C.ink2 },
  hTitle: { fontFamily: F.serif, fontSize: 32, color: C.ink, letterSpacing: -0.6, marginTop: 6 },
  hSub: { fontFamily: F.sans, fontSize: 15, color: C.ink2, marginTop: 2 },
  label: { fontFamily: F.sansBold, fontSize: 12, color: C.ink2, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 6 },
  input: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 48,
    fontFamily: F.sans,
    fontSize: 16,
    color: C.ink,
  },
  hint: { fontFamily: F.sans, fontSize: 12, color: C.ink3, marginTop: 4 },
  card: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 16 },
  section: { fontFamily: F.serif, fontSize: 20, color: C.ink, marginTop: 22, marginBottom: 10 },
  chip: { borderWidth: 1.5, borderColor: C.line, borderRadius: 999, paddingHorizontal: 14, height: 36, justifyContent: 'center', backgroundColor: C.card },
  chipText: { fontFamily: F.sansMed, fontSize: 14, color: C.ink },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  pillText: { fontFamily: F.sansBold, fontSize: 12 },
});
