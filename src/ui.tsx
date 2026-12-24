import * as Haptics from 'expo-haptics';
import { createContext, useContext, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { CREAM, FONTS, THEMES, type Theme } from './theme';
import { useStore } from './store';
import { usePurchases } from './purchases';

const ThemeCtx = createContext<Theme>(THEMES[0]);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { s } = useStore();
  const { isPremium } = usePurchases();
  const picked = THEMES.find((t) => t.id === s.themeId) ?? THEMES[0];
  const theme = picked.premium && !isPremium ? THEMES[0] : picked;
  return <ThemeCtx.Provider value={theme}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);

export function tap() {
  Haptics.selectionAsync().catch(() => {});
}

type TProps = { children: ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number };

export function Display({ children, style, numberOfLines }: TProps) {
  const t = useTheme();
  return (
    <Text numberOfLines={numberOfLines} style={[{ fontFamily: FONTS.display, color: t.ink, fontSize: 31, lineHeight: 38 }, style]}>
      {children}
    </Text>
  );
}

export function Body({ children, style, numberOfLines }: TProps) {
  const t = useTheme();
  return (
    <Text numberOfLines={numberOfLines} style={[{ fontFamily: FONTS.body, color: t.soft, fontSize: 16, lineHeight: 23 }, style]}>
      {children}
    </Text>
  );
}

export function Label({ children, style }: TProps) {
  const t = useTheme();
  return <Text style={[{ fontFamily: FONTS.bold, color: t.faint, fontSize: 13 }, style]}>{children}</Text>;
}

export function Button({
  title,
  onPress,
  kind = 'primary',
  style,
  disabled,
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'ghost' | 'outline' | 'cream';
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  const t = useTheme();
  // "cream" is the button that sits on the sky.
  const bg = kind === 'primary' ? t.accent : kind === 'cream' ? CREAM : 'transparent';
  const fg = kind === 'primary' ? t.accentInk : kind === 'cream' ? '#43183D' : t.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, borderColor: kind === 'outline' ? t.line : 'transparent', opacity: disabled ? 0.4 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
        style,
      ]}
    >
      <Text style={{ fontFamily: FONTS.bold, color: fg, fontSize: 16 }}>{title}</Text>
    </Pressable>
  );
}

export function Choice({ title, sub, selected, onPress, right }: { title: string; sub?: string; selected: boolean; onPress: () => void; right?: string }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        styles.choice,
        { backgroundColor: selected ? t.accent : t.card, borderColor: selected ? t.accent : t.line, opacity: pressed ? 0.9 : 1 },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: FONTS.medium, fontSize: 17, color: selected ? t.accentInk : t.ink }}>{title}</Text>
        {sub ? <Text style={{ fontFamily: FONTS.body, fontSize: 13, marginTop: 2, color: selected ? t.accentInk : t.faint, }}>{sub}</Text> : null}
      </View>
      {right ? <Text style={{ fontFamily: FONTS.bold, fontSize: 11, letterSpacing: 1, color: selected ? t.accentInk : t.accent }}>{right}</Text> : null}
    </Pressable>
  );
}

export function Switch({ on, onPress, label }: { on: boolean; onPress: () => void; label: string }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      hitSlop={8}
      onPress={() => {
        tap();
        onPress();
      }}
      style={[styles.switch, { backgroundColor: on ? t.accent : t.dark ? '#5A3C55' : '#CDBDC0' }]}
    >
      <View style={[styles.knob, { alignSelf: on ? 'flex-end' : 'flex-start' }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderWidth: 1 },
  choice: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 18, borderRadius: 16, borderWidth: 1, marginBottom: 10 },
  switch: { width: 50, height: 30, borderRadius: 15, padding: 3, justifyContent: 'center' },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
});
