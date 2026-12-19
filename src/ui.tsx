import * as Haptics from 'expo-haptics';
import { createContext, useContext, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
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

type TProps = { children: ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number };

export function Display({ children, style, numberOfLines }: TProps) {
  const t = useTheme();
  return (
    <Text numberOfLines={numberOfLines} style={[{ fontFamily: FONTS.display, color: t.ink, fontSize: 30, letterSpacing: -0.5 }, style]}>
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
  return <Text style={[{ fontFamily: FONTS.bold, color: t.faint, fontSize: 11, letterSpacing: 1.6, textTransform: 'uppercase' }, style]}>{children}</Text>;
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
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        styles.choice,
        { backgroundColor: selected ? t.ink : t.card, borderColor: selected ? t.ink : t.line, opacity: pressed ? 0.9 : 1 },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: FONTS.medium, fontSize: 17, color: selected ? t.paper : t.ink }}>{title}</Text>
        {sub ? <Text style={{ fontFamily: FONTS.body, fontSize: 13, marginTop: 2, color: selected ? t.paper : t.faint, opacity: 0.85 }}>{sub}</Text> : null}
      </View>
      {right ? <Text style={{ fontFamily: FONTS.bold, fontSize: 11, letterSpacing: 1, color: selected ? t.paper : t.accent }}>{right}</Text> : null}
    </Pressable>
  );
}

export function IconButton({ glyph, label, onPress, active }: { glyph: string; label: string; onPress: () => void; active?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityLabel={label}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [styles.icon, { borderColor: active ? t.accent : t.line, backgroundColor: active ? t.accent : t.card, opacity: pressed ? 0.8 : 1 }]}
    >
      <Text style={{ fontSize: 20, color: active ? t.accentInk : t.ink }}>{glyph}</Text>
      <Text style={{ fontFamily: FONTS.medium, fontSize: 11, color: active ? t.accentInk : t.soft, marginTop: 2 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderWidth: 1 },
  choice: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 18, borderRadius: 16, borderWidth: 1, marginBottom: 10 },
  icon: { width: 70, height: 62, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: 22, padding: 18 }, style]}>{children}</View>;
}

export function Chip({ title, on, onPress, color }: { title: string; on: boolean; onPress: () => void; color?: string }) {
  const t = useTheme();
  const c = color ?? t.ink;
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: on ? c : t.line, backgroundColor: on ? c : t.card, opacity: pressed ? 0.85 : 1 }]}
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
              style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: on ? t.accent : t.line, backgroundColor: on ? t.accent : t.card }}
            >
              <Text style={{ fontFamily: FONTS.bold, fontSize: 16, color: on ? t.accentInk : t.soft }}>{n}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
        <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: t.faint }}>{low}</Text>
        <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: t.faint }}>{high}</Text>
      </View>
    </View>
  );
}
