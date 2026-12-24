import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DesignPicker } from '@/components/design-picker';
import { Btn, tap } from '@/components/ui';
import { notify } from '@/lib/confirm';
import { DESIGNS, designOf } from '@/lib/designs';
import { TEST_PURCHASES, usePro, type Plan } from '@/lib/pro';
import { sampleBusiness, sampleDoc } from '@/lib/sample';
import { useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';
import type { TemplateId } from '@/lib/types';

// Terms: Apple's standard licence. Privacy: Quillbill's own page.
const TERMS = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
const PRIVACY = 'https://quillbill-invoice.netlify.app/';
const PRO_DESIGNS = DESIGNS.filter((d) => d.pro);

export default function Paywall() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { from, design, doc: docId } = useLocalSearchParams<{ from?: string; design?: string; doc?: string }>();
  const { docs, business } = useStore();
  const { isPro, plans, buy, restore, state, reload } = usePro();
  const [sel, setSel] = useState<Plan['id']>('yearly');
  const [busy, setBusy] = useState(false);
  const asked = designOf((design ?? 'headline') as TemplateId);
  const [look, setLook] = useState<TemplateId>(asked.pro ? asked.id : 'headline');

  // Their own invoice sells the designs better than any sample.
  const mine = docs.find((d) => d.id === docId) ?? docs.find((d) => d.kind === 'invoice');
  const doc = mine ?? sampleDoc();
  const order = [...PRO_DESIGNS].sort((a, b) => Number(b.id === asked.id) - Number(a.id === asked.id)); // the one they tapped comes first
  const biz = mine && business ? business : sampleBusiness;
  const plan = plans.find((p) => p.id === sel) ?? plans[0];
  const close = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  const onBuy = async () => {
    if (!plan || busy) return;
    setBusy(true);
    const r = await buy(plan);
    setBusy(false);
    if (r === 'done') close();
    else if (r === 'unavailable') notify('Plans are not available', 'The App Store did not answer. Please try again later.');
    else if (r === 'error') notify('The purchase did not finish', 'If it was approved, tap Restore purchase. Otherwise try again.');
  };

  const onRestore = async () => {
    if (busy) return;
    setBusy(true);
    const ok = await restore();
    setBusy(false);
    notify(ok ? 'Pro is back on' : 'No purchase found', ok ? 'All designs are unlocked.' : 'There is no active Quillbill Pro plan on this App Store account.');
    if (ok) close();
  };

  const title = from === 'remind' ? 'Remind late clients in two taps' : mine ? 'Your invoice, five new looks' : 'Five new looks for invoices';

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={[st.stage, { paddingTop: insets.top + 14 }]}>
          <View style={st.stageTop}>
            <Text style={st.brand}>Quillbill Pro</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={14} onPress={close} style={st.close}>
              <Text style={st.closeText}>✕</Text>
            </Pressable>
          </View>
          <DesignPicker dark doc={doc} business={biz} value={look} onPick={setLook} isPro designs={order} size={148} crop={height < 740 ? 92 : 176} style={{ alignSelf: 'stretch', flexGrow: 0 }} />
        </View>
        <View style={{ paddingHorizontal: 20 }}>
          <Text style={st.title}>{title}</Text>
          <Text style={st.line}>All five designs, in any of your colors</Text>
          <Text style={st.line}>Payment reminders written for you</Text>
          <Text style={st.line}>No “Made with Quillbill” on your PDFs</Text>

          {isPro ? <Text style={[st.free, { color: C.mintDeep }]}>You already have Pro. Everything here is unlocked.</Text> : null}
          {!isPro && state === 'loading' ? <ActivityIndicator color={C.ink} style={{ marginVertical: 34 }} /> : null}
          {!isPro && state === 'failed' ? (
            <View style={st.failed}>
              <Text style={st.failedText}>The App Store did not send the plans. Check your connection and try again.</Text>
              <Btn small kind="line" label="Try again" onPress={reload} />
            </View>
          ) : null}
          {!isPro && state === 'ready' ? (
            <View accessibilityRole="radiogroup" style={st.plans}>
              {plans.map((p, i) => {
                const on = p.id === plan?.id;
                return (
                  <Pressable
                    key={p.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={`${p.title}, ${p.price} ${p.per}${p.trialDays ? `, ${p.trialDays} days free first` : ''}`}
                    onPress={() => {
                      tap();
                      setSel(p.id);
                    }}
                    style={[st.plan, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }, on && { backgroundColor: C.mintSoft }]}>
                    <View style={[st.radio, on && { borderColor: C.mintDeep }]}>{on ? <View style={st.radioDot} /> : null}</View>
                    <View style={{ flex: 1 }}>
                      <Text style={st.planTitle}>{p.title}</Text>
                      <Text style={st.planNote}>{p.trialDays ? `${p.trialDays} days free first` : p.note}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={st.planPrice}>
                        {p.price}
                        <Text style={st.planPer}> {p.per}</Text>
                      </Text>
                      {p.trialDays ? <Text style={st.planNote}>{p.note}</Text> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
          <Text style={st.free}>Without Pro you can still make and send as many invoices and estimates as you like, in the Clean design.</Text>
          <View style={st.links}>
            <Pressable accessibilityRole="link" hitSlop={10} onPress={() => Linking.openURL(TERMS)}>
              <Text style={st.link}>Terms</Text>
            </Pressable>
            <Pressable accessibilityRole="link" hitSlop={10} onPress={() => Linking.openURL(PRIVACY)}>
              <Text style={st.link}>Privacy</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
      <View style={[st.bottom, { paddingBottom: insets.bottom + 6 }]}>
        {!isPro && plan ? (
          <>
            <Btn label={busy ? 'One moment…' : plan.trialDays ? `Try ${plan.trialDays} days free` : `Get Pro for ${plan.price} ${plan.per}`} onPress={onBuy} disabled={busy} />
            <Text style={st.small}>
              {plan.trialDays
                ? `Free for ${plan.trialDays} days, then ${plan.price} ${plan.per}. Renews until you cancel. Cancel at least a day before the trial ends and you pay nothing.`
                : `${plan.price} ${plan.per}. Renews until you cancel in your App Store settings.`}
            </Text>
            {TEST_PURCHASES ? <Text style={st.test}>Test build. Sample prices, nothing is charged.</Text> : null}
          </>
        ) : null}
        <View style={st.exits}>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={onRestore} style={st.exit}>
            <Text style={st.exitText}>Restore purchase</Text>
          </Pressable>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={close} style={st.exit}>
            <Text style={st.exitText}>{isPro ? 'Done' : 'Stay on free'}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  stage: { backgroundColor: C.night, paddingBottom: 14 },
  stageTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 12 },
  brand: { fontFamily: F.displayHeavy, fontSize: 21, color: '#fff', letterSpacing: -0.4 },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.nightLine, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 16, color: '#fff' },
  title: { fontFamily: F.displayHeavy, fontSize: 26, lineHeight: 31, color: C.ink, letterSpacing: -0.8, marginTop: 16, marginBottom: 6 },
  line: { fontFamily: F.sansMed, fontSize: 16, lineHeight: 24, color: C.ink2 },
  plans: { backgroundColor: C.card, borderWidth: 1.5, borderColor: C.line, borderRadius: 14, overflow: 'hidden', marginTop: 14 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.ink3, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: C.mintDeep },
  planTitle: { fontFamily: F.sansBold, fontSize: 17, color: C.ink },
  planNote: { fontFamily: F.sans, fontSize: 13, color: C.ink2, marginTop: 1 },
  planPrice: { fontFamily: F.display, fontSize: 21, color: C.ink, letterSpacing: -0.4 },
  planPer: { fontFamily: F.sans, fontSize: 14, color: C.ink2, letterSpacing: 0 },
  failed: { marginTop: 16, gap: 12, alignItems: 'flex-start' },
  failedText: { fontFamily: F.sans, fontSize: 15, lineHeight: 21, color: C.ink2 },
  free: { fontFamily: F.sans, fontSize: 14, lineHeight: 20, color: C.ink2, marginTop: 14 },
  links: { flexDirection: 'row', gap: 24, marginTop: 12 },
  link: { fontFamily: F.sansMed, fontSize: 14, color: C.ink2, textDecorationLine: 'underline' },
  bottom: { paddingHorizontal: 20, paddingTop: 12, backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.line },
  small: { fontFamily: F.sans, fontSize: 13, lineHeight: 18, color: C.ink2, textAlign: 'center', marginTop: 8 },
  test: { fontFamily: F.sansMed, fontSize: 13, color: C.amber, textAlign: 'center', marginTop: 4 },
  exits: { flexDirection: 'row', justifyContent: 'space-between' },
  exit: { minHeight: 44, justifyContent: 'center' },
  exitText: { fontFamily: F.sansBold, fontSize: 15, color: C.ink },
});
