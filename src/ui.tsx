import * as Haptics from 'expo-haptics';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './icons';
import { FONTS, THEMES, type Theme } from './theme';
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

export function useReduceMotion() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setOn).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setOn);
    return () => sub.remove();
  }, []);
  return on;
}

type TProps = { children: ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number };

export function Display({ children, style, numberOfLines }: TProps) {
  const t = useTheme();
  return (
    <Text numberOfLines={numberOfLines} style={[{ fontFamily: FONTS.display, color: t.ink, fontSize: 30, lineHeight: 38, letterSpacing: -0.3 }, style]}>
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
  return <Text style={[{ fontFamily: FONTS.medium, color: t.soft, fontSize: 14 }, style]}>{children}</Text>;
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
  kind?: 'primary' | 'ghost' | 'outline';
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.accent : 'transparent';
  const fg = kind === 'primary' ? t.accentInk : t.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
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

export function Choice({ title, sub, selected, onPress, multi }: { title: string; sub?: string; selected: boolean; onPress: () => void; multi?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected }}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [styles.choice, { backgroundColor: selected ? t.hero : t.card, borderColor: selected ? t.accent : t.line, opacity: pressed ? 0.9 : 1 }]}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: FONTS.bold, fontSize: 16, color: t.ink }}>{title}</Text>
        {sub ? <Text style={{ fontFamily: FONTS.body, fontSize: 14, marginTop: 2, color: t.soft }}>{sub}</Text> : null}
      </View>
      <View style={[styles.tick, { borderRadius: multi ? 8 : 12, borderColor: selected ? t.accent : t.faint, backgroundColor: selected ? t.accent : 'transparent' }]}>
        {selected ? <Icon name="check" size={16} color={t.accentInk} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { minHeight: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderWidth: 1 },
  choice: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18, borderRadius: 20, borderWidth: 1.5, marginBottom: 10, gap: 12 },
  tick: { width: 24, height: 24, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});

// Keeps scrolled content from running under the clock and battery.
export function StatusShield({ color }: { color?: string }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  return <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: inset.top, backgroundColor: color ?? t.paper }} />;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.card, borderRadius: 24, padding: 18 }, style]}>{children}</View>;
}

export function Chip({ title, on, onPress, color }: { title: string; on: boolean; onPress: () => void; color?: string }) {
  const t = useTheme();
  const c = color ?? t.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [{ paddingHorizontal: 14, paddingVertical: 11, borderRadius: 999, borderWidth: 1, borderColor: on ? c : t.line, backgroundColor: on ? c : t.paper, opacity: pressed ? 0.85 : 1 }]}
    >
      <Text style={{ fontFamily: FONTS.medium, fontSize: 14, color: on ? t.paper : t.ink }}>{title}</Text>
    </Pressable>
  );
}

// Five tappable dots with words under the ends, for energy, mood and sleep.
export function Scale({ value, onChange, low, high }: { value?: number; onChange: (n: number) => void; low: string; high: string }) {
  const t = useTheme();
  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {[1, 2, 3, 4, 5].map((n) => {
          const on = value === n;
          return (
            <Pressable
              key={n}
              accessibilityLabel={`${n} of 5`}
              onPress={() => {
                tap();
                onChange(n);
              }}
              style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: on ? t.accent : t.line, backgroundColor: on ? t.accent : t.paper }}
            >
              <Text style={{ fontFamily: FONTS.bold, fontSize: 16, color: on ? t.accentInk : t.soft }}>{n}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
        <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.faint }}>{low}</Text>
        <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.faint }}>{high}</Text>
      </View>
    </View>
  );
}
