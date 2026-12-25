import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, Close, Map, Paw, People, Shield } from '../components/icons';
import { PrimaryButton, tap } from '../components/ui';
import { LEGAL } from '../lib/legal';
import { Plan, usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

export default function Paywall() {
  const insets = useSafeAreaInsets();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { profile } = useStore();
  const { plans, plansState, reloadPlans, purchase, restore, isPro, testMode } = usePro();
  const [sel, setSel] = useState<Plan['id']>('annual');
  const [busy, setBusy] = useState(false);
  const name = profile?.name ?? 'your puppy';

  useEffect(() => {
    if (isPro && router.canGoBack()) router.back();
  }, [isPro]);

  const close = () => {
    tap();
    if (router.canGoBack()) router.back();
    else router.replace('/main');
  };

  const plan = plans.find(p => p.id === sel) ?? plans[0];
  const cta = plan?.trial ? 'Start free trial' : 'Subscribe';
  const sub = plan ? (plan.trial ? `${plan.trial} free, then ${plan.price}` : plan.price) : undefined;

  useEffect(() => {
    if (plansState === 'error') reloadPlans();
    // Try once more each time the paywall opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const perks: [React.ReactNode, string, string][] = [
    [<Map size={18} color={C.accentDeep} />, 'The full 13-week plan', 'Every week’s steps, from settling in to graduation.'],
    [<Bell size={18} color={C.accentDeep} />, 'Potty reminders', `A nudge when ${name} is due, sized to their age.`],
    [<Shield size={18} color={C.accentDeep} />, 'Vaccine and worming reminders', 'Never miss a dose in the first months.'],
    [<People size={18} color={C.accentDeep} />, 'The whole socialising checklist', '62 people, sounds, places and more, before the window closes.'],
  ];

  const buy = async () => {
    if (!plan) return;
    setBusy(true);
    await purchase(plan);
    setBusy(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Pressable accessibilityLabel="Close" hitSlop={14} onPress={close} style={[st.closeBtn, { top: insets.top + 10 }]}>
        <Close size={14} color={C.dim} />
      </Pressable>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 24, paddingBottom: 24 }}>
        <View style={st.hero}>
          <Paw size={26} color={C.accent} />
        </View>
        <Text style={st.brand}>Wagling Plus</Text>
        <Text style={st.h1}>{from === 'onboarding' ? `Give ${name} the best first 90 days.` : `Everything you need for ${name}’s first 90 days.`}</Text>
        <View style={{ marginTop: 16, gap: 11 }}>
          {perks.map(([icon, t, d]) => (
            <View key={t} style={st.perk}>
              <View style={st.perkIcon}>{icon}</View>
              <View style={{ flex: 1 }}>
                <Text style={st.perkTitle}>{t}</Text>
                <Text style={st.perkBody}>{d}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ marginTop: 22, gap: 12 }}>
          {plansState === 'error' ? <Text style={st.planNote}>{`The ${Platform.OS === 'ios' ? 'App Store' : 'store'} could not be reached. These are US prices; yours may differ. Check your connection and try again.`}</Text> : null}
          {plansState === 'loading' ? <ActivityIndicator color={C.accent} style={{ paddingVertical: 60 }} /> : plans.map(p => {
            const on = p.id === sel;
            return (
              <Pressable key={p.id} onPress={() => (tap(), setSel(p.id))} style={[st.plan, on && st.planOn]}>
                <View style={[st.radio, on && st.radioOn]}>{on ? <View style={st.radioDot} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Text style={st.planTitle}>{p.title}</Text>
                  <Text style={st.planPrice}>{p.price}</Text>
                </View>
                {p.perWeek ? <Text style={st.perWeek}>{p.perWeek}</Text> : null}
                {p.trial ? (
                  <View style={st.save}>
                    <Text style={st.saveText}>{`${p.trial} free`.toUpperCase()}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[st.footer, { paddingBottom: insets.bottom + 10 }]}>
        {plansState === 'ready' && plan ? (
          <PrimaryButton label={cta} sub={sub} onPress={buy} loading={busy} />
        ) : (
          <PrimaryButton label="Try again" onPress={reloadPlans} loading={plansState === 'loading'} />
        )}
        {testMode ? <Text style={st.test}>Test build: this unlocks Plus on this phone without paying.</Text> : null}
        <View style={st.links}>
          <Pressable onPress={() => restore()} hitSlop={8}>
            <Text style={st.link}>Restore purchases</Text>
          </Pressable>
          <Text style={st.sep}>·</Text>
          <Pressable onPress={() => WebBrowser.openBrowserAsync(LEGAL.terms)} hitSlop={8}>
            <Text style={st.link}>Terms of Use</Text>
          </Pressable>
          <Text style={st.sep}>·</Text>
          <Pressable onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} hitSlop={8}>
            <Text style={st.link}>Privacy Policy</Text>
          </Pressable>
        </View>
        <Text style={st.fine}>
          {Platform.OS === 'ios'
            ? 'Payment is charged to your Apple ID when you confirm, or when a free trial ends. The subscription renews automatically unless you cancel at least 24 hours before the end of the period. Manage or cancel in your App Store account settings.'
            : 'The subscription renews automatically until you cancel it in Google Play subscriptions.'}
        </Text>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  closeBtn: { position: 'absolute', right: 18, zIndex: 5, width: 34, height: 34, borderRadius: 17, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  hero: { width: 48, height: 48, borderRadius: 16, backgroundColor: C.accentSoft, alignItems: 'center', justifyContent: 'center' },
  brand: { color: C.accentDeep, fontFamily: F.semi, fontSize: 14, letterSpacing: 0.4, marginTop: 12 },
  h1: { color: C.text, fontFamily: F.serif, fontSize: 28, lineHeight: 33, marginTop: 4 },
  perk: { flexDirection: 'row', gap: 14 },
  perkIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: C.accentSoft, alignItems: 'center', justifyContent: 'center' },
  perkTitle: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  perkBody: { color: C.dim, fontFamily: F.body, fontSize: 14, lineHeight: 20, marginTop: 1 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 11, borderRadius: 18, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line },
  planOn: { borderColor: C.accent, backgroundColor: '#FFF8F3' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.faint, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: C.accent },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.accent },
  planTitle: { color: C.dim, fontFamily: F.medium, fontSize: 14 },
  planPrice: { color: C.text, fontFamily: F.semi, fontSize: 17, marginTop: 1 },
  planNote: { color: C.dim, fontFamily: F.body, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  perWeek: { color: C.dim, fontFamily: F.medium, fontSize: 12 },
  save: { position: 'absolute', right: 14, top: -10, backgroundColor: C.moss, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  saveText: { color: C.onAccent, fontFamily: F.semi, fontSize: 10, letterSpacing: 0.8 },
  footer: { paddingHorizontal: 20, paddingTop: 10, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: C.line },
  test: { color: C.accentDeep, fontFamily: F.medium, fontSize: 12, textAlign: 'center', marginTop: 8 },
  links: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 10 },
  link: { color: C.dim, fontFamily: F.medium, fontSize: 13 },
  sep: { color: C.faint },
  fine: { color: C.dim, fontFamily: F.body, fontSize: 10.5, lineHeight: 15, textAlign: 'center', marginTop: 8 },
});
