import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PRIVACY_URL, TERMS_URL } from '../legal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePurchases, type Plan } from '../purchases';
import { scheduleTrialReminder } from '../reminders';
import { FONTS } from '../theme';
import { Body, Button, Label, tap, useTheme } from '../ui';

const PERKS = [
  ['Your full daily plan', 'Breakfast, lunch, dinner, a snack and gentle movement'],
  ['Swap any meal', 'Vegetarian, vegan and dairy-free options'],
  ['See your patterns', 'How sleep, movement and your cycle affect how you feel'],
  ['Every lesson', 'Short reads on food, sleep, stress and doctor visits'],
  ['Full history and all themes', 'Keep a record to bring to your doctor'],
];

export function Paywall({ onClose, reason }: { onClose: () => void; reason?: string }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { plans, buy, restore, configured, isPremium } = usePurchases();
  const [pick, setPick] = useState<Plan['id']>('yearly');
  const [busy, setBusy] = useState(false);
  const closeOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(closeOpacity, { toValue: 1, duration: 300, delay: 0, useNativeDriver: true }).start();
  }, [closeOpacity]);

  const plan = plans.find((p) => p.id === pick) ?? plans[0];
  const trial = plan.trialDays > 0;

  const go = async () => {
    setBusy(true);
    const ok = await buy(plan);
    setBusy(false);
    if (ok) {
      if (plan.trialDays > 0) scheduleTrialReminder(plan.trialDays);
      onClose();
    }
  };

  return (
    <View style={[styles.wrap, { backgroundColor: t.paper, paddingTop: inset.top + 8, paddingBottom: inset.bottom + 14 }]}>
      <Animated.View style={{ opacity: closeOpacity, alignSelf: 'flex-end' }}>
        <Pressable accessibilityLabel="Close" hitSlop={16} onPress={onClose} style={styles.close}>
          <Text style={{ fontSize: 20, color: t.faint }}>{'\u2715'}</Text>
        </Pressable>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
        <Label style={{ color: t.accent }}>Ovella Plus</Label>
        <Text style={{ fontFamily: FONTS.display, fontSize: 36, lineHeight: 40, color: t.ink, marginTop: 8, letterSpacing: -0.8 }}>
          {reason ?? 'Your whole plan, every day'}
        </Text>
        <Body style={{ marginTop: 8 }}>Made for women with PCOS. Everything stays on your phone.</Body>

        <View style={{ marginTop: 20 }}>
          {PERKS.map(([a, b]) => (
            <View key={a} style={styles.perk}>
              <View style={[styles.mark, { backgroundColor: t.accent }]} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: FONTS.bold, color: t.ink, fontSize: 15 }}>{a}</Text>
                <Text style={{ fontFamily: FONTS.body, color: t.soft, fontSize: 13, marginTop: 1 }}>{b}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ marginTop: 16 }}>
          {plans.map((p) => {
            const on = p.id === pick;
            return (
              <Pressable
                key={p.id}
                onPress={() => {
                  tap();
                  setPick(p.id);
                }}
                style={[styles.plan, { borderColor: on ? t.accent : t.line, backgroundColor: t.card, borderWidth: on ? 2 : 1 }]}
              >
                <View style={[styles.radio, { borderColor: on ? t.accent : t.faint }]}>{on ? <View style={[styles.dot, { backgroundColor: t.accent }]} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FONTS.bold, fontSize: 16, color: t.ink }}>{p.title}</Text>
                  <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.soft, marginTop: 2 }}>
                    {p.trialDays > 0 ? `${p.trialDays} days free, then ${p.price}` : p.price}
                  </Text>
                </View>
                {p.id === 'yearly' && p.perWeek ? (
                  <View style={[styles.badge, { backgroundColor: t.accent }]}>
                    <Text style={{ fontFamily: FONTS.bold, fontSize: 11, color: t.accentInk }}>{p.perWeek}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {trial ? (
          <View style={[styles.timeline, { borderColor: t.line }]}>
            {[
              ['Today', 'Your full plan, free'],
              [`Day ${Math.max(1, plan.trialDays - 1)}`, 'We remind you before the trial ends'],
              [`Day ${plan.trialDays}`, `Your plan starts. Cancel any time before.`],
            ].map(([d, txt], i) => (
              <View key={d} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: i < 2 ? 12 : 0 }}>
                <View style={[styles.tdot, { backgroundColor: i === 0 ? t.accent : t.line }]} />
                <Text style={{ fontFamily: FONTS.bold, color: t.ink, width: 64 }}>{d}</Text>
                <Text style={{ fontFamily: FONTS.body, color: t.soft, flex: 1 }}>{txt}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <Text style={{ fontFamily: FONTS.body, fontSize: 11, color: t.faint, marginTop: 14, lineHeight: 16 }}>
          Ovella is a wellness app and does not give medical advice. Subscriptions renew automatically until cancelled in your store account settings.
        </Text>

        {isPremium ? (
          <Text style={{ fontFamily: FONTS.medium, fontSize: 13, color: t.leaf, marginTop: 14, textAlign: 'center' }}>Ovella Plus is already on for you.</Text>
        ) : null}

        {!configured ? (
          <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: t.faint, marginTop: 14, textAlign: 'center' }}>
            Test build: no store is connected, so the button unlocks Ovella Plus on this phone only and nothing is charged.
          </Text>
        ) : null}
      </ScrollView>

      {busy ? (
        <View style={{ height: 56, justifyContent: 'center' }}>
          <ActivityIndicator color={t.accent} />
        </View>
      ) : (
        <Button title={trial ? 'Start my free trial' : 'Continue'} onPress={go} />
      )}
      <View style={styles.foot}>
        <Pressable
          onPress={async () => {
            const ok = await restore();
            if (ok) onClose();
            else Alert.alert('Nothing to restore', 'We could not find an active subscription for this account.');
          }}
        >
          <Text style={{ fontFamily: FONTS.medium, color: t.soft, fontSize: 13 }}>Restore purchase</Text>
        </Pressable>
        <Text style={{ fontFamily: FONTS.body, color: t.faint, fontSize: 13 }}>{trial ? 'No payment now' : 'Cancel any time'}</Text>
      </View>
      <View style={[styles.foot, { justifyContent: 'center', gap: 18, marginTop: 8 }]}>
        <Pressable onPress={() => Linking.openURL(TERMS_URL).catch(() => {})}>
          <Text style={{ fontFamily: FONTS.body, color: t.faint, fontSize: 12, textDecorationLine: 'underline' }}>Terms of Use</Text>
        </Pressable>
        <Pressable onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})}>
          <Text style={{ fontFamily: FONTS.body, color: t.faint, fontSize: 12, textDecorationLine: 'underline' }}>Privacy Policy</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 22 },
  close: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  perk: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  mark: { width: 7, height: 7, borderRadius: 4, marginTop: 7, marginRight: 14 },
  plan: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 18, marginBottom: 10 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, marginRight: 14, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  timeline: { borderWidth: 1, borderRadius: 18, padding: 16, marginTop: 6 },
  tdot: { width: 10, height: 10, borderRadius: 5, marginTop: 5, marginRight: 10 },
  foot: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingHorizontal: 4 },
});
