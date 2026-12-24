import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dew, Drop } from '../components/Dew';
import { Close } from '../components/icons';
import { Sky } from '../components/Sky';
import { GhostButton, PrimaryButton, SecondaryButton, tap } from '../components/ui';
import { LEGAL } from '../lib/legal';
import { needById } from '../lib/plan';
import { Plan, usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F, shadow, SKIES } from '../lib/theme';

const PERKS: [string, string][] = [
  ['All 30 days of the program', 'Two-minute reads, with one small thing to try.'],
  ['A Sunday letter from Dew', 'Your week in kind words, made from your check-ins.'],
  ['Your patterns', 'Which days feel hardest, and your notes in one place.'],
  ['All 12 alcohol-free drinks', 'Keep the glass, the ice and the ritual.'],
  ['Three more skies', 'Lavender hour, Rose garden and Moonlit, for home and for Dew.'],
];

const HEADLINES: Record<string, string> = {
  lesson: 'Keep reading, a little each day.',
  insights: 'See your weeks more clearly.',
  recipes: 'Something lovely for your glass.',
  letter: 'A kind letter, every Sunday.',
  sky: 'Choose the sky you wake up to.',
  banner: 'A little more care for your evenings.',
};

const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function Paywall() {
  const insets = useSafeAreaInsets();
  const { from = 'banner' } = useLocalSearchParams<{ from?: string }>();
  const { profile } = useStore();
  const { plans, plansStatus, reloadPlans, purchase, restore, isPro, testMode } = usePro();
  const [sel, setSel] = useState<Plan['id']>('annual');
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    if (isPro) leave();
  }, [isPro]);

  const plan = plans.find(p => p.id === sel) ?? plans[0];
  const need = needById(profile.need);
  const headline = from === 'onboarding' ? (need ? `Give your ${need.plan} plan a little more.` : 'Give your plan a little more.') : HEADLINES[from] ?? HEADLINES.banner;
  const trial = plan?.trialDays;
  const trialEnd = new Date();
  trialEnd.setDate(trialEnd.getDate() + (trial ?? 0));

  const buy = async () => {
    if (!plan) return;
    setBusy(true);
    await purchase(plan);
    setBusy(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Sky sky={SKIES[0]} height={330 + insets.top} hills={false} />
      <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={8} onPress={() => (tap(), leave())} style={[st.closeBtn, { top: insets.top + 6 }]}>
        <Close size={14} color={C.text} />
      </Pressable>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 22, paddingBottom: 24 }}>
        <Dew size={92} stage={4} mood="happy" float style={{ alignSelf: 'center' }} />
        <Text style={st.brand}>Sundew Plus</Text>
        <Text accessibilityRole="header" style={st.h1}>
          {headline}
        </Text>

        {plansStatus === 'loading' ? (
          <View style={st.state}>
            <ActivityIndicator color={C.plum} />
            <Text style={st.stateText}>Getting today’s prices from the store</Text>
          </View>
        ) : plansStatus === 'error' || !plan ? (
          <View style={st.state}>
            <Text style={st.stateText}>We couldn’t reach the store, so we can’t show prices yet. Check your connection and try again.</Text>
            <SecondaryButton label="Try again" onPress={reloadPlans} style={{ marginTop: 14, alignSelf: 'stretch' }} />
          </View>
        ) : (
          <View accessibilityRole="radiogroup" style={{ marginTop: 22, gap: 10 }}>
            {plans.map(p => {
              const on = p.id === plan.id;
              return (
                <Pressable
                  key={p.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  onPress={() => (tap(), setSel(p.id))}
                  style={[st.plan, on && st.planOn]}
                >
                  <View style={[st.radio, on && st.radioOn]} />
                  <View style={{ flex: 1 }}>
                    <Text style={st.planTitle}>{p.title}</Text>
                    <Text style={st.planNote}>{p.trialDays ? `First ${p.trialDays} days free` : p.period === 'month' ? 'Pay as you go' : 'One payment a year'}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={st.price}>
                      {p.price}
                      <Text style={st.period}> / {p.period}</Text>
                    </Text>
                    {p.perMonth ? (
                      <Text style={st.planNote}>
                        about {p.perMonth} a month{p.saving ? `, save ${p.saving}%` : ''}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={{ marginTop: 26, gap: 15 }}>
          {PERKS.map(([t, d]) => (
            <View key={t} style={st.perk}>
              <Drop size={17} fill="#7FC7C4" />
              <View style={{ flex: 1 }}>
                <Text style={st.perkTitle}>{t}</Text>
                <Text style={st.perkBody}>{d}</Text>
              </View>
            </View>
          ))}
        </View>

        {trial && plan ? (
          <View style={st.box}>
            <Text style={st.boxTitle}>How the free trial works</Text>
            <Text style={st.boxText}>Today, everything in Plus opens and you pay nothing.</Text>
            <Text style={st.boxText}>
              On {trialEnd.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}, your {plan.period === 'year' ? 'yearly' : 'monthly'} plan starts at {plan.price}. Cancel at least a day before and you won’t be charged.
            </Text>
          </View>
        ) : null}

        <View style={[st.box, { backgroundColor: C.dewSoft }]}>
          <Text style={st.boxTitle}>Always free</Text>
          <Text style={st.boxText}>Daily check-ins, your weekly target, Dew, the calendar, craving help, support lines, the first 3 lessons and 2 drinks.</Text>
        </View>

        <Text style={st.fine}>
          {Platform.OS === 'ios'
            ? 'Payment is charged to your Apple Account. The subscription renews automatically unless you cancel at least 24 hours before the end of the period, in your App Store account settings.'
            : 'The subscription renews automatically until you cancel it in Google Play subscriptions.'}
        </Text>
      </ScrollView>

      <View style={[st.footer, { paddingBottom: insets.bottom + 8 }]}>
        {plan && plansStatus === 'ready' ? (
          <>
            <PrimaryButton label={trial ? `Start my ${trial} free days` : `Get Plus ${plan.title.toLowerCase()}`} onPress={buy} loading={busy} disabled={restoring} />
            <Text style={st.terms}>{trial ? `Free for ${trial} days, then ${plan.price} a ${plan.period}. Cancel any time.` : `${plan.price} a ${plan.period}. Cancel any time.`}</Text>
          </>
        ) : null}
        {testMode ? <Text style={st.test}>Test build: sample prices. This unlocks Plus without paying.</Text> : null}
        <GhostButton label="Stay with free Sundew" onPress={leave} textStyle={{ color: C.plum, fontSize: 15 }} style={{ paddingVertical: 8 }} />
        <View style={st.links}>
          <Link
            label={restoring ? 'Restoring' : 'Restore purchases'}
            onPress={async () => {
              if (restoring) return;
              setRestoring(true);
              await restore();
              setRestoring(false);
            }}
          />
          <Link label="Terms" onPress={() => WebBrowser.openBrowserAsync(LEGAL.terms)} />
          <Link label="Privacy" onPress={() => WebBrowser.openBrowserAsync(LEGAL.privacy)} />
        </View>
      </View>
    </View>
  );
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={10}>
      <Text style={st.link}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  closeBtn: { position: 'absolute', right: 16, zIndex: 5, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' },
  brand: { color: C.plum, fontFamily: F.semi, fontSize: 15, textAlign: 'center', marginTop: 8 },
  h1: { color: C.text, fontFamily: F.serif, fontSize: 31, lineHeight: 38, textAlign: 'center', marginTop: 4, paddingHorizontal: 6 },
  state: { marginTop: 22, backgroundColor: C.surface, borderRadius: 24, padding: 22, alignItems: 'center', ...shadow },
  stateText: { color: C.dim, fontFamily: F.body, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 15, borderRadius: 24, backgroundColor: C.surface, borderWidth: 2, borderColor: C.line },
  planOn: { borderColor: C.plum, backgroundColor: C.lilacSoft },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.faint },
  radioOn: { borderColor: C.plum, borderWidth: 7 },
  planTitle: { color: C.text, fontFamily: F.semi, fontSize: 17 },
  planNote: { color: C.dim, fontFamily: F.body, fontSize: 13, marginTop: 2 },
  price: { color: C.text, fontFamily: F.semi, fontSize: 20 },
  period: { color: C.dim, fontFamily: F.medium, fontSize: 14 },
  perk: { flexDirection: 'row', gap: 13 },
  perkTitle: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  perkBody: { color: C.dim, fontFamily: F.body, fontSize: 14.5, lineHeight: 20, marginTop: 1 },
  box: { marginTop: 22, backgroundColor: C.sunSoft, borderRadius: 24, padding: 18 },
  boxTitle: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  boxText: { color: C.text, fontFamily: F.body, fontSize: 14.5, lineHeight: 21, marginTop: 5 },
  footer: { paddingHorizontal: 22, paddingTop: 12, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: C.line },
  terms: { color: C.text, fontFamily: F.medium, fontSize: 13.5, textAlign: 'center', marginTop: 8 },
  test: { color: C.dew, fontFamily: F.medium, fontSize: 12, textAlign: 'center', marginTop: 4 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 22, paddingVertical: 4 },
  link: { color: C.dim, fontFamily: F.medium, fontSize: 13, textDecorationLine: 'underline' },
  fine: { color: C.faint, fontFamily: F.body, fontSize: 12, lineHeight: 17, textAlign: 'center', marginTop: 18 },
});
