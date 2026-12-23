import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Figure } from '../components/Figure';
import { Icon } from '../components/icons';
import { Button, tap } from '../components/ui';
import { LEGAL } from '../lib/legal';
import { Plan, usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const PERKS = [
  ['All 28 days of your plan', 'Built around your goal, your time and your body.'],
  ['Any length, any focus', 'Five to twenty minutes of core, glutes, posture or stretch.'],
  ['Wall Pilates sessions', 'Use any wall at home for support and a deeper burn.'],
  ['Gentle swaps', 'Moves that go easy on knees, lower back and wrists.'],
];

const HEADLINES: Record<string, string> = {
  onboarding: 'Your plan is ready. Keep it going.',
  plan: 'Unlock the rest of your 28 days.',
  done: 'Keep your plan going.',
  custom: 'Build any session you like.',
  session: 'This one is part of Matlet Pro.',
};

export default function Paywall() {
  const insets = useSafeAreaInsets();
  const { from = 'plan' } = useLocalSearchParams<{ from?: string }>();
  const { plans, purchase, restore, isPro, testMode } = usePro();
  const { state } = useStore();
  const [sel, setSel] = useState<Plan['id']>('annual');
  const [busy, setBusy] = useState(false);
  const closeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(closeIn, { toValue: 1, duration: 400, delay: from === 'onboarding' ? 1500 : 250, useNativeDriver: true }).start();
  }, [closeIn, from]);

  // Close only after a purchase or restore made on this screen. Someone who already
  // has Pro can still open and see the plans (after the questions, or from You).
  const acted = useRef(false);
  useEffect(() => {
    if (isPro && acted.current) router.back();
  }, [isPro]);

  const plan = plans.find(p => p.id === sel) ?? plans[0];
  const cta = plan?.trial ? `Start my ${plan.trial.replace(' free', '')} free` : 'Continue';
  const sub = plan?.trial ? `Then ${plan.price}. Cancel any time.` : `${plan?.price}. Cancel any time.`;

  const buy = async () => {
    if (!plan) return;
    acted.current = true;
    setBusy(true);
    const ok = await purchase(plan);
    setBusy(false);
    if (ok) router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Animated.View style={[st.close, { top: insets.top + 8, opacity: closeIn }]}>
        <Pressable accessibilityLabel="Close" hitSlop={14} onPress={() => { tap(); router.back(); }} style={st.closeBtn}>
          <Icon.close size={16} color={C.dim} />
        </Pressable>
      </Animated.View>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 22, paddingBottom: 24 }}>
        <View style={st.fig}>
          <Figure move="side_leg_lift" size={280} playing period={3} />
        </View>
        <Text style={st.brand}>Matlet Pro</Text>
        <Text style={st.h1}>{HEADLINES[from] ?? HEADLINES.plan}</Text>
        <Text style={st.lead}>{state.profile.minutes} minutes a day, on your own floor.</Text>
        <View style={{ marginTop: 18, gap: 14 }}>
          {PERKS.map(([t, d]) => (
            <View key={t} style={st.perk}>
              <View style={st.tick}>
                <Icon.check size={14} color={C.clay} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={st.perkTitle}>{t}</Text>
                <Text style={st.perkBody}>{d}</Text>
              </View>
            </View>
          ))}
        </View>
        <View style={{ marginTop: 24, gap: 12 }}>
          {plans.map(p => {
            const on = p.id === sel;
            return (
              <Pressable key={p.id} onPress={() => { tap(); setSel(p.id); }} style={[st.plan, on && st.planOn]}>
                <View style={[st.radio, on && st.radioOn]}>{on ? <View style={st.radioDot} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Text style={st.planTitle}>{p.title}</Text>
                  <Text style={st.planPrice}>{p.price}</Text>
                </View>
                {p.perWeek ? <Text style={st.perWeek}>{p.perWeek}</Text> : null}
                {p.id === 'annual' ? (
                  <View style={st.badge}>
                    <Text style={st.badgeText}>{p.trial ? p.trial.toUpperCase() : 'BEST VALUE'}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[st.footer, { paddingBottom: insets.bottom + 10 }]}>
        <Button title={cta} onPress={buy} loading={busy} />
        <Text style={st.sub}>{sub}</Text>
        {testMode ? <Text style={st.test}>Test build: this unlocks Pro on this phone without paying.</Text> : null}
        <View style={st.links}>
          <Pressable onPress={() => { acted.current = true; restore(); }} hitSlop={8}><Text style={st.link}>Restore</Text></Pressable>
          <Text style={st.sep}>·</Text>
          <Pressable onPress={() => WebBrowser.openBrowserAsync(LEGAL.terms)} hitSlop={8}><Text style={st.link}>Terms</Text></Pressable>
          <Text style={st.sep}>·</Text>
          <Pressable onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} hitSlop={8}><Text style={st.link}>Privacy</Text></Pressable>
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
  closeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  fig: { backgroundColor: C.claySoft, borderRadius: 28, height: 170, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  brand: { fontFamily: F.semi, fontSize: 13, letterSpacing: 1.4, color: C.clay, textTransform: 'uppercase', marginTop: 20 },
  h1: { fontFamily: F.serif, fontSize: 30, lineHeight: 36, color: C.text, marginTop: 6 },
  lead: { fontFamily: F.body, fontSize: 15.5, color: C.dim, marginTop: 6 },
  perk: { flexDirection: 'row', gap: 12 },
  tick: { width: 26, height: 26, borderRadius: 13, backgroundColor: C.claySoft, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  perkTitle: { fontFamily: F.semi, fontSize: 16, color: C.text },
  perkBody: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.dim, marginTop: 2 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 20, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.line },
  planOn: { borderColor: C.clay, backgroundColor: '#FFF8F4' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.faint, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: C.clay },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.clay },
  planTitle: { fontFamily: F.semi, fontSize: 16, color: C.text },
  planPrice: { fontFamily: F.body, fontSize: 13.5, color: C.dim, marginTop: 2 },
  perWeek: { fontFamily: F.medium, fontSize: 12.5, color: C.dim },
  badge: { position: 'absolute', right: 14, top: -10, backgroundColor: C.clay, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontFamily: F.semi, fontSize: 10, letterSpacing: 0.8, color: C.ink },
  footer: { paddingHorizontal: 22, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, backgroundColor: C.bg },
  sub: { fontFamily: F.body, fontSize: 13, color: C.dim, textAlign: 'center', marginTop: 8 },
  test: { fontFamily: F.medium, fontSize: 12, color: C.clayDeep, textAlign: 'center', marginTop: 6 },
  links: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 10 },
  link: { fontFamily: F.medium, fontSize: 13, color: C.dim },
  sep: { color: C.faint },
  fine: { fontFamily: F.body, fontSize: 11, lineHeight: 15, color: C.faint, textAlign: 'center', marginTop: 8 },
});
