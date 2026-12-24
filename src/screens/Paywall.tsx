import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Star, type IconName } from '../art';
import { RESTORE_MESSAGE, usePurchases, yearlySaving, type Plan, type PlanId } from '../purchases';
import { scheduleTrialReminder } from '../reminders';
import { CREAM, FONTS, SKY_GOLD } from '../theme';
import { Button, tap, useTheme } from '../ui';
import { PRIVACY_URL, TERMS_URL } from './Me';

const PERKS: [IconName, string, string][] = [
  ['moon', 'Morning and evening', 'Both quiet moments, every day. Free includes one a day'],
  ['journal', 'A journal with no end', 'Keep every reflection, and a note beside any verse'],
  ['leaf', 'A rhythm that follows yours', 'A quiet heads-up when gentle days may be near'],
  ['explore', 'Every journey, dua and feeling', 'The women of the Quran, and verses for how you feel'],
  ['read', 'Your khatm plan', 'The whole Quran in a month, a season or a year'],
];
const INK = '#2C1529';

export function Paywall({ onClose, reason }: { onClose: () => void; reason?: string }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { plans, plansState, reloadPlans, buy, restore, testBuild } = usePurchases();
  const [pick, setPick] = useState<PlanId>('yearly');
  const [busy, setBusy] = useState(false);

  // Opened before the store answered, or while offline: ask again.
  useEffect(() => {
    if (plansState === 'error') reloadPlans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const plan = plans.find((p) => p.id === pick) ?? plans[0];
  const saving = yearlySaving(plans);
  const anyFree = plans.some((p) => p.trialDays > 0);

  const go = async (p: Plan) => {
    setBusy(true);
    const r = await buy(p);
    setBusy(false);
    if (r === 'ok') {
      if (p.trialDays > 0) scheduleTrialReminder(p.trialDays);
      onClose();
    } else if (r === 'pending') Alert.alert('Waiting for approval', 'Premium will open as soon as the purchase is approved.');
    else if (r === 'failed') Alert.alert('That didn\u2019t go through', 'You haven\u2019t been charged by Ayelle. Please check your connection and try again.');
  };
  const free = (p: Plan) => (p.trialDays === 7 ? 'First week free' : `First ${p.trialDays} days free`);

  return (
    <LinearGradient colors={t.sky.night} locations={[0, 0.6, 1]} style={{ flex: 1, paddingTop: inset.top + 6 }}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} onPress={onClose} style={styles.x}>
          <Icon name="close" size={22} color={CREAM} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          hitSlop={12}
          onPress={async () => {
            const r = await restore();
            const [a, b] = RESTORE_MESSAGE[r];
            Alert.alert(a, b);
            if (r === 'ok') onClose();
          }}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <Text style={{ fontFamily: FONTS.medium, fontSize: 15, color: CREAM }}>Restore purchase</Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 18 }}>
        <Text accessibilityRole="header" style={styles.title}>{reason ?? 'Make room for the Quran, morning and evening'}</Text>
        <Text style={styles.lead}>The whole Quran is free, always. Premium is everything around it.</Text>
        <View style={{ marginTop: 18, gap: 13 }}>
          {PERKS.map(([icon, a, b]) => (
            <View key={a} style={{ flexDirection: 'row', gap: 14 }}>
              <Icon name={icon} size={24} color={SKY_GOLD} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: FONTS.bold, fontSize: 16, color: CREAM }}>{a}</Text>
                <Text style={{ fontFamily: FONTS.body, fontSize: 14, lineHeight: 19, color: CREAM, opacity: 0.85, marginTop: 1 }}>{b}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.sheet, { paddingBottom: inset.bottom + 8 }]}>
        {plansState === 'loading' ? (
          <View style={styles.wait}>
            <ActivityIndicator color="#64274F" />
            <Text style={styles.waitText}>Getting prices from the store</Text>
          </View>
        ) : !plan ? (
          <View style={styles.wait}>
            <Text style={styles.waitText}>We couldn{'\u2019'}t load prices from the store. The free parts of Ayelle work as usual.</Text>
            <Button title="Try again" kind="outline" onPress={reloadPlans} style={styles.retry} />
          </View>
        ) : (
          <>
            <View accessibilityRole="radiogroup" style={{ gap: 8 }}>
              {plans.map((p) => {
                const on = p.id === plan.id;
                const sub = [p.trialDays > 0 ? free(p) : '', p.perMonth ? `about ${p.perMonth} a month` : ''].filter(Boolean).join(', ') || (anyFree ? 'No free week' : 'Billed every week');
                return (
                  <Pressable
                    key={p.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={`${p.title}, ${p.price} a ${p.period}. ${sub}`}
                    onPress={() => {
                      tap();
                      setPick(p.id);
                    }}
                    style={[styles.plan, { borderColor: on ? '#64274F' : '#DCCDBB', backgroundColor: on ? '#FFFDF9' : 'transparent', borderWidth: on ? 2 : 1, padding: on ? 12 : 13 }]}
                  >
                    <View style={[styles.radio, { borderColor: on ? '#64274F' : '#9A8693', backgroundColor: on ? '#64274F' : 'transparent' }]}>{on ? <Icon name="check" size={13} color={CREAM} /> : null}</View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text style={{ fontFamily: FONTS.bold, fontSize: 16, color: INK }}>{p.title}</Text>
                        {p.id === 'yearly' && saving >= 10 ? (
                          <View style={styles.badge}>
                            <Star size={8} color="#2C1529" />
                            <Text style={{ fontFamily: FONTS.bold, fontSize: 12, color: INK }}>{`Save ${saving}%`}</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: '#5F475B', marginTop: 1 }}>{sub}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontFamily: FONTS.bold, fontSize: 18, color: INK }}>{p.price}</Text>
                      <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: '#5F475B' }}>{`a ${p.period}`}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
            <View style={{ marginTop: 12 }}>
              {busy ? (
                <View style={{ height: 56, justifyContent: 'center' }}>
                  <ActivityIndicator color="#64274F" />
                </View>
              ) : (
                <Pressable accessibilityRole="button" onPress={() => (tap(), go(plan))} style={({ pressed }) => [styles.cta, { opacity: pressed ? 0.88 : 1 }]}>
                  <Text style={{ fontFamily: FONTS.bold, fontSize: 17, color: CREAM }}>{plan.trialDays === 7 ? 'Start my free week' : plan.trialDays > 0 ? 'Start my free trial' : `Subscribe for ${plan.price} a ${plan.period}`}</Text>
                </Pressable>
              )}
            </View>
            <Text style={styles.terms}>
              {plan.trialDays > 0
                ? `Free for ${plan.trialDays} days, then ${plan.price} a ${plan.period}. Renews automatically until you cancel in your store settings, at least a day before it renews.`
                : `${plan.price} is charged today, then every ${plan.period} until you cancel in your store settings, at least a day before it renews.`}
            </Text>
            {testBuild ? (
              <Text testID="test-note" style={[styles.terms, { fontFamily: FONTS.bold }]}>
                Test build: no store is connected, so nothing is charged.
              </Text>
            ) : null}
          </>
        )}
        <View style={styles.links}>
          <Pressable accessibilityRole="button" onPress={onClose} style={styles.link}>
            <Text style={[styles.linkText, { fontFamily: FONTS.bold }]}>Continue with free</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL(TERMS_URL)} style={styles.link}>
            <Text style={styles.linkText}>Terms</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL(PRIVACY_URL)} style={styles.link}>
            <Text style={styles.linkText}>Privacy</Text>
          </Pressable>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingLeft: 12, paddingRight: 22 },
  x: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: FONTS.display, fontSize: 30, lineHeight: 37, color: CREAM, marginTop: 8 },
  lead: { fontFamily: FONTS.verseItalic, fontSize: 18, lineHeight: 25, color: CREAM, marginTop: 8 },
  sheet: { backgroundColor: '#FBF6EE', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 18, paddingTop: 18 },
  plan: { flexDirection: 'row', alignItems: 'center', borderRadius: 18 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, marginRight: 12, alignItems: 'center', justifyContent: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#EBCB92', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  cta: { minHeight: 56, borderRadius: 18, backgroundColor: '#64274F', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  terms: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 18, color: '#5F475B', textAlign: 'center', marginTop: 10 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 22, marginTop: 2 },
  link: { minHeight: 44, justifyContent: 'center' },
  linkText: { fontFamily: FONTS.medium, fontSize: 14, color: '#5F475B' },
  wait: { minHeight: 180, alignItems: 'center', justifyContent: 'center', gap: 14, paddingHorizontal: 12 },
  waitText: { fontFamily: FONTS.body, fontSize: 15, lineHeight: 22, color: '#5F475B', textAlign: 'center' },
  retry: { borderColor: '#DCCDBB', alignSelf: 'stretch' },
});
