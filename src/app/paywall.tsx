import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Close, Mark } from '../components/icons';
import { PrimaryButton, tap } from '../components/ui';
import { LEGAL } from '../lib/legal';
import { Plan, usePro } from '../lib/pro';
import { C, F } from '../lib/theme';

const PERKS = [
  ['The full 30-day program', 'A two-minute read each day, written for women, with one small thing to try.'],
  ['Your patterns, explained', 'See your hardest day, how your mood shifts, and every note in one place.'],
  ['Alcohol-free drinks to love', 'Grown-up recipes that keep the ritual and lose the hangover.'],
  ['Everything stays private', 'No account, no feed, no one watching. Just you and your progress.'],
];

const HEADLINES: Record<string, string> = {
  onboarding: 'Your plan is ready. Let’s make it stick.',
  lesson: 'Keep going with the full 30-day program.',
  insights: 'See what’s really driving your drinking.',
  recipes: 'Keep the ritual. Lose the hangover.',
  banner: 'Feel more like you, one evening at a time.',
};

export default function Paywall() {
  const insets = useSafeAreaInsets();
  const { from = 'banner' } = useLocalSearchParams<{ from?: string }>();
  const { plans, purchase, restore, isPro, testMode } = usePro();
  const [sel, setSel] = useState<Plan['id']>('annual');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isPro) router.back();
  }, [isPro]);

  const plan = plans.find(p => p.id === sel) ?? plans[0];
  const cta = plan?.trial ? `Start my ${plan.trial.replace(' free', '')} free` : 'Continue';
  const sub = plan?.trial ? `then ${plan.price}, cancel any time` : `${plan?.price}, cancel any time`;

  const buy = async () => {
    if (!plan) return;
    setBusy(true);
    await purchase(plan);
    setBusy(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <LinearGradient colors={[C.sunSoft, C.bg]} style={[StyleSheet.absoluteFill, { height: 380 }]} />
      <View style={[st.close, { top: insets.top + 8 }]}>
        <Pressable accessibilityLabel="Close" hitSlop={14} onPress={() => (tap(), router.back())} style={st.closeBtn}>
          <Close size={13} color={C.dim} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 46, paddingHorizontal: 24, paddingBottom: 30 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Mark size={28} />
          <Text style={st.brand}>Sundew Plus</Text>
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

        <View style={{ marginTop: 28, gap: 12 }}>
          {plans.map(p => {
            const on = p.id === sel;
            return (
              <Pressable
                key={p.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => (tap(), setSel(p.id))}
                style={[st.plan, on && st.planOn]}
              >
                <View style={[st.radio, on && st.radioOn]}>{on ? <View style={st.radioDot} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Text style={st.planTitle}>{p.title}</Text>
                  <Text style={st.planPrice}>{p.price}</Text>
                </View>
                {p.perMonth ? <Text style={st.perMonth}>{p.perMonth}</Text> : null}
                {p.id === 'annual' ? (
                  <View style={st.save}>
                    <Text style={st.saveText}>{p.trial ? p.trial.toUpperCase() : 'BEST VALUE'}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
        <Text style={st.free}>The daily check-in, craving help and support lines stay free for everyone.</Text>
      </ScrollView>
      <View style={[st.footer, { paddingBottom: insets.bottom + 10 }]}>
        <PrimaryButton label={cta} sub={sub} onPress={buy} loading={busy} />
        {testMode ? <Text style={st.test}>Test build: this unlocks Plus on this phone without paying.</Text> : null}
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
  closeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(91,58,104,0.08)', alignItems: 'center', justifyContent: 'center' },
  brand: { color: C.plum, fontFamily: F.semi, fontSize: 15, letterSpacing: 0.4 },
  h1: { color: C.text, fontFamily: F.serif, fontSize: 32, lineHeight: 38, letterSpacing: -0.6, marginTop: 14 },
  perk: { flexDirection: 'row', gap: 14 },
  tick: { width: 26, height: 26, borderRadius: 13, backgroundColor: C.dewSoft, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  tickMark: { width: 11, height: 6, borderLeftWidth: 2.2, borderBottomWidth: 2.2, borderColor: C.dew, transform: [{ rotate: '-45deg' }, { translateY: -1 }] },
  perkTitle: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  perkBody: { color: C.dim, fontFamily: F.body, fontSize: 14, lineHeight: 20, marginTop: 2 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line },
  planOn: { borderColor: C.plum, backgroundColor: '#F6EFF8' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.faint, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: C.plum },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.plum },
  planTitle: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  planPrice: { color: C.dim, fontFamily: F.body, fontSize: 13, marginTop: 2 },
  perMonth: { color: C.dim, fontFamily: F.medium, fontSize: 12 },
  save: { position: 'absolute', right: 14, top: -10, backgroundColor: C.sun, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  saveText: { color: C.text, fontFamily: F.semi, fontSize: 10, letterSpacing: 0.8 },
  free: { color: C.dim, fontFamily: F.body, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 16 },
  footer: { paddingHorizontal: 20, paddingTop: 10, backgroundColor: C.bg },
  test: { color: C.dew, fontFamily: F.medium, fontSize: 12, textAlign: 'center', marginTop: 8 },
  links: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 10 },
  link: { color: C.dim, fontFamily: F.medium, fontSize: 13 },
  sep: { color: C.faint },
  fine: { color: C.faint, fontFamily: F.body, fontSize: 10.5, lineHeight: 15, textAlign: 'center', marginTop: 8 },
});
