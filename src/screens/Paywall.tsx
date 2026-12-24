import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIVACY_URL, TERMS_URL } from '../legal';
import { usePurchases, type Plan } from '../lib/purchases';
import { trialReminder } from '../lib/reminders';
import type { Sheet } from '../nav';
import { FONT, THEMES } from '../theme';
import { Button, Icon, IconBtn, T, tap, useTheme } from '../ui';

const HEAD: Record<string, string> = {
  themes: 'Four more themes for your day',
  reminders: 'Reminders that give you time to get ready',
  dhikr: 'Keep your own dhikr and see your days',
  timetable: 'The next 30 days on one page',
};
const PERKS: [string, string][] = [
  ['Early reminders', '5 to 45 minutes before any prayer, plus Suhoor, Friday prayer and a daily verse'],
  ['Four themes', 'Tilework, Pomegranate, Cedar and Midnight'],
  ['30-day timetable', 'See it at a glance and share it with family'],
  ['Your own dhikr', 'Add any phrase and see your last 14 days'],
];

export function Paywall({ from, onClose }: { from?: Extract<Sheet, { name: 'paywall' }>['from']; onClose: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { status, plans, reload, buy, restore } = usePurchases();
  const [pick, setPick] = useState<Plan['id']>('yearly');
  const [busy, setBusy] = useState(false);
  const plan = plans.find((p) => p.id === pick) ?? plans[0];
  const per = (p: Plan) => (p.id === 'yearly' ? 'per year' : 'per week');

  const go = async () => {
    if (!plan || busy) return;
    setBusy(true);
    const r = await buy(plan);
    setBusy(false);
    if (r.kind === 'done') {
      if (plan.trialDays) void trialReminder(plan.trialDays);
      onClose();
    } else if (r.kind === 'pending') Alert.alert('Waiting for approval', 'Premium unlocks as soon as the purchase is approved.');
    else if (r.kind === 'failed') Alert.alert('Purchase not completed', r.message);
  };
  const doRestore = async () => {
    setBusy(true);
    const r = await restore();
    setBusy(false);
    if (r === 'restored') onClose();
    else Alert.alert(r === 'none' ? 'Nothing to restore' : 'Could not restore', r === 'none' ? 'No active subscription was found for this Apple Account.' : 'Check your connection and try again.');
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.page }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
        <LinearGradient colors={[t.sky[0], t.sky[0], t.sky[1]]} style={{ paddingTop: inset.top + 8, paddingHorizontal: 22, paddingBottom: 26 }}>
          <View style={{ alignItems: 'flex-end', marginRight: -10 }}>
            <IconBtn name="close" label="Close" color="#fff" onPress={onClose} />
          </View>
          <T k="title" c="#fff" style={{ fontSize: 34, lineHeight: 42 }}>{HEAD[from ?? ''] ?? 'More for every prayer'}</T>
          <T c="#fff" style={{ marginTop: 8 }}>Prayer times, qibla, reminders at each prayer and the dhikr counter stay free, and nobody sees ads. Premium adds the extras.</T>
        </LinearGradient>
        <View style={{ paddingHorizontal: 22, paddingTop: 16 }}>
          {status === 'loading' ? <ActivityIndicator color={t.accent} style={{ marginVertical: 30 }} /> : null}
          {status === 'unavailable' ? (
            <View style={{ backgroundColor: t.panel, borderRadius: 18, padding: 18, marginTop: 6 }}>
              <T k="strong">Prices did not load</T>
              <T>The App Store could not be reached. Check your connection and try again. The free features keep working.</T>
              <Button quiet title="Try again" onPress={reload} />
            </View>
          ) : null}
          {status === 'ready'
            ? plans.map((p) => {
                const on = p.id === plan?.id;
                return (
                  <Pressable key={p.id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => (tap(), setPick(p.id))} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: t.panel, borderRadius: 18, borderWidth: 2, borderColor: on ? t.accent : t.line, padding: 16, marginTop: 10 }}>
                    <View style={{ flex: 1 }}>
                      <T k="strong">{p.id === 'yearly' ? 'Yearly' : 'Weekly'}</T>
                      <T k="small">{p.trialDays ? `First ${p.trialDays} days free` : 'Cancel any time'}</T>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <T c={t.ink} style={{ fontFamily: FONT.bold, fontSize: 20, lineHeight: 26 }}>{p.price}</T>
                      <T k="small">{per(p)}</T>
                    </View>
                  </Pressable>
                );
              })
            : null}
          <View style={{ height: 22 }} />
          {PERKS.map(([a, b]) => (
            <View key={a} style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
              <Icon name="check" color={t.accent} size={22} />
              <View style={{ flex: 1 }}>
                <T k="strong">{a}</T>
                <T k="small">{b}</T>
              </View>
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, marginBottom: 6 }}>
            {THEMES.filter((x) => x.theme).map((x) => <LinearGradient key={x.id} colors={x.theme!.sky} style={{ flex: 1, height: 44, borderRadius: 12, borderWidth: 1.5, borderColor: t.line }} />)}
          </View>
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 22, paddingTop: 10, paddingBottom: inset.bottom + 12, borderTopWidth: 1, borderColor: t.line }}>
        {status === 'ready' && plan ? (
          <>
            <Button title={busy ? 'One moment' : plan.trialDays ? `Start ${plan.trialDays} days free` : 'Subscribe'} disabled={busy} onPress={go} />
            <T k="small" center style={{ marginTop: 8 }}>
              {`${plan.trialDays ? `Free for ${plan.trialDays} days, then ${plan.price} ${per(plan)}.` : `${plan.price} ${per(plan)}.`} Renews automatically until you cancel in your Apple subscriptions, at least 24 hours before the ${plan.trialDays ? 'trial' : 'period'} ends.`}
            </T>
          </>
        ) : null}
        <Button quiet title="Continue with free" onPress={onClose} style={{ minHeight: 44, paddingVertical: 8 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 20 }}>
          {([['Restore purchases', doRestore], ['Terms', () => void Linking.openURL(TERMS_URL)], ['Privacy', () => void Linking.openURL(PRIVACY_URL)]] as [string, () => void][]).map(([l, f]) => (
            <Pressable key={l} accessibilityRole="button" hitSlop={10} disabled={busy} onPress={f}><T k="small" style={{ textDecorationLine: 'underline' }}>{l}</T></Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}
