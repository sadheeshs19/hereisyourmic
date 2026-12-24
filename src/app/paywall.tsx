import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Btn, Icon, IconBtn, PadSheet, T, tap, useTheme } from '../components/ui';
import { PRIVACY_URL, TERMS_URL } from '../lib/legal';
import { usePurchases, type Plan } from '../lib/purchases';
import { ROW, THEMES, UI } from '../lib/theme';

const HEAD: Record<string, string> = {
  doodle: 'Draw on the pad', photo: 'Put a photo on the pad', later: 'Leave a note for later', history: 'Every page you ever wrote', games: 'Every game, as often as you like', packs: 'More to ask each other', themes: 'Dress up your pad', lock: 'More for your Lock Screen', pads: 'More than one pad',
};
const PERKS: [string, string][] = [
  ['Doodles and photos', 'Draw or drop in a picture. It shows on the widget too.'],
  ['The full game library', 'All six games, unlimited rounds, and game pieces to match your mood.'],
  ['Four more question packs', 'Far apart, Remember when, Someday, and Very serious matters.'],
  ['Notes for later', 'Write it now. It appears on the day.'],
  ['Every page, every pad', 'All your history, and as many pads as you want.'],
  ['Themes, paper and handwriting', 'Plus two more Lock Screen styles.'],
];
const per = (p: Plan) => (p.id === 'yearly' ? 'per year' : 'per week');

export default function Paywall() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { status, plans, reload, buy, restore, isPremium, preview } = usePurchases();
  const [pick, setPick] = useState<Plan['id']>('yearly');
  const [busy, setBusy] = useState(false);
  const plan = plans.find((p) => p.id === pick) ?? plans[0];
  const close = () => (router.canGoBack() ? router.back() : router.replace('/main'));
  const go = async () => {
    if (!plan || busy) return;
    setBusy(true);
    const r = await buy(plan);
    setBusy(false);
    if (r.kind === 'done') close();
    else if (r.kind === 'pending') Alert.alert('Waiting for approval', 'Premium turns on as soon as the purchase is approved.');
    else if (r.kind === 'failed') Alert.alert('Purchase not completed', r.message);
  };
  const doRestore = async () => {
    setBusy(true);
    const r = await restore();
    setBusy(false);
    if (r === 'restored') close();
    else Alert.alert(r === 'none' ? 'Nothing to restore' : 'Could not restore', r === 'none' ? 'No active subscription was found for this Apple Account.' : 'Check your connection and try again.');
  };
  return (
    <View style={{ flex: 1, backgroundColor: t.desk }}>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 8, paddingTop: 10 }}><IconBtn name="close" label="Close" onPress={close} /></View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 18 }}>
        <T k="title">{HEAD[from ?? ''] ?? 'More room for the two of you'}</T>
        <T style={{ marginTop: 8, marginBottom: 18 }}>Your pad, notes, lists, widget, daily question and one game a week stay free. Your partner can see and play everything you start, without paying.</T>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18 }}>
          {THEMES.filter((x) => x.premium).map((x) => (
            <View key={x.id} style={{ flex: 1, backgroundColor: x.desk, borderRadius: 12, padding: 8 }}><PadSheet small theme={x}><Text allowFontScaling={false} style={{ fontFamily: 'Gaegu_700Bold', fontSize: 20, lineHeight: ROW, textAlign: 'center', color: x.mine }}>me <Text style={{ color: x.theirs }}>you</Text></Text></PadSheet></View>
          ))}
        </View>
        {PERKS.map(([a, b]) => (
          <View key={a} style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}><Icon name="check" color={t.accent} size={22} /><View style={{ flex: 1 }}><T k="strong">{a}</T><T k="small">{b}</T></View></View>
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: inset.bottom + 10, backgroundColor: t.paper }}>
        {isPremium ? <T k="strong" center c={t.ink} style={{ marginBottom: 6 }}>{preview ? 'Premium preview is on (test build)' : 'Premium is on. Thank you.'}</T>
          : status === 'loading' ? <ActivityIndicator color={t.accent} style={{ margin: 24 }} />
          : status === 'unavailable' || !plan ? <View style={{ marginBottom: 6 }}><T k="strong" center c={t.ink}>Prices did not load</T><T k="small" center c={t.ink}>{preview ? 'This test build has no store key. Settings has a switch to preview Premium.' : 'The App Store could not be reached. The free pad keeps working.'}</T>{preview ? null : <Btn quiet title="Try again" onPress={reload} />}</View>
          : <>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {plans.map((p) => {
                const on = p.id === plan.id;
                return (
                  <Pressable key={p.id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => { tap(); setPick(p.id); }} style={{ flex: 1, borderRadius: 14, borderWidth: 3, borderColor: on ? t.accent : t.rule, padding: 12 }}>
                    <T k="strong" c={t.ink}>{p.id === 'yearly' ? 'Yearly' : 'Weekly'}</T>
                    <Text adjustsFontSizeToFit numberOfLines={1} style={{ fontFamily: UI.bold, fontSize: 24, lineHeight: 31, color: t.ink }}>{p.price}</Text>
                    <T k="small" c={t.ink}>{per(p)}</T>
                    <T k="small" c={t.ink}>{p.trialDays ? `First ${p.trialDays} days free` : 'No free trial'}</T>
                  </Pressable>
                );
              })}
            </View>
            <Btn title={busy ? 'One moment' : plan.trialDays ? `Start ${plan.trialDays} days free` : 'Subscribe'} disabled={busy} style={{ marginTop: 12 }} onPress={() => void go()} />
            <T k="small" center c={t.ink} style={{ marginTop: 8 }}>{plan.trialDays ? `Free for ${plan.trialDays} days, then ${plan.price} ${per(plan)}.` : `${plan.price} ${per(plan)}.`} Renews until you cancel in your Apple Account, at least 24 hours before the {plan.trialDays ? 'trial' : 'period'} ends.</T>
          </>}
        <Btn quiet title={isPremium ? 'Close' : 'Continue with free'} onPress={close} style={{ minHeight: 44 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 22 }}>
          {([['Restore purchases', () => void doRestore()], ['Terms', () => void Linking.openURL(TERMS_URL)], ['Privacy', () => void Linking.openURL(PRIVACY_URL)]] as [string, () => void][]).map(([l, f]) => <Pressable key={l} accessibilityRole="button" hitSlop={12} disabled={busy} onPress={f}><T k="small" c={t.ink} style={{ textDecorationLine: 'underline' }}>{l}</T></Pressable>)}
        </View>
      </View>
    </View>
  );
}
