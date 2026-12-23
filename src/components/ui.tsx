import * as Haptics from 'expo-haptics';
import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, Text, TextProps, TextStyle, View, ViewProps, ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useT } from '../lib/i18n';
import { F, useC } from '../lib/theme';

export const tap = () => {
  Haptics.selectionAsync().catch(() => {});
};

/** Text that follows the chosen language's direction. Pass `de` for German, which always runs left to right. */
export function Txt({ de, w = 'body', size = 16, color, style, ...p }: TextProps & { de?: boolean; w?: keyof typeof F; size?: number; color?: string; style?: StyleProp<TextStyle> }) {
  const C = useC();
  const { rtl } = useT();
  const right = rtl && !de;
  return <Text maxFontSizeMultiplier={1.5} accessibilityLanguage={de ? 'de-DE' : undefined} {...p} style={[{ fontFamily: F[w], fontSize: size, lineHeight: Math.round(size * (size > 24 ? 1.25 : 1.45)), color: color ?? C.text, textAlign: right ? 'right' : 'left', writingDirection: right ? 'rtl' : 'ltr' }, style]} />;
}
export function Row({ style, ...p }: ViewProps) {
  const { rtl } = useT();
  return <View {...p} style={[{ flexDirection: rtl ? 'row-reverse' : 'row', alignItems: 'center' }, style]} />;
}
export function Button({ label, onPress, kind = 'main', busy, style }: { label: string; onPress: () => void; kind?: 'main' | 'butter' | 'quiet'; busy?: boolean; style?: StyleProp<ViewStyle> }) {
  const C = useC();
  const bg = kind === 'main' ? C.act : kind === 'butter' ? C.butter : 'transparent';
  const fg = kind === 'main' ? C.onAct : kind === 'butter' ? C.onButter : C.text;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ busy: !!busy }} disabled={busy} onPress={() => (tap(), onPress())} style={({ pressed }) => [{ minHeight: 54, borderRadius: 16, paddingHorizontal: 20, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: bg, borderWidth: kind === 'quiet' ? 1.5 : 0, borderColor: C.line, opacity: pressed || busy ? 0.75 : 1 }, style]}>
      {busy ? <ActivityIndicator color={fg} /> : <Txt w="semi" size={17} color={fg} style={{ textAlign: 'center' }}>{label}</Txt>}
    </Pressable>
  );
}
export function LinkBtn({ label, onPress, color }: { label: string; onPress: () => void; color?: string }) {
  const C = useC();
  return (
    <Pressable accessibilityRole="button" onPress={() => (tap(), onPress())} hitSlop={6} style={{ minHeight: 44, justifyContent: 'center' }}>
      <Txt w="semi" size={15} color={color ?? C.act} style={{ textDecorationLine: 'underline' }}>{label}</Txt>
    </Pressable>
  );
}
export function IconBtn({ label, onPress, children }: { label: string; onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => (tap(), onPress())} hitSlop={6} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
      {children}
    </Pressable>
  );
}
type I = { size?: number; color: string };
export const Mic = ({ size = 30, color }: I) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
    <Rect x={9} y={2.5} width={6} height={11.5} rx={3} fill={color} />
    <Path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22" />
  </Svg>
);
export const Gear = ({ size = 24, color }: I) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
    <Path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
    <Circle cx={16} cy={7} r={2.6} />
    <Circle cx={8} cy={17} r={2.6} />
  </Svg>
);
export const Cross = ({ size = 24, color }: I) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={2.2} strokeLinecap="round">
    <Path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);
export const Chevron = ({ size = 20, color }: I) => {
  const { rtl } = useT();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <Path d={rtl ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </Svg>
  );
};
export const Lock = ({ size = 18, color }: I) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2}>
    <Rect x={5} y={11} width={14} height={9.5} rx={2.5} fill={color} />
    <Path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Svg>
);
export const Mark = ({ ok }: { ok: boolean }) => {
  const C = useC();
  return ok ? (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={11} fill={C.good} />
      <Path d="M7 12.5l3.4 3.4L17 9" fill="none" stroke={C.bg} strokeWidth={2.6} />
    </Svg>
  ) : (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={C.bad} strokeWidth={2.2}>
      <Circle cx={12} cy={12} r={10} />
      <Path d="M12 7v10M7 12h10" />
    </Svg>
  );
};
