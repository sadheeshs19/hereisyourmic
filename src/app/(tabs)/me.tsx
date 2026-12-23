import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useMemo } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../components/icons';
import { Card, tap } from '../../components/ui';
import { addDays, dayKey } from '../../lib/dates';
import { LEGAL } from '../../lib/legal';
import { usePro } from '../../lib/pro';
import { clearReminder, fmtTime, setReminder } from '../../lib/remind';
import { useStore } from '../../lib/store';
import { C, F } from '../../lib/theme';

const REMIND_TIMES: [number, number][] = [[6, 30], [7, 30], [12, 30], [14, 0], [18, 0], [20, 30], [21, 30]];

export default function Me() {
  const insets = useSafeAreaInsets();
  const { state, set, setProfile, streak, totals, reset } = useStore();
  const { isPro, restore, testMode } = usePro();
  const p = state.profile;

  const days = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 35 }, (_, i) => {
      const d = addDays(now, i - 34);
      return { k: dayKey(d), done: !!state.log[dayKey(d)] };
    });
  }, [state.log]);

  const cycleReminder = async () => {
    if (!state.reminder) {
      const ok = await setReminder(7, 30);
      if (ok) set({ reminder: { hour: 7, minute: 30 } });
      else Alert.alert('Reminders are off', 'Turn on notifications for Matlet in your phone settings.');
      return;
    }
    const i = REMIND_TIMES.findIndex(([h, m]) => h === state.reminder!.hour && m === state.reminder!.minute);
    if (i === REMIND_TIMES.length - 1) {
      await clearReminder();
      set({ reminder: null });
      return;
    }
    const [h, m] = REMIND_TIMES[(i + 1) % REMIND_TIMES.length];
    if (await setReminder(h, m)) set({ reminder: { hour: h, minute: m } });
  };

  const row = (label: string, value: string, onPress: () => void) => (
    <Pressable onPress={() => { tap(); onPress(); }} style={st.row}>
      <Text style={st.rowLabel}>{label}</Text>
      <Text style={st.rowValue}>{value}</Text>
    </Pressable>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 40 }}>
      <Text style={st.title}>You</Text>
      <View style={st.stats}>
        <Stat n={streak} l="day streak" />
        <Stat n={totals.minutes} l="minutes" />
        <Stat n={totals.sessions} l="sessions" />
      </View>
      <Card style={{ marginTop: 14 }}>
        <Text style={st.cardTitle}>Last five weeks</Text>
        <View style={st.cal}>
          {days.map(d => (
            <View key={d.k} style={[st.cell, d.done && { backgroundColor: C.sage }, d.k === dayKey() && !d.done && { borderWidth: 1.5, borderColor: C.clay }]} />
          ))}
        </View>
      </Card>

      {!isPro ? (
        <Card style={st.pro} onPress={() => router.push({ pathname: '/paywall', params: { from: 'me' } })}>
          <Icon.sparkle size={22} color={C.ink} />
          <View style={{ flex: 1 }}>
            <Text style={st.proTitle}>Unlock your full plan</Text>
            <Text style={st.proSub}>All 28 days, any length, any focus.</Text>
          </View>
        </Card>
      ) : null}

      <Text style={st.section}>Your plan</Text>
      <Card style={{ paddingVertical: 4 }}>
        {row('Minutes a day', `${p.minutes} min`, () => setProfile({ minutes: p.minutes === 20 ? 5 : p.minutes + 5 }))}
        {row('Level', ['New', 'Some experience', 'Often'][p.level - 1], () => setProfile({ level: (p.level === 3 ? 1 : p.level + 1) as 1 | 2 | 3 }))}
        {row('Daily reminder', state.reminder ? fmtTime(state.reminder.hour, state.reminder.minute) : 'Off', cycleReminder)}
        <View style={st.row}>
          <Text style={st.rowLabel}>Voice coaching</Text>
          <Switch value={state.voice} onValueChange={v => set({ voice: v })} trackColor={{ true: C.clay, false: C.line }} thumbColor={C.ink} />
        </View>
        {row('Redo the questions', '', () => { set({ onboarded: false }); router.replace('/onboarding'); })}
      </Card>

      <Text style={st.section}>Account</Text>
      <Card style={{ paddingVertical: 4 }}>
        {row('Subscription', isPro ? 'Matlet Pro' : 'Free', () => router.push({ pathname: '/paywall', params: { from: 'me' } }))}
        {row('Restore purchases', '', restore)}
        {row('Privacy policy', '', () => WebBrowser.openBrowserAsync(LEGAL.privacy))}
        {row('Terms of use', '', () => WebBrowser.openBrowserAsync(LEGAL.terms))}
        {testMode
          ? row('Test: erase everything', '', () => Alert.alert('Erase everything?', 'This resets the app on this phone.', [{ text: 'Cancel' }, { text: 'Erase', style: 'destructive', onPress: () => { reset(); router.replace('/onboarding'); } }]))
          : null}
      </Card>
      <Text style={st.foot}>Matlet is for general fitness. If you're pregnant, recently had a baby, or have an injury or health condition, check with your doctor first. Stop if anything hurts.</Text>
    </ScrollView>
  );
}

function Stat({ n, l }: { n: number; l: string }) {
  return (
    <View style={st.stat}>
      <Text style={st.statN}>{n}</Text>
      <Text style={st.statL}>{l}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  title: { fontFamily: F.serif, fontSize: 30, color: C.text },
  stats: { flexDirection: 'row', gap: 10, marginTop: 18 },
  stat: { flex: 1, backgroundColor: C.card, borderRadius: 20, borderWidth: 1, borderColor: C.line, paddingVertical: 16, alignItems: 'center' },
  statN: { fontFamily: F.serif, fontSize: 28, color: C.text },
  statL: { fontFamily: F.body, fontSize: 13, color: C.dim, marginTop: 2 },
  cardTitle: { fontFamily: F.semi, fontSize: 15, color: C.text, marginBottom: 12 },
  cal: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  cell: { width: '11.4%', aspectRatio: 1, borderRadius: 8, backgroundColor: C.soft },
  pro: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 14, backgroundColor: C.clay, borderColor: C.clay },
  proTitle: { fontFamily: F.semi, fontSize: 16.5, color: C.ink },
  proSub: { fontFamily: F.body, fontSize: 14, color: '#F7E6DD', marginTop: 2 },
  section: { fontFamily: F.semi, fontSize: 12, letterSpacing: 1.4, color: C.faint, textTransform: 'uppercase', marginTop: 26, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  rowLabel: { fontFamily: F.medium, fontSize: 15.5, color: C.text },
  rowValue: { fontFamily: F.body, fontSize: 15, color: C.dim },
  foot: { fontFamily: F.body, fontSize: 12.5, lineHeight: 18, color: C.faint, marginTop: 20 },
});
