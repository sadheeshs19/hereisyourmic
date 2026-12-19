import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../lib/theme';
import { Gear } from './icons';
import { Eyebrow } from './ui';
import { Pressable } from 'react-native';

export function TabHeader({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.wrap, { paddingTop: insets.top + 10 }]}>
      <View style={{ flex: 1 }}>
        <Eyebrow color={C.accentDeep}>{eyebrow}</Eyebrow>
        <Text style={s.title}>{title}</Text>
        {sub ? <Text style={s.sub}>{sub}</Text> : null}
      </View>
      <Pressable accessibilityLabel="Settings" onPress={() => router.push('/settings')} hitSlop={10} style={({ pressed }) => [s.gear, pressed && { opacity: 0.6 }]}>
        <Gear color={C.dim} />
      </Pressable>
    </View>
  );
}

/** Re-renders every `ms` so countdowns stay fresh. */
export function useNow(ms = 30_000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontFamily: F.serif, fontSize: 32, lineHeight: 38, color: C.text, marginTop: 4 },
  sub: { fontFamily: F.body, fontSize: 15, lineHeight: 21, color: C.dim, marginTop: 4 },
  gear: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
});
