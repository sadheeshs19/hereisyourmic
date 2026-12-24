import * as Haptics from 'expo-haptics';
import { Platform, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { DHIKR } from '../data/dhikr';
import { usePurchases } from '../lib/purchases';
import { localKey, useStore } from '../lib/store';
import type { Open } from '../nav';
import { FONT } from '../theme';
import { IconBtn, success, T, tap, useTheme } from '../ui';

const TARGETS = [33, 100, 0];

export function DhikrScreen({ open }: { open: Open }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { s, update } = useStore();
  const { isPremium } = usePurchases();
  const customs = isPremium ? s.custom : [];
  const current = DHIKR.find((d) => d.id === s.dhikrId) ?? (customs.includes(s.dhikrId) ? { id: s.dhikrId, ar: '', tr: s.dhikrId, en: '' } : DHIKR[0]);
  const today = s.log[localKey()] ?? 0;
  const lap = s.target || 33;
  const beads = 33;
  const inLap = s.count % lap;
  const full = s.count > 0 && inLap === 0;
  const lit = full ? beads : Math.floor((inLap / lap) * beads + 1e-6);

  const count = () => {
    const n = s.count + 1;
    if (s.target && n % s.target === 0) success();
    else if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const k = localKey();
    update((o) => ({ count: o.count + 1, log: { ...o.log, [k]: (o.log[k] ?? 0) + 1 } }));
  };
  const undo = () => {
    if (!s.count) return;
    const k = localKey();
    update((o) => ({ count: o.count - 1, log: { ...o.log, [k]: Math.max(0, (o.log[k] ?? 0) - 1) } }));
  };

  const size = Math.min(width - 32, height * 0.44, 360);
  const c = size / 2;
  const R = c - 14;
  const chip = (id: string, label: string, on: boolean, press: () => void) => (
    <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => (tap(), press())} style={{ paddingHorizontal: 16, minHeight: 42, justifyContent: 'center', borderRadius: 21, backgroundColor: on ? t.accent : t.panel }}>
      <T c={on ? t.onAccent : t.ink} style={{ fontFamily: FONT.medium }}>{label}</T>
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.page, paddingTop: inset.top + 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 22, paddingRight: 14 }}>
        <T k="title" style={{ flex: 1 }}>Dhikr</T>
        <IconBtn name="undo" label="Undo last count" onPress={undo} />
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => (tap(), update({ count: 0 }))} style={{ paddingHorizontal: 8 }}>
          <T c={t.accent} style={{ fontFamily: FONT.medium }}>Reset</T>
        </Pressable>
      </View>
      <View style={{ height: 58 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 22, gap: 8, alignItems: 'center' }}>
          {DHIKR.map((d) => chip(d.id, d.tr, d.id === current.id, () => update({ dhikrId: d.id, count: 0 })))}
          {customs.map((x) => chip(x, x, x === current.id, () => update({ dhikrId: x, count: 0 })))}
          {chip('add', 'Add your own', false, () => open(isPremium ? { name: 'history' } : { name: 'paywall', from: 'dhikr' }))}
        </ScrollView>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Count ${current.tr}. ${s.count} so far`} onPress={count} style={({ pressed }) => ({ flex: 1, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.985 : 1 }] })}>
        {current.ar ? <T center c={t.ink} style={{ fontFamily: FONT.quran, fontSize: 32, lineHeight: 64, paddingHorizontal: 20 }}>{current.ar}</T> : null}
        <T center style={{ paddingHorizontal: 30, marginBottom: 14 }}>{current.en || current.tr}</T>
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={size} height={size} style={{ position: 'absolute' }}>
            <Circle cx={c} cy={c} r={R} stroke={t.line} strokeWidth={2} fill="none" />
            {[...Array(beads)].map((_, i) => {
              const a = ((i + 0.5) / beads) * Math.PI * 2;
              const on = i < lit;
              return <Circle key={i} cx={c + R * Math.sin(a)} cy={c - R * Math.cos(a)} r={size / 36} fill={on ? t.accent : t.panel} stroke={on ? t.accent : t.soft} strokeOpacity={on ? 1 : 0.45} strokeWidth={1.5} />;
            })}
            <Path d={`M${c} 2v22`} stroke={t.ink} strokeWidth={4} strokeLinecap="round" />
          </Svg>
          <T k="title" style={{ fontSize: 84, lineHeight: 100, fontVariant: ['tabular-nums'] }}>{s.count}</T>
          <T>{s.target ? `of ${s.target}` : 'no target'}</T>
        </View>
      </Pressable>
      <View style={{ paddingHorizontal: 22, paddingBottom: 16, paddingTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {TARGETS.map((n) => chip(`t${n}`, n ? `${n}` : 'Open', s.target === n, () => update({ target: n, count: 0 })))}
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => (tap(), open(isPremium ? { name: 'history' } : { name: 'paywall', from: 'dhikr' }))} style={{ flex: 1, alignItems: 'flex-end' }}>
          <T k="small" style={{ textDecorationLine: 'underline' }}>{`${today} today`}</T>
        </Pressable>
      </View>
    </View>
  );
}
