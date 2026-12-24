import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dew } from '../components/Dew';
import { Close } from '../components/icons';
import { tap } from '../components/ui';
import { SWAPS } from '../lib/content';
import { useReduceMotion } from '../lib/motion';
import { dewStage } from '../lib/plan';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F, skyById } from '../lib/theme';

const TOTAL = 180; // seconds
const PHASES: { label: string; secs: number; to: number }[] = [
  { label: 'Breathe in', secs: 4, to: 1 },
  { label: 'Hold', secs: 2, to: 1 },
  { label: 'Breathe out', secs: 6, to: 0 },
];

export default function Sos() {
  const insets = useSafeAreaInsets();
  const { profile, logs } = useStore();
  const { isPro } = usePro();
  const reduce = useReduceMotion();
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

  const size = scale.interpolate({ inputRange: [0, 1], outputRange: reduce ? [1, 1] : [0.72, 1.06] });
  const halo = scale.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] });
  const mm = Math.floor(Math.max(0, left) / 60);
  const ss = String(Math.max(0, left) % 60).padStart(2, '0');
  const swaps = [0, 1, 2].map(i => SWAPS[(swapStart + i) % SWAPS.length]);
  const whys = profile.whys.length ? profile.whys : ['Feel in control'];

  return (
    <View style={{ flex: 1, backgroundColor: '#3A2A58' }}>
      <LinearGradient colors={['#3A2A58', '#5A3A68', '#7A4466']} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 30, paddingHorizontal: 22 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={st.timer}>{done ? 'Done' : `${mm}:${ss}`}</Text>
          <Pressable accessibilityLabel="Close" hitSlop={10} onPress={() => router.back()} style={st.close}>
            <Close color={C.white} size={14} />
          </Pressable>
        </View>

        <Text style={st.title}>{done ? 'You rode the wave.' : 'Stay here with me a moment.'}</Text>
        <Text style={st.sub}>
          {done
            ? 'You gave yourself three minutes. Whatever you choose next is yours to choose.'
            : 'You don’t have to fight the feeling or fix it. Just breathe as Dew grows and settles.'}
        </Text>

        <View style={st.circleWrap}>
          <Animated.View style={[st.circleOuter, { opacity: halo, transform: [{ scale: size }] }]} />
          <Animated.View style={{ transform: [{ scale: size }] }}>
            <Dew size={170} stage={dewStage(Object.keys(logs).length).stage} mood={done ? 'happy' : 'sleepy'} sky={skyById(profile.sky, isPro)} shadow={false} />
          </Animated.View>
        </View>
        <Text accessibilityLiveRegion="polite" style={st.phase}>{done ? 'Well done' : PHASES[phase].label}</Text>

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
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: F.serif, fontSize: 30, lineHeight: 36, color: C.white, marginTop: 18 },
  sub: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: 'rgba(255,255,255,0.82)', marginTop: 10 },
  circleWrap: { height: 260, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  circleOuter: { position: 'absolute', width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(255,201,163,0.2)' },
  phase: { fontFamily: F.serif, fontSize: 28, lineHeight: 36, color: C.white, textAlign: 'center' },
  section: { fontFamily: F.semi, fontSize: 15, color: 'rgba(255,255,255,0.85)', marginTop: 22, marginBottom: 10 },
  why: { backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  whyText: { fontFamily: F.medium, fontSize: 14, color: C.white },
  swap: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 14, marginBottom: 8 },
  swapDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.sun, marginRight: 12 },
  swapText: { flex: 1, fontFamily: F.body, fontSize: 15, lineHeight: 21, color: C.white },
  more: { fontFamily: F.semi, fontSize: 14, color: '#FFC48F', marginTop: 6 },
  btn: { minHeight: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontFamily: F.semi, fontSize: 16 },
});
