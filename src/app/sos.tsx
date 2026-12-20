import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Close } from '../components/icons';
import { tap } from '../components/ui';
import { SWAPS } from '../lib/content';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const TOTAL = 180; // seconds
const PHASES: { label: string; secs: number; to: number }[] = [
  { label: 'Breathe in', secs: 4, to: 1 },
  { label: 'Hold', secs: 2, to: 1 },
  { label: 'Breathe out', secs: 6, to: 0 },
];

export default function Sos() {
  const insets = useSafeAreaInsets();
  const { profile } = useStore();
  const [left, setLeft] = useState(TOTAL);
  const [phase, setPhase] = useState(0);
  const [swapStart, setSwapStart] = useState(() => Math.floor(Math.random() * SWAPS.length));
  const scale = useRef(new Animated.Value(0)).current;
  const done = left <= 0;

  useEffect(() => {
    if (done) return;
    const t = setInterval(() => setLeft(l => l - 1), 1000);
    return () => clearInterval(t);
  }, [done]);

  useEffect(() => {
    if (done) return;
    const p = PHASES[phase];
    const anim = Animated.timing(scale, { toValue: p.to, duration: p.secs * 1000, easing: Easing.inOut(Easing.quad), useNativeDriver: true });
    anim.start();
    const t = setTimeout(() => setPhase(i => (i + 1) % PHASES.length), p.secs * 1000);
    return () => {
      clearTimeout(t);
      anim.stop();
    };
  }, [phase, done, scale]);

  const size = scale.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
  const mm = Math.floor(Math.max(0, left) / 60);
  const ss = String(Math.max(0, left) % 60).padStart(2, '0');
  const swaps = [0, 1, 2].map(i => SWAPS[(swapStart + i) % SWAPS.length]);
  const whys = profile.whys.length ? profile.whys : ['Feel in control'];

  return (
    <View style={{ flex: 1, backgroundColor: C.plum }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 30, paddingHorizontal: 22 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={st.timer}>{done ? 'Done' : `${mm}:${ss}`}</Text>
          <Pressable accessibilityLabel="Close" hitSlop={10} onPress={() => router.back()} style={st.close}>
            <Close color={C.white} size={14} />
          </Pressable>
        </View>

        <Text style={st.title}>{done ? 'You rode the wave.' : 'This feeling will pass.'}</Text>
        <Text style={st.sub}>
          {done
            ? 'Most cravings fade within 20 minutes. Whatever you choose now, you chose it with a clearer head.'
            : 'Cravings rise, peak and fall, like a wave. You don’t have to fight it. Just breathe with the circle.'}
        </Text>

        <View style={st.circleWrap}>
          <Animated.View style={[st.circleOuter, { transform: [{ scale: size }] }]} />
          <View style={st.circleInner}>
            <Text style={st.phase}>{done ? 'Well done' : PHASES[phase].label}</Text>
          </View>
        </View>

        <Text style={st.section}>Remember why</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {whys.map(w => (
            <View key={w} style={st.why}>
              <Text style={st.whyText}>{w}</Text>
            </View>
          ))}
        </View>

        <Text style={st.section}>Try one of these instead</Text>
        {swaps.map(s => (
          <View key={s} style={st.swap}>
            <View style={st.swapDot} />
            <Text style={st.swapText}>{s}</Text>
          </View>
        ))}
        <Pressable
          onPress={() => {
            tap();
            setSwapStart(i => (i + 3) % SWAPS.length);
          }}
          hitSlop={8}
        >
          <Text style={st.more}>Show other ideas</Text>
        </Pressable>

        <View style={{ marginTop: 28, gap: 10 }}>
          <Pressable accessibilityRole="button" onPress={() => router.back()} style={[st.btn, { backgroundColor: C.sun }]}>
            <Text style={[st.btnText, { color: C.text }]}>I’m okay now</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.replace('/help')} style={[st.btn, { backgroundColor: 'rgba(255,255,255,0.12)' }]}>
            <Text style={[st.btnText, { color: C.white }]}>Talk to someone</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  timer: { fontFamily: F.semi, fontSize: 15, color: 'rgba(255,255,255,0.75)', letterSpacing: 1 },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: F.serif, fontSize: 30, lineHeight: 36, color: C.white, marginTop: 18 },
  sub: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: 'rgba(255,255,255,0.82)', marginTop: 10 },
  circleWrap: { height: 260, alignItems: 'center', justifyContent: 'center', marginVertical: 18 },
  circleOuter: { position: 'absolute', width: 240, height: 240, borderRadius: 120, backgroundColor: 'rgba(240,169,59,0.28)' },
  circleInner: { width: 140, height: 140, borderRadius: 70, backgroundColor: C.sun, alignItems: 'center', justifyContent: 'center' },
  phase: { fontFamily: F.semi, fontSize: 16, color: C.text },
  section: { fontFamily: F.semi, fontSize: 12, letterSpacing: 1.2, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', marginTop: 22, marginBottom: 10 },
  why: { backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  whyText: { fontFamily: F.medium, fontSize: 14, color: C.white },
  swap: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 14, marginBottom: 8 },
  swapDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.sun, marginRight: 12 },
  swapText: { flex: 1, fontFamily: F.body, fontSize: 15, lineHeight: 21, color: C.white },
  more: { fontFamily: F.semi, fontSize: 14, color: C.sun, marginTop: 6 },
  btn: { minHeight: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontFamily: F.semi, fontSize: 16 },
});
