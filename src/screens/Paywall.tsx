import { useState } from 'react';
import { ActivityIndicator, Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bloom } from '../Bloom';
import type { Petal } from '../garden';
import { Icon } from '../icons';
import { PRIVACY_URL, TERMS_URL } from '../legal';
import { usePurchases, type Plan } from '../purchases';
import { scheduleTrialReminder, trialReminderDay } from '../reminders';
import { FONTS } from '../theme';
import { Body, Button, tap, useTheme } from '../ui';

// What each side really includes. Keep in step with FREE_ITEMS, Log, Learn and Me.
const ROWS: [string, string | true, string | true][] = [
  ['Cycle garden and check-ins', true, true],
  ['Breakfast and a small habit', true, true],
  ['Lunch, dinner and a snack', '', true],
  ['Gentle movement', '', true],
  ['Swap any meal', '', true],
  ['Patterns from your own logs', '', true],
  ['Short lessons', '3', 'All 12'],
];

const FLOWER: Petal[] = Array.from({ length: 34 }, (_, i) => (i < 5 ? 'period' : i % 4 === 2 ? 'quiet' : 'tended'));

export function Paywall({ onClose, reason }: { onClose: () => void; reason?: string }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { plans, plansFailed, loadPlans, buy, restore, configured, isPremium } = usePurchases();
  const [pick, setPick] = useState<Plan['id']>('yearly');
  const [busy, setBusy] = useState(false);
  const plan = plans.find((p) => p.id === pick) ?? plans[0];
  const trial = (plan?.trialDays ?? 0) > 0;
  const store = Platform.OS === 'android' ? 'Google Play' : 'App Store';

  const go = async () => {
    if (!plan) return;
    setBusy(true);
    const result = await buy(plan);
    setBusy(false);
    if (result === 'ok') {
      if (plan.trialDays > 0) scheduleTrialReminder(plan.trialDays);
      onClose();
    } else if (result === 'pending') {
      Alert.alert('Waiting for approval', 'Ovella Plus will turn on as soon as the purchase is approved.');
    } else if (result === 'error') {
      Alert.alert('That didn\u2019t go through', `Nothing changed in Ovella. Please try again, or check your ${store} account.`);
    }
  };

  const onRestore = async () => {
    setBusy(true);
    const ok = await restore();
    setBusy(false);
    if (ok) onClose();
    else Alert.alert('Nothing to restore', `We couldn\u2019t find an active Ovella Plus subscription on this ${store} account.`);
  };

  const Cell = ({ v }: { v: string | true }) => (
    <View style={styles.cell}>
      {v === true ? (
        <Icon name="check" size={19} color={t.leaf} />
      ) : (
        <Text style={{ fontFamily: FONTS.bold, fontSize: 14, color: v ? t.ink : t.faint }}>{v || '\u2013'}</Text>
      )}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 18 }}>
        <View style={{ position: 'absolute', top: -600, left: 0, right: 0, height: 600, backgroundColor: t.hero }} />
        <View style={[styles.hero, { backgroundColor: t.hero, paddingTop: inset.top + 18 }]}>
          <View style={{ position: 'absolute', right: -62, top: inset.top + 26 }}>
            <Bloom petals={FLOWER} size={214} />
          </View>
          <Text style={{ fontFamily: FONTS.bold, fontSize: 15, color: t.ink }}>Ovella Plus</Text>
          <Text accessibilityRole="header" style={{ fontFamily: FONTS.display, fontSize: 32, lineHeight: 40, color: t.ink, marginTop: 18, width: '66%' }}>
            {reason ?? 'Your whole day, thought through'}
          </Text>
          <Body style={{ color: t.ink, marginTop: 10, width: '62%' }}>Lunch, dinner and movement, ready before you have to think about them.</Body>
        </View>

        <View style={{ paddingHorizontal: 20 }}>
          <View style={{ marginTop: 18 }}>
            {plans.map((p) => {
              const on = p.id === plan?.id;
              return (
                <Pressable
                  key={p.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => {
                    tap();
                    setPick(p.id);
                  }}
                  style={[styles.plan, { borderColor: on ? t.accent : t.line, backgroundColor: t.card }]}
                >
                  <View style={[styles.radio, { borderColor: on ? t.accent : t.faint }]}>{on ? <View style={[styles.dot, { backgroundColor: t.accent }]} /> : null}</View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: FONTS.bold, fontSize: 16, color: t.ink }}>{p.title}</Text>
                    <Text style={{ fontFamily: FONTS.body, fontSize: 14, color: t.soft, marginTop: 1 }}>{p.trialDays > 0 ? `First ${p.trialDays} days free` : 'Cancel any time'}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ fontFamily: FONTS.bold, fontSize: 17, color: t.ink }}>
                      {p.price}
                      <Text style={{ fontFamily: FONTS.medium, fontSize: 14 }}>/{p.period}</Text>
                    </Text>
                    {p.id === 'yearly' && p.savePct >= 5 ? (
                      <Text style={{ fontFamily: FONTS.medium, fontSize: 13, color: t.leaf, marginTop: 1 }}>
                        Save {p.savePct}%{p.perMonth ? `, about ${p.perMonth}/mo` : ''}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
            {!plans.length ? (
              <View style={[styles.waiting, { backgroundColor: t.card, borderColor: t.line }]}>
                {plansFailed ? (
                  <>
                    <Body style={{ textAlign: 'center' }}>We couldn’t reach the {store} for today’s prices.</Body>
                    <Button title="Try again" kind="outline" style={{ marginTop: 12 }} onPress={loadPlans} />
                  </>
                ) : (
                  <>
                    <ActivityIndicator color={t.accent} />
                    <Body style={{ marginTop: 10 }}>Getting prices from the {store}</Body>
                  </>
                )}
              </View>
            ) : null}
          </View>

          <View style={[styles.tableHead, { borderColor: t.line }]}>
            <View style={{ flex: 1 }} />
            <Text style={[styles.colName, { color: t.soft }]}>Free</Text>
            <Text style={[styles.colName, { color: t.accent }]}>Plus</Text>
          </View>
          {ROWS.map(([name, free, plus]) => (
            <View key={name} accessible accessibilityLabel={`${name}. Free: ${free === true ? 'yes' : free || 'no'}. Plus: ${plus === true ? 'yes' : plus}.`} style={[styles.tableRow, { borderColor: t.line }]}>
              <Text style={{ flex: 1, fontFamily: FONTS.medium, fontSize: 15, color: t.ink }}>{name}</Text>
              <Cell v={free} />
              <Cell v={plus} />
            </View>
          ))}


          {plan && trial ? (
            <View style={{ marginTop: 24 }}>
              <Text style={{ fontFamily: FONTS.display, fontSize: 20, color: t.ink, marginBottom: 10 }}>How the free week works</Text>
              {[
                ['Today', 'Everything in Plus opens. You pay nothing today.'],
                [`In ${trialReminderDay(plan.trialDays)} days`, 'If you allow notifications, we remind you the trial is ending.'],
                [`In ${plan.trialDays} days`, `${plan.price} for the ${plan.period}, unless you cancel at least 24 hours before.`],
              ].map(([d, txt]) => (
                <View key={d} style={{ flexDirection: 'row', marginBottom: 8 }}>
                  <Text style={{ fontFamily: FONTS.bold, fontSize: 15, lineHeight: 21, color: t.ink, width: 80 }}>{d}</Text>
                  <Text style={{ fontFamily: FONTS.body, fontSize: 15, lineHeight: 21, color: t.soft, flex: 1 }}>{txt}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.faint, marginTop: 14, lineHeight: 18 }}>
            Ovella Plus renews automatically until you cancel in your {store} subscriptions. Ovella is a wellness app. It does not diagnose or treat PCOS and does not replace your doctor.
          </Text>
          {!configured ? (
            <Text style={{ fontFamily: FONTS.medium, fontSize: 13, color: t.accent, marginTop: 10, lineHeight: 18 }}>Test build: no store is connected. The button turns Plus on for this phone only and charges nothing.</Text>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: t.card, borderColor: t.line, paddingBottom: inset.bottom + 10 }]}>
        {isPremium ? (
          <Button title="Ovella Plus is on. Back to my day" onPress={onClose} />
        ) : (
          <>
            {busy ? (
              <View style={{ height: 56, justifyContent: 'center' }}>
                <ActivityIndicator color={t.accent} />
              </View>
            ) : (
              <Button title={trial ? `Start my ${plan?.trialDays} free days` : 'Start Ovella Plus'} disabled={!plan} onPress={go} />
            )}
            {plan ? (
              <Text style={{ fontFamily: FONTS.medium, fontSize: 14, color: t.ink, textAlign: 'center', marginTop: 8 }}>
                {trial ? `Then ${plan.price} a ${plan.period}. Cancel any time.` : `${plan.price} a ${plan.period}. Cancel any time.`}
              </Text>
            ) : null}
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.stay}>
              <Text style={{ fontFamily: FONTS.bold, fontSize: 15, color: t.soft }}>Stay on the free plan</Text>
            </Pressable>
          </>
        )}
        <View style={styles.links}>
          {(
            [
              ['Restore purchase', onRestore],
              ['Terms of Use', () => Linking.openURL(TERMS_URL).catch(() => {})],
              ['Privacy Policy', () => Linking.openURL(PRIVACY_URL).catch(() => {})],
            ] as [string, () => void][]
          ).map(([name, press]) => (
            <Pressable key={name} accessibilityRole="button" disabled={busy} hitSlop={10} onPress={press}>
              <Text style={{ fontFamily: FONTS.medium, color: t.soft, fontSize: 13, textDecorationLine: 'underline' }}>{name}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Last in the tree so it is always on top, and visible from the first frame. */}
      <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={8} onPress={onClose} style={[styles.close, { top: inset.top + 8, backgroundColor: t.card }]}>
        <Icon name="close" size={22} color={t.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 22, paddingBottom: 28, borderBottomLeftRadius: 36, borderBottomRightRadius: 36, overflow: 'hidden', minHeight: 240 },
  close: { position: 'absolute', right: 16, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  tableHead: { flexDirection: 'row', paddingTop: 12, paddingBottom: 8, borderBottomWidth: 1 },
  colName: { width: 58, textAlign: 'center', fontFamily: FONTS.bold, fontSize: 14 },
  tableRow: { flexDirection: 'row', alignItems: 'center', minHeight: 42, borderBottomWidth: 1 },
  cell: { width: 58, alignItems: 'center' },
  plan: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 22, borderWidth: 2, marginBottom: 10 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, marginRight: 14, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  waiting: { alignItems: 'center', borderWidth: 1, borderRadius: 22, padding: 22 },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  stay: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 2, paddingBottom: 4 },
});
