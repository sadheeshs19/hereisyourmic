import * as Haptics from 'expo-haptics';
import { createContext, useContext, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text as RNText, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { FONT, type Theme } from './theme';

export const ThemeCtx = createContext<Theme | null>(null);
export function useTheme() {
  const t = useContext(ThemeCtx);
  if (!t) throw new Error('no theme');
  return t;
}
export const tap = () => void (Platform.OS !== 'web' && Haptics.selectionAsync().catch(() => {}));
export const success = () => void (Platform.OS !== 'web' && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}));

type Kind = 'title' | 'head' | 'body' | 'small' | 'strong';
const KIND: Record<Kind, TextStyle> = {
  title: { fontFamily: FONT.display, fontSize: 32, lineHeight: 40 },
  head: { fontFamily: FONT.display, fontSize: 21, lineHeight: 28 },
  body: { fontFamily: FONT.body, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: FONT.body, fontSize: 14, lineHeight: 20 },
  strong: { fontFamily: FONT.bold, fontSize: 16, lineHeight: 23 },
};
export function T({ children, k = 'body', c, style, center }: { children: ReactNode; k?: Kind; c?: string; style?: StyleProp<TextStyle>; center?: boolean }) {
  const t = useTheme();
  const auto = k === 'small' || k === 'body' ? t.soft : t.ink;
  return (
    <RNText maxFontSizeMultiplier={k === 'title' ? 1.2 : 1.5} accessibilityRole={k === 'title' || k === 'head' ? 'header' : undefined} style={[KIND[k], { color: c ?? auto }, center && { textAlign: 'center' }, style]}>
      {/* Reem Kufi has a very narrow word space, so headings get a wider one. */}
      {(k === 'title' || k === 'head') && typeof children === 'string' ? children.replace(/ /g, '\u00A0 ') : children}
    </RNText>
  );
}

export function Button({ title, onPress, quiet, disabled, style }: { title: string; onPress: () => void; quiet?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [styles.btn, quiet ? null : { backgroundColor: t.accent }, { opacity: disabled ? 0.45 : pressed ? 0.8 : 1 }, style]}
    >
      <RNText maxFontSizeMultiplier={1.3} style={{ fontFamily: FONT.bold, fontSize: 17, color: quiet ? t.accent : t.onAccent, textAlign: 'center' }}>{title}</RNText>
    </Pressable>
  );
}

// A settings-style line: label, optional detail, something on the right.
export function Row({ title, sub, right, onPress, last, role, checked }: { title: string; sub?: string; right?: ReactNode; onPress?: () => void; last?: boolean; role?: 'button' | 'radio' | 'switch'; checked?: boolean }) {
  const t = useTheme();
  const inner = (
    <>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <T c={t.ink} style={{ fontFamily: FONT.medium }}>{title}</T>
        {sub ? <T k="small">{sub}</T> : null}
      </View>
      {typeof right === 'string' ? <T k="body">{right}</T> : right}
    </>
  );
  const st = [styles.row, { borderColor: t.line, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth }];
  if (!onPress) return <View style={st}>{inner}</View>;
  return (
    <Pressable
      accessibilityRole={role ?? 'button'}
      accessibilityState={checked === undefined ? undefined : { checked }}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [...st, pressed && { opacity: 0.6 }]}
    >
      {inner}
    </Pressable>
  );
}
export function Group({ title, note, children }: { title?: string; note?: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ marginTop: 26 }}>
      {title ? <T k="head" style={{ marginBottom: 8 }}>{title}</T> : null}
      <View style={{ backgroundColor: t.panel, borderRadius: 18, paddingHorizontal: 16 }}>{children}</View>
      {note ? <T k="small" style={{ marginTop: 8 }}>{note}</T> : null}
    </View>
  );
}
export function Toggle({ on }: { on: boolean }) {
  const t = useTheme();
  return (
    <View style={{ width: 48, height: 28, borderRadius: 14, padding: 3, backgroundColor: on ? t.accent : t.line, alignItems: on ? 'flex-end' : 'flex-start' }}>
      <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: on ? t.onAccent : t.panel }} />
    </View>
  );
}
export function Stepper({ value, onChange, min, max, label }: { value: number; onChange: (v: number) => void; min: number; max: number; label: string }) {
  const t = useTheme();
  const B = ({ d, glyph }: { d: number; glyph: string }) => {
    const off = value + d < min || value + d > max;
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}, ${d > 0 ? 'more' : 'less'}`} disabled={off} hitSlop={6} onPress={() => (tap(), onChange(value + d))} style={[styles.step, { borderColor: t.line, opacity: off ? 0.35 : 1 }]}>
        <RNText style={{ fontFamily: FONT.medium, fontSize: 20, lineHeight: 24, color: t.ink }}>{glyph}</RNText>
      </Pressable>
    );
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <B d={-1} glyph="−" />
      <T c={t.ink} style={{ width: 44, textAlign: 'center', fontVariant: ['tabular-nums'] }}>{value > 0 ? `+${value}` : `${value}`.replace('-', '−')}</T>
      <B d={1} glyph="+" />
    </View>
  );
}
export function Check() {
  const t = useTheme();
  return <Icon name="check" color={t.accent} size={22} />;
}

const PATHS = {
  today: 'M3 17h18M6 17a6 6 0 0 1 12 0M12 4v3M4.6 9.2l1.8 1.5M19.4 9.2l-1.8 1.5M8 21h8',
  daily: 'M12 6.5C10 5 7 4.5 3.5 5v13c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500v13',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400zM9 19.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400z',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4',
  bellOff: 'M8 6.500A6 6 0 0 1 18 11v4M6 10.500V16l-1.500 2H17M10 20.500h4M4 4l16 16',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  close: 'M6 6l12 12M18 6L6 18',
  pin: 'M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  heart: 'M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7.500a4.200 4.200 0 0 1 8 1.700C20 15 12 20 12 20z',
  lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  share: 'M12 15V4M8 7.500L12 4l4 3.500M5 12v8h14v-8',
  undo: 'M8 5L4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3',
} as const;
export type IconName = keyof typeof PATHS | 'qibla' | 'dhikr';
export function Icon({ name, color, size = 24, fill }: { name: IconName; color: string; size?: number; fill?: boolean }) {
  const p = { stroke: color, strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: fill ? color : 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'qibla' ? (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M12 6l3 9-3-2-3 2z" {...p} fill={color} />
        </>
      ) : name === 'dhikr' ? (
        <>
          {[...Array(9)].map((_, i) => {
            const a = (i / 9) * Math.PI * 2 + Math.PI / 2;
            return <Circle key={i} cx={12 + 6.500 * Math.cos(a)} cy={9.500 + 6.500 * Math.sin(a)} r={1.500} fill={color} />;
          })}
          <Path d="M12 17.500V22" {...p} />
        </>
      ) : (
        <Path d={PATHS[name]} {...p} />
      )}
    </Svg>
  );
}
export function IconBtn({ name, label, onPress, color, fill, size = 24 }: { name: IconName; label: string; onPress: () => void; color?: string; fill?: boolean; size?: number }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} onPress={() => (tap(), onPress())} style={({ pressed }) => ({ width: 40, height: 40, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.5 : 1 })}>
      <Icon name={name} color={color ?? t.ink} fill={fill} size={size} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { minHeight: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingVertical: 10 },
  step: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
