import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Slip } from '@/components/slip';
import { Btn, tap } from '@/components/ui';
import { notify } from '@/lib/confirm';
import { TEST_PURCHASES, usePro, type Plan } from '@/lib/pro';
import { C, F } from '@/lib/theme';

const PERKS = [
  'Send unlimited invoices and estimates as PDF',
  'Your logo, colours and all 3 designs',
  'Print and share from any app',
  'Track who has paid and what is overdue',
];

// Terms: Apple's standard licence. Privacy: Quillbill's own page.
const TERMS = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
const PRIVACY = 'https://quillbill-invoice.netlify.app/';

export default function Paywall() {
  const insets = useSafeAreaInsets();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { plans, buy, restore, live } = usePro();
  const [sel, setSel] = useState<Plan['id']>('yearly');
  const [busy, setBusy] = useState(false);
  const plan = plans.find((p) => p.id === sel) ?? plans[0];

  const headline = from === 'send' ? 'Your invoice is ready to send' : 'Get paid faster with Pro';

  const onBuy = async () => {
    if (!plan) return;
    setBusy(true);
    const r = await buy(plan);
    setBusy(false);
    if (r === 'done') router.back();
    else if (r === 'unavailable') notify('Not available yet', 'Purchases are not set up in this test build.');
    else if (r === 'error') notify('Purchase did not go through', 'You have not been charged. Please try again.');
  };

  const cta = plan?.trialDays ? `Start ${plan.trialDays}-day free trial` : 'Continue';
  const small = plan?.trialDays
    ? `${plan.trialDays} days free, then ${plan.price}${plan.per}. Cancel anytime before the trial ends and you won't be charged.`
    : `${plan?.price}${plan?.per}, renews automatically. Cancel anytime.`;

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingTop: insets.top + 14, paddingBottom: insets.bottom + 24 }}>
        <Pressable hitSlop={14} onPress={() => router.back()} style={st.close}>
          <Text style={st.closeText}>✕</Text>
        </Pressable>
        <View style={{ height: 210, justifyContent: 'center' }}>
          <Slip />
        </View>
        <Text style={st.title}>{headline}</Text>
        <Text style={st.sub}>Quillbill Pro sends it as a clean PDF your client can pay from today.</Text>
        <View style={{ marginTop: 18, gap: 10 }}>
          {PERKS.map((p) => (
            <View key={p} style={st.perk}>
              <Text style={st.tick}>✓</Text>
              <Text style={st.perkText}>{p}</Text>
            </View>
          ))}
        </View>
        <View style={{ marginTop: 22, gap: 10 }}>
          {plans.map((p) => {
            const on = p.id === sel;
            return (
              <Pressable
                key={p.id}
                onPress={() => {
                  tap();
                  setSel(p.id);
                }}
                style={[st.plan, on && st.planOn]}>
                <View style={[st.radio, on && st.radioOn]}>{on ? <View style={st.radioDot} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Text style={st.planTitle}>
                    {p.title}
                    {p.trialDays ? <Text style={st.trial}>  {p.trialDays} days free</Text> : null}
                  </Text>
                  <Text style={st.planNote}>{p.note}</Text>
                </View>
                <Text style={st.planPrice}>
                  {p.price}
                  <Text style={st.planPer}> {p.per}</Text>
                </Text>
                {p.id === 'yearly' ? (
                  <View style={st.badge}>
                    <Text style={st.badgeText}>BEST VALUE</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
        <Btn label={busy ? 'One moment…' : cta} kind="stamp" onPress={onBuy} disabled={busy} style={{ marginTop: 18 }} />
        <Text style={st.small}>{small}</Text>
        {!live ? <Text style={st.test}>{TEST_PURCHASES ? 'Test build: prices are samples and nothing is charged.' : 'Test build: purchases are not set up yet.'}</Text> : null}
        <View style={st.links}>
          <Pressable
            onPress={async () => {
              const ok = await restore();
              notify(ok ? 'Pro restored' : 'Nothing to restore', ok ? 'Welcome back.' : 'We could not find a Pro subscription for this account.');
              if (ok) router.back();
            }}>
            <Text style={st.link}>Restore</Text>
          </Pressable>
          <Pressable onPress={() => Linking.openURL(TERMS)}>
            <Text style={st.link}>Terms</Text>
          </Pressable>
          {PRIVACY ? (
            <Pressable onPress={() => Linking.openURL(PRIVACY)}>
              <Text style={st.link}>Privacy</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  close: { alignSelf: 'flex-end', width: 34, height: 34, borderRadius: 17, backgroundColor: '#E9E2D6', alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 15, color: C.ink2 },
  title: { fontFamily: F.serif, fontSize: 30, lineHeight: 34, color: C.ink, letterSpacing: -0.6, textAlign: 'center' },
  sub: { fontFamily: F.sans, fontSize: 15, color: C.ink2, textAlign: 'center', marginTop: 8 },
  perk: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  tick: { fontFamily: F.sansBold, fontSize: 15, color: C.ledger, width: 18 },
  perkText: { fontFamily: F.sansMed, fontSize: 15, color: C.ink, flex: 1 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.line, borderRadius: 16, padding: 14 },
  planOn: { borderColor: C.ink, borderWidth: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: C.ink },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.ink },
  planTitle: { fontFamily: F.sansBold, fontSize: 16, color: C.ink },
  trial: { fontFamily: F.sansBold, fontSize: 13, color: C.ledger },
  planNote: { fontFamily: F.sans, fontSize: 13, color: C.ink3, marginTop: 2 },
  planPrice: { fontFamily: F.serif, fontSize: 18, color: C.ink },
  planPer: { fontFamily: F.sans, fontSize: 12, color: C.ink3 },
  badge: { position: 'absolute', top: -9, right: 14, backgroundColor: C.stamp, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  badgeText: { fontFamily: F.sansBold, fontSize: 10, color: '#fff', letterSpacing: 0.8 },
  small: { fontFamily: F.sans, fontSize: 12, lineHeight: 17, color: C.ink3, textAlign: 'center', marginTop: 10 },
  test: { fontFamily: F.sansMed, fontSize: 12, color: C.amber, textAlign: 'center', marginTop: 8 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 22, marginTop: 14 },
  link: { fontFamily: F.sansMed, fontSize: 13, color: C.ink2, textDecorationLine: 'underline' },
});
