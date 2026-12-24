import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Line, Path, Polyline } from 'react-native-svg';
import type { Stroke } from '../lib/rules.ts';
import { useStore } from '../lib/store';
import { ROW, UI, themeOf, type Theme } from '../lib/theme';

export const useTheme = (): Theme => themeOf(useStore().snap?.pad.theme ?? 'rose');
export const tap = () => { Haptics.selectionAsync().catch(() => {}); };

const KINDS = {
  title: { fontFamily: UI.bold, fontSize: 32, lineHeight: 37 }, head: { fontFamily: UI.bold, fontSize: 21, lineHeight: 27 },
  strong: { fontFamily: UI.semi, fontSize: 17, lineHeight: 23 }, body: { fontFamily: UI.body, fontSize: 17, lineHeight: 24 }, small: { fontFamily: UI.body, fontSize: 15, lineHeight: 21 },
} satisfies Record<string, TextStyle>;
export function T({ k = 'body', c, center, style, ...p }: TextProps & { k?: keyof typeof KINDS; c?: string; center?: boolean }) {
  const t = useTheme();
  return <Text {...p} accessibilityRole={k === 'title' || k === 'head' ? 'header' : p.accessibilityRole} style={[KINDS[k], { color: c ?? (k === 'small' ? t.dim : t.text) }, center && { textAlign: 'center' }, style]} />;
}

const ICONS = {
  close: 'M6 6 18 18M18 6 6 18', back: 'M15 5 8 12 15 19', gear: 'M4 7H14M18 7H20M4 17H6M10 17H20M16 4.8V9.2M8 14.8V19.2', pen: 'M4 20 5 15.5 16 4.5 19.5 8 8.5 19ZM13.5 7 17 10.5',
  box: 'M5 5H19V19H5ZM8.5 12 11 14.5 15.5 9.5', draw: 'M3.5 16C6 6 9 6 9.5 11S12 19 15 13 18.5 6 20.5 9', photo: 'M4 5.5H20V18.5H4ZM4 16 9 11 13 15 15.5 12.5 20 17M15.5 9.2V9.3', clock: 'M12 4A8 8 0 1 0 12 20 8 8 0 1 0 12 4ZM12 8V12.3L15 14',
  page: 'M6 4H14L18 8V20H6ZM14 4V8H18', check: 'M5 12.5 10 17.5 19 7', play: 'M12 4.5V19.5M4.5 12H19.5M4.5 4.5H19.5V19.5H4.5Z', us: 'M9 13A3.6 3.6 0 1 0 9 5.8 3.6 3.6 0 1 0 9 13ZM2.8 19.5C3.5 14.5 14.5 14.5 15.2 19.5M15.5 6.2A3.4 3.4 0 0 1 15.8 12.8M17.6 15.2C19.8 15.8 21 17.4 21.2 19.5',
  undo: 'M8 5 4 9 8 13M4 9H14.5A5 5 0 0 1 14.5 19H9', next: 'M9 5 16 12 9 19',
};
export type IconName = keyof typeof ICONS;
export const Icon = ({ name, color, size = 24 }: { name: IconName; color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={ICONS[name]} stroke={color} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
);
export function IconBtn({ name, label, onPress, color, disabled }: { name: IconName; label: string; onPress: () => void; color?: string; disabled?: boolean }) {
  const t = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={() => { tap(); onPress(); }} style={({ pressed }) => [s.icon, (pressed || disabled) && { opacity: 0.4 }]}><Icon name={name} color={color ?? t.text} /></Pressable>;
}
export function Btn({ title, onPress, quiet, disabled, style }: { title: string; onPress: () => void; quiet?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [s.btn, quiet ? { minHeight: 46 } : { backgroundColor: t.accent }, (pressed || disabled) && { opacity: 0.5 }, style]}>
      <Text style={{ fontFamily: UI.semi, fontSize: 18, color: quiet ? t.text : t.onAccent, textAlign: 'center', textDecorationLine: quiet ? 'underline' : 'none' }}>{title}</Text>
    </Pressable>
  );
}

export function Strokes({ strokes, size, dark }: { strokes: Stroke[]; size: number | `${number}%`; dark?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1000 1000">
      {strokes.map((x, i) => {
        // On dark paper the darkest inks would disappear, so they turn light.
        const c = dark && /^#(45102B|0F5E73|A3174F)$/i.test(x.c) ? ({ '#45102B': '#FBE6F0', '#0F5E73': '#8ED9E6', '#A3174F': '#FF9CC0' } as Record<string, string>)[x.c.toUpperCase()] : x.c;
        return <Polyline key={i} points={(x.p.length === 2 ? [...x.p, x.p[0] + 1, x.p[1]] : x.p).join(' ')} stroke={c} strokeWidth={x.w} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
      })}
    </Svg>
  );
}

function Rules({ w, h, paper, color }: { w: number; h: number; paper: string; color: string }) {
  if (paper === 'plain' || !w || !h) return null;
  const rows = Array.from({ length: Math.ceil(h / ROW) }, (_, i) => (i + 1) * ROW);
  const cols = paper === 'grid' ? Array.from({ length: Math.ceil(w / ROW) }, (_, i) => (i + 1) * ROW - 8) : [];
  return (
    <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
      {rows.map((y) => <Line key={y} x1={paper === 'dots' ? 14 : 0} x2={w} y1={y} y2={y} stroke={color} strokeWidth={paper === 'dots' ? 4.5 : 1.5} strokeLinecap="round" strokeDasharray={paper === 'dots' ? `0 ${ROW * 0.6}` : undefined} />)}
      {cols.map((x) => <Line key={`c${x}`} x1={x} x2={x} y1={0} y2={h} stroke={color} strokeWidth={1.5} />)}
    </Svg>
  );
}
/** The pad itself: a glued strip along the top, staples, and paper you can write on. */
export function PadSheet({ children, paper = 'ruled', theme, small, style }: { children?: ReactNode; paper?: string; theme?: Theme; small?: boolean; style?: StyleProp<ViewStyle> }) {
  const here = useTheme();
  const t = theme ?? here;
  const [box, setBox] = useState({ w: 0, h: 0 });
  const lay = (e: LayoutChangeEvent) => { const { width: w, height: h } = e.nativeEvent.layout; if (w !== box.w || h !== box.h) setBox({ w, h }); };
  return (
    <View style={[{ borderRadius: 6, backgroundColor: t.paper, overflow: 'hidden' }, style]}>
      <View style={{ height: small ? 14 : 26, backgroundColor: t.accent, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' }}>
        {[0, 1].map((i) => <View key={i} style={{ width: small ? 14 : 30, height: small ? 2 : 3, borderRadius: 2, backgroundColor: t.onAccent, opacity: 0.65 }} />)}
      </View>
      <View style={{ flexGrow: 1 }} onLayout={lay}><Rules w={box.w} h={box.h} paper={paper} color={t.rule} />{children}</View>
    </View>
  );
}

export function DemoBar() {
  const { demo, offline } = useStore();
  const t = useTheme();
  if (!demo && !offline) return null;
  return (
    <View style={{ backgroundColor: t.text, paddingVertical: 7, paddingHorizontal: 18 }}>
      <Text style={{ fontFamily: UI.semi, fontSize: 14, lineHeight: 19, color: t.desk, textAlign: 'center' }}>
        {demo ? 'Demo. Robin is pretend, and nothing leaves this iPhone.' : 'Offline. You are seeing the last saved page.'}
      </Text>
    </View>
  );
}
/** A page with a back button. */
export function Screen({ title, children, close, footer, scroll = true }: { title: string; children: ReactNode; close?: boolean; footer?: ReactNode; scroll?: boolean }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/main'));
  return (
    <View style={{ flex: 1, backgroundColor: t.desk, paddingTop: inset.top }}>
      <DemoBar />
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, minHeight: 52 }}>
        <IconBtn name={close ? 'close' : 'back'} label={close ? 'Close' : 'Back'} onPress={back} />
        <T k="head" style={{ flex: 1 }} numberOfLines={1}>{title}</T>
      </View>
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: 20, paddingTop: 6, paddingBottom: inset.bottom + 32, flexGrow: 1 }}>{children}</ScrollView> : <View style={{ flex: 1 }}>{children}</View>}
      {footer}
    </View>
  );
}
export function Row({ title, note, onPress, right, danger }: { title: string; note?: string; onPress?: () => void; right?: ReactNode; danger?: boolean }) {
  const t = useTheme();
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, borderBottomWidth: 1.5, borderColor: t.rule }}>
      <View style={{ flex: 1 }}><T k="strong" c={danger && !t.dark ? '#A11222' : t.ink}>{title}</T>{note ? <T k="small" c={t.ink} style={{ opacity: 0.8 }}>{note}</T> : null}</View>
      {right ?? (onPress ? <Icon name="next" color={t.ink} size={20} /> : null)}
    </View>
  );
  return onPress ? <Pressable accessibilityRole="button" onPress={() => { tap(); onPress(); }} style={({ pressed }) => pressed && { opacity: 0.5 }}>{body}</Pressable> : body;
}
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.paper, borderRadius: 6, paddingHorizontal: 18, paddingVertical: 6, marginBottom: 16 }, style]}>{children}</View>;
}
export function Pick({ label, on, onPress, locked }: { label: string; on: boolean; onPress: () => void; locked?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={locked ? `${label}, Premium` : label} onPress={() => { tap(); onPress(); }}
      style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22, borderWidth: 2, borderColor: on ? t.accent : t.rule, backgroundColor: on ? t.accent : t.paper }}>
      <Text style={{ fontFamily: UI.semi, fontSize: 16, color: on ? t.onAccent : t.ink }}>{label}{locked ? '  Premium' : ''}</Text>
    </Pressable>
  );
}
const s = StyleSheet.create({
  icon: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  btn: { minHeight: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 8 },
});
