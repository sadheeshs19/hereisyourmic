import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Mark, Sparkle } from '../components/icons';
import { PrimaryButton, tap } from '../components/ui';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const PAGES = [
  { kicker: 'Maneva', title: 'See your next\nhaircut first.', body: 'Add one selfie and try cuts, bangs and colours on your own face before you book.' },
  { kicker: 'No more salon regret', title: 'Walk in\nknowing.', body: 'Every look comes with a salon card: your new look plus the exact words to ask your stylist for.' },
];

const GOALS = ['A big change', 'Bangs, maybe', 'A new colour', 'Just a refresh', 'An event look'];

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { updateSettings } = useStore();
  const [i, setI] = useState(0);
  const [goal, setGoal] = useState<string | null>(null);
  const fade = useRef(new Animated.Value(1)).current;
  const last = i === PAGES.length;

  const go = (n: number) =>
    Animated.timing(fade, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      setI(n);
      Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    });

  const next = () => {
    if (!last) return go(i + 1);
    updateSettings({ onboarded: true, goal: goal ?? undefined });
    router.replace('/');
    setTimeout(() => router.push({ pathname: '/paywall', params: { from: 'onboarding' } }), 50);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 18, paddingBottom: insets.bottom + 18 }}>
      <View style={st.dots}>
        {[0, 1, 2].map(k => (
          <View key={k} style={[st.dot, k === i && st.dotOn]} />
        ))}
      </View>
      <Animated.View style={{ flex: 1, opacity: fade }}>
        {!last ? (
          <>
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <Scene page={i} />
            </View>
            <View style={{ paddingHorizontal: 26 }}>
              <Text style={st.kicker}>{PAGES[i].kicker.toUpperCase()}</Text>
              <Text style={st.title}>{PAGES[i].title}</Text>
              <Text style={st.body}>{PAGES[i].body}</Text>
            </View>
          </>
        ) : (
          <View style={{ flex: 1, paddingHorizontal: 26, justifyContent: 'center' }}>
            <Text style={st.kicker}>ONE QUICK QUESTION</Text>
            <Text style={st.title}>What are you{'\n'}thinking about?</Text>
            <View style={{ gap: 10, marginTop: 22 }}>
              {GOALS.map(g => (
                <Pressable key={g} onPress={() => (tap(), setGoal(g))} style={[st.goal, goal === g && st.goalOn]}>
                  <Text style={[st.goalText, goal === g && { color: C.roseDeep }]}>{g}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </Animated.View>
      <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
        <PrimaryButton label={last ? 'Show me' : 'Continue'} onPress={next} style={last && !goal && { opacity: 0.6 }} />
      </View>
    </View>
  );
}

// Two drawn photo cards: the same face with today's hair, and with a new look.
function Scene({ page }: { page: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Face hair="#5B3A2C" short={false} style={{ transform: [{ rotate: '-6deg' }], marginRight: -18 }} label="Now" />
      <Face hair={page === 0 ? '#C88A4A' : '#8E3A50'} short style={{ transform: [{ rotate: '5deg' }], zIndex: 2 }} label={page === 0 ? 'Bob · Honey' : 'Your card'} glow />
    </View>
  );
}

function Face({ hair, short, style, label, glow }: { hair: string; short: boolean; style?: any; label: string; glow?: boolean }) {
  return (
    <View style={[st.face, glow && st.faceGlow, style]}>
      <LinearGradient colors={['#F8E7E1', '#F1D7CF']} style={st.faceBg}>
        <View style={[st.hairBack, { backgroundColor: hair, height: short ? 86 : 150 }]} />
        <View style={st.head} />
        <View style={[st.fringe, { backgroundColor: hair }]} />
        <View style={st.neck} />
      </LinearGradient>
      <View style={st.faceLabel}>
        {glow ? <Sparkle size={10} color={C.rose} /> : <Mark size={10} />}
        <Text style={st.faceLabelText}>{label}</Text>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.line },
  dotOn: { width: 22, backgroundColor: C.rose },
  kicker: { color: C.rose, fontFamily: F.semi, fontSize: 12, letterSpacing: 1.6 },
  title: { color: C.text, fontFamily: F.serif, fontSize: 38, letterSpacing: -0.9, lineHeight: 44, marginTop: 10 },
  body: { color: C.dim, fontFamily: F.body, fontSize: 16, lineHeight: 24, marginTop: 12 },
  goal: { backgroundColor: C.surface, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 18, borderWidth: 1.5, borderColor: C.line },
  goalOn: { borderColor: C.rose, backgroundColor: '#FFF4F3' },
  goalText: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  face: { width: 150, borderRadius: 22, backgroundColor: '#fff', padding: 8, shadowColor: '#5A2A33', shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 4 },
  faceGlow: { shadowOpacity: 0.25 },
  faceBg: { height: 190, borderRadius: 16, overflow: 'hidden', alignItems: 'center' },
  hairBack: { position: 'absolute', top: 30, width: 104, borderRadius: 52 },
  head: { marginTop: 46, width: 70, height: 84, borderRadius: 36, backgroundColor: '#E9BFA6' },
  fringe: { position: 'absolute', top: 36, width: 82, height: 36, borderTopLeftRadius: 42, borderTopRightRadius: 42, borderBottomLeftRadius: 14, borderBottomRightRadius: 30 },
  neck: { width: 110, height: 60, borderTopLeftRadius: 55, borderTopRightRadius: 55, backgroundColor: '#D9A4A6', marginTop: 6 },
  faceLabel: { flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center', paddingTop: 8, paddingBottom: 2 },
  faceLabelText: { color: C.text, fontFamily: F.semi, fontSize: 12 },
});
