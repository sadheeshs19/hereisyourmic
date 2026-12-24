import * as Haptics from 'expo-haptics';
import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, TextProps, View, ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { C, F } from '../lib/theme';

export const tap = () => Haptics.selectionAsync().catch(() => {});

export function T({ k = 'body', color = C.ink, style, ...p }: TextProps & { k?: 'title' | 'head' | 'body' | 'strong' | 'small'; color?: string }) {
  return <Text maxFontSizeMultiplier={1.35} {...p} style={[S[k], { color }, style]} />;
}

export function Button({ label, onPress, tone = 'ink', busy, disabled, style }: {
  label: string; onPress: () => void; tone?: 'ink' | 'wax' | 'quiet' | 'film'; busy?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const bg = { ink: C.ink, wax: C.wax, quiet: 'transparent', film: C.film2 }[tone];
  const fg = tone === 'quiet' ? C.ink : '#fff';
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled, busy: !!busy }}
      disabled={disabled || busy} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [S.btn, { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.82 : 1 }, tone === 'quiet' && { minHeight: 44 }, style]}>
      {busy ? <ActivityIndicator color={fg} /> : <T k="strong" color={fg} style={{ textAlign: 'center' }}>{label}</T>}
    </Pressable>
  );
}

const PATHS = {
  close: 'M6 6L18 18M18 6L6 18',
  back: 'M15 5L8 12L15 19',
  camera: 'M4 8.5C4 7.7 4.7 7 5.5 7H8L9.5 5H14.5L16 7H18.5C19.3 7 20 7.7 20 8.5V17.5C20 18.3 19.3 19 18.5 19H5.5C4.7 19 4 18.3 4 17.5Z',
  grid: 'M4 4H20V20H4ZM9.3 4V20M14.7 4V20M4 9.3H20M4 14.7H20',
  gridOff: 'M4 4H20V20H4Z',
  timer: 'M12 8V13L15 15M9.5 2.5H14.5',
  swap: 'M4 9H17L13.5 5.5M20 15H7L10.5 18.5',
  flip: 'M12 3V21M9 7L3.5 17H9ZM15 7L20.5 17H15Z',
  lock: 'M7 11V8C7 5.2 9.2 3.5 12 3.5S17 5.2 17 8V11M5.5 11H18.5V20H5.5Z',
  reset: 'M5 5V10H10M5.5 10C7 6.8 9.6 5 12.5 5C16.6 5 20 8.2 20 12.2S16.6 19.5 12.5 19.5C9.4 19.5 6.8 17.7 5.6 15',
  bolt: 'M13 3L5.5 13.5H11L10 21L18 10H12.5Z',
  gear: 'M4 7H13M17 7H20M4 17H7M11 17H20',
  eye: 'M2.5 12C5 7.5 8.3 5.5 12 5.5S19 7.5 21.5 12C19 16.5 15.7 18.5 12 18.5S5 16.5 2.5 12Z',
  ring: 'M15.5 4.6C9.5 2.6 4 6.4 4 12.2C4 17.6 7.8 20.6 12.2 20.4C17.4 20.2 20.4 16.2 20 11.4C19.6 7 16 3.6 10.6 4.6',
  chevron: 'M9 5L16 12L9 19',
  check: 'M5 12.5L10 17.5L19 7',
};
export type IconName = keyof typeof PATHS;
export function Icon({ name, size = 24, color = C.ink, fill }: { name: IconName; size?: number; color?: string; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={PATHS[name]} fill={fill ?? 'none'} stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      {name === 'camera' && <Circle cx={12} cy={13} r={3.2} fill="none" stroke={color} strokeWidth={1.8} />}
      {name === 'timer' && <Circle cx={12} cy={13} r={7.5} fill="none" stroke={color} strokeWidth={1.8} />}
      {name === 'eye' && <Circle cx={12} cy={12} r={2.8} fill="none" stroke={color} strokeWidth={1.8} />}
      {name === 'gear' && <><Circle cx={15} cy={7} r={2} fill="none" stroke={color} strokeWidth={1.8} /><Circle cx={9} cy={17} r={2} fill="none" stroke={color} strokeWidth={1.8} /></>}
    </Svg>
  );
}

export function IconButton({ name, label, onPress, color, caption, active, style, fill }: {
  name: IconName; label: string; onPress: () => void; color?: string; caption?: string; active?: boolean; style?: StyleProp<ViewStyle>; fill?: string;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active }} hitSlop={6}
      onPress={() => { tap(); onPress(); }} style={({ pressed }) => [S.icon, { opacity: pressed ? 0.6 : 1 }, style]}>
      <Icon name={name} color={color} fill={fill} />
      {!!caption && <T k="small" color={color} maxFontSizeMultiplier={1.1} style={{ fontSize: 12, lineHeight: 15 }}>{caption}</T>}
    </Pressable>
  );
}

export const Row = ({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>{children}</View>
);

const S = StyleSheet.create({
  title: { fontFamily: F.black, fontSize: 34, lineHeight: 37, letterSpacing: -0.9 },
  head: { fontFamily: F.bold, fontSize: 21, lineHeight: 26, letterSpacing: -0.3 },
  strong: { fontFamily: F.bold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: F.body, fontSize: 17, lineHeight: 24 },
  small: { fontFamily: F.medium, fontSize: 14, lineHeight: 19 },
  btn: { minHeight: 56, borderRadius: 6, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  icon: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
