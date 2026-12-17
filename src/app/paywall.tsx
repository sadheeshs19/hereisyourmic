import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Close, Mark } from '../components/icons';
import { PrimaryButton, tap } from '../components/ui';
import { LEGAL } from '../lib/legal';
import { Plan, usePro } from '../lib/pro';
import { C, F } from '../lib/theme';

const PERKS = [
  ['Record while you read', 'Your script sits by the lens as the front camera films you.'],
  ['Unlimited scripts', 'Keep every intro, pitch and talk in one place.'],
  ['No watermark, full quality', 'Save in up to 1080p, ready to post anywhere.'],
  ['Mirror mode', 'Works with a glass prompter rig as well as on its own.'],
];

const HEADLINES: Record<string, string> = {
  record: 'Record your take with the words by the lens.',
  limit: 'You have used your 3 free scripts.',
  onboarding: 'Talk to the camera like you know it by heart.',
  banner: 'Talk to the camera like you know it by heart.',
};

export default function Paywall() {
  const insets = useSafeAreaInsets();
  const { from = 'banner' } = useLocalSearchParams<{ from?: string }>();
  const { plans, purchase, restore, isPro, testMode } = usePro();
  const [sel, setSel] = useState<Plan['id']>('annual');
  const [busy, setBusy] = useState(false);
  const closeIn = useRef(new Animated.Value(0)).current;

  // The close button fades in after a moment, as on most paid apps.
  useEffect(() => {
    Animated.timing(closeIn, { toValue: 1, duration: 400, delay: from === 'onboarding' ? 1800 : 300, useNativeDriver: true }).start();
  }, [closeIn, from]);

  useEffect(() => {
    if (isPro) router.back();
  }, [isPro]);

  const plan = plans.find(p => p.id === sel) ?? plans[0];
  const cta = plan?.trial ? `Start ${plan.trial.replace(' free', '')} free` : 'Continue';
  const sub = plan?.trial ? `then ${plan.price}, cancel any time` : `${plan?.price}, cancel any time`;

  const buy = async () => {
    if (!plan) return;
    setBusy(true);
    await purchase(plan);
    setBusy(false);
    // Closing happens in the isPro effect above.
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <LinearGradient colors={['#2B1E0C', C.bg]} style={[StyleSheet.absoluteFill, { height: 420 }]} />
      <Animated.View style={[st.close, { top: insets.top + 8, opacity: closeIn }]}>
        <Pressable accessibilityLabel="Close" hitSlop={14} onPress={() => (tap(), router.back())} style={st.closeBtn}>
          <Close size={13} color={C.dim} />
        </Pressable>
      </Animated.View>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 46, paddingHorizontal: 24, paddingBottom: 30 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Mark size={24} />
          <Text style={st.brand}>Glint Pro</Text>
        </View>
        <Text style={st.h1}>{HEADLINES[from] ?? HEADLINES.banner}</Text>
        <View style={{ marginTop: 22, gap: 16 }}>
          {PERKS.map(([t, d]) => (
            <View key={t} style={st.perk}>
              <View style={st.tick}>
                <View style={st.tickMark} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={st.perkTitle}>{t}</Text>
                <Text style={st.perkBody}>{d}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ marginTop: 28, gap: 10 }}>
          {plans.map(p => {
            const on = p.id === sel;
            return (
              <Pressable key={p.id} onPress={() => (tap(), setSel(p.id))} style={[st.plan, on && st.planOn]}>
                <View style={[st.radio, on && st.radioOn]}>{on ? <View style={st.radioDot} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Text style={st.planTitle}>{p.title}</Text>
                  <Text style={st.planPrice}>{p.price}</Text>
                </View>
                {p.perWeek ? <Text style={st.perWeek}>{p.perWeek}</Text> : null}
                {p.id === 'annual' ? (
                  <View style={st.save}>
                    <Text style={st.saveText}>{p.trial ? p.trial.toUpperCase() : 'BEST VALUE'}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[st.footer, { paddingBottom: insets.bottom + 10 }]}>
        <PrimaryButton label={cta} sub={sub} onPress={buy} loading={busy} />
        {testMode ? <Text style={st.test}>Test build: this unlocks Pro on this phone without paying.</Text> : null}
        <View style={st.links}>
          <Pressable onPress={() => restore()} hitSlop={8}>
            <Text style={st.link}>Restore</Text>
          </Pressable>
          <Text style={st.sep}>·</Text>
          <Pressable onPress={() => WebBrowser.openBrowserAsync(LEGAL.terms)} hitSlop={8}>
            <Text style={st.link}>Terms</Text>
          </Pressable>
          <Text style={st.sep}>·</Text>
          <Pressable onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} hitSlop={8}>
            <Text style={st.link}>Privacy</Text>
          </Pressable>
        </View>
        <Text style={st.fine}>
          {Platform.OS === 'ios'
            ? 'Payment is charged to your Apple ID. The subscription renews automatically unless you cancel at least 24 hours before the end of the period, in your App Store account settings.'
            : 'The subscription renews automatically until you cancel it in Google Play subscriptions.'}
        </Text>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  close: { position: 'absolute', right: 18, zIndex: 5 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  brand: { color: C.glint, fontFamily: F.semi, fontSize: 15, letterSpacing: 0.4 },
  h1: { color: C.text, fontFamily: F.serif, fontSize: 34, lineHeight: 40, letterSpacing: -0.8, marginTop: 14 },
  perk: { flexDirection: 'row', gap: 14 },
  tick: { width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(255,181,71,0.16)', alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  tickMark: { width: 11, height: 6, borderLeftWidth: 2.2, borderBottomWidth: 2.2, borderColor: C.glint, transform: [{ rotate: '-45deg' }, { translateY: -1 }] },
  perkTitle: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  perkBody: { color: C.dim, fontFamily: F.body, fontSize: 14, lineHeight: 20, marginTop: 2 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line },
  planOn: { borderColor: C.glint, backgroundColor: '#1D1810' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.faint, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: C.glint },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.glint },
  planTitle: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  planPrice: { color: C.dim, fontFamily: F.body, fontSize: 13, marginTop: 2 },
  perWeek: { color: C.dim, fontFamily: F.medium, fontSize: 12 },
  save: { position: 'absolute', right: 14, top: -10, backgroundColor: C.glint, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  saveText: { color: C.ink, fontFamily: F.semi, fontSize: 10, letterSpacing: 0.8 },
  footer: { paddingHorizontal: 20, paddingTop: 10, backgroundColor: C.bg },
  test: { color: C.glint, fontFamily: F.medium, fontSize: 12, textAlign: 'center', marginTop: 8 },
  links: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 10 },
  link: { color: C.dim, fontFamily: F.medium, fontSize: 13 },
  sep: { color: C.faint },
  fine: { color: C.faint, fontFamily: F.body, fontSize: 10.5, lineHeight: 15, textAlign: 'center', marginTop: 8 },
});
