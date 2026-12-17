import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Mark } from '../components/icons';
import { PrimaryButton } from '../components/ui';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const PAGES = [
  {
    kicker: 'Glint',
    title: 'Say it once.\nSay it right.',
    body: 'Your script sits right under the camera, so you look at the lens, not at your notes.',
  },
  {
    kicker: 'At your pace',
    title: 'Words that keep\nup with you.',
    body: 'Set your speaking speed in words per minute. Tap to pause, drag to go back, tap to carry on.',
  },
  {
    kicker: 'One take',
    title: 'Record, save,\npost.',
    body: 'Film yourself with the front camera while you read, then save the video or share it straight away.',
  },
];

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { updateSettings } = useStore();
  const [i, setI] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;

  const next = () => {
    if (i < PAGES.length - 1) {
      Animated.timing(fade, { toValue: 0, duration: 160, useNativeDriver: true }).start(() => {
        setI(i + 1);
        Animated.timing(fade, { toValue: 1, duration: 260, useNativeDriver: true }).start();
      });
      return;
    }
    updateSettings({ onboarded: true });
    router.replace('/');
    setTimeout(() => router.push({ pathname: '/paywall', params: { from: 'onboarding' } }), 50);
  };

  const p = PAGES[i];
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 20 }}>
      <View style={st.dots}>
        {PAGES.map((_, k) => (
          <View key={k} style={[st.dot, k === i && st.dotOn]} />
        ))}
      </View>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <PhoneScene page={i} />
      </View>
      <Animated.View style={{ opacity: fade, paddingHorizontal: 26 }}>
        <Text style={st.kicker}>{p.kicker.toUpperCase()}</Text>
        <Text style={st.title}>{p.title}</Text>
        <Text style={st.body}>{p.body}</Text>
      </Animated.View>
      <View style={{ paddingHorizontal: 22, marginTop: 26 }}>
        <PrimaryButton label={i < PAGES.length - 1 ? 'Continue' : 'Get started'} onPress={next} />
      </View>
    </View>
  );
}

// A small drawn phone showing words gliding up under the lens.
function PhoneScene({ page }: { page: number }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(y, { toValue: 1, duration: 7000, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [y]);
  const translateY = y.interpolate({ inputRange: [0, 1], outputRange: [0, -180] });
  const lines = ['Hi, and welcome', 'back. Today I want', 'to show you one', 'simple thing that', 'changed how I', 'make videos. I used', 'to film the same', 'intro ten times.', 'Hi, and welcome', 'back. Today I want'];
  return (
    <View style={st.phoneWrap}>
      <View style={st.phone}>
        <View style={st.lens} />
        <LinearGradient colors={['#20180B', '#120F0A']} style={st.screen}>
          <View style={st.window}>
            <Animated.View style={{ transform: [{ translateY }] }}>
              {lines.map((l, k) => (
                <Text key={k} style={[st.line, k % 8 === 1 && { color: C.text }]}>
                  {l}
                </Text>
              ))}
            </Animated.View>
            <LinearGradient colors={['#20180B', 'transparent']} style={st.fadeTop} />
            <LinearGradient colors={['transparent', '#18130B']} style={st.fadeBottom} />
            <View style={st.readLine} />
          </View>
          <View style={st.face}>
            <View style={st.head} />
            <View style={st.shoulders} />
          </View>
          {page === 2 ? <View style={st.recDot} /> : null}
          {page === 1 ? (
            <View style={st.speedPill}>
              <Text style={st.speedText}>140 wpm</Text>
            </View>
          ) : null}
          {page === 0 ? (
            <View style={st.markPos}>
              <Mark size={22} />
            </View>
          ) : null}
        </LinearGradient>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  dots: { flexDirection: 'row', gap: 6, alignSelf: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.line },
  dotOn: { width: 22, backgroundColor: C.glint },
  kicker: { color: C.glint, fontFamily: F.semi, fontSize: 12, letterSpacing: 2 },
  title: { color: C.text, fontFamily: F.serif, fontSize: 40, lineHeight: 46, letterSpacing: -1, marginTop: 10 },
  body: { color: C.dim, fontFamily: F.body, fontSize: 16, lineHeight: 24, marginTop: 12 },
  phoneWrap: { alignItems: 'center' },
  phone: { width: 210, height: 330, borderRadius: 36, backgroundColor: '#050506', padding: 9, borderWidth: 1, borderColor: '#2E2B26' },
  lens: { position: 'absolute', top: 16, alignSelf: 'center', width: 10, height: 10, borderRadius: 5, backgroundColor: '#22242A', zIndex: 3, borderWidth: 2, borderColor: '#0B0B0C' },
  screen: { flex: 1, borderRadius: 28, overflow: 'hidden' },
  window: { height: 150, marginTop: 28, paddingHorizontal: 16, overflow: 'hidden' },
  line: { color: '#BFB6A6', fontFamily: F.semi, fontSize: 16, lineHeight: 22 },
  fadeTop: { position: 'absolute', left: 0, right: 0, top: 0, height: 34 },
  fadeBottom: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 50 },
  readLine: { position: 'absolute', left: 4, top: 48, width: 0, height: 0, borderTopWidth: 5, borderBottomWidth: 5, borderLeftWidth: 7, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: C.glint },
  face: { position: 'absolute', bottom: 0, alignSelf: 'center', alignItems: 'center' },
  head: { width: 62, height: 70, borderRadius: 32, backgroundColor: '#3A3128' },
  shoulders: { width: 150, height: 60, borderTopLeftRadius: 70, borderTopRightRadius: 70, backgroundColor: '#2C251E', marginTop: 6 },
  recDot: { position: 'absolute', bottom: 16, alignSelf: 'center', width: 34, height: 34, borderRadius: 17, backgroundColor: C.rec, borderWidth: 4, borderColor: '#F5F0E8' },
  speedPill: { position: 'absolute', bottom: 16, alignSelf: 'center', backgroundColor: C.glint, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 5 },
  speedText: { color: C.ink, fontFamily: F.semi, fontSize: 12 },
  markPos: { position: 'absolute', bottom: 18, alignSelf: 'center' },
});
