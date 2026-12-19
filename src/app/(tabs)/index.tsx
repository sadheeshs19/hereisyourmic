import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Figure } from '../../components/Figure';
import { Icon } from '../../components/icons';
import { Button, Card, Chip, Label, tap } from '../../components/ui';
import { Focus, FOCUS_LABEL } from '../../data/moves';
import { addDays, dayKey, greeting } from '../../lib/dates';
import { usePro } from '../../lib/pro';
import { FREE_DAYS, fmtMin, moveCount, planSession, quickSession } from '../../lib/session';
import { useStore } from '../../lib/store';
import { C, F } from '../../lib/theme';

const FOCI: (Focus | 'mix')[] = ['mix', 'core', 'glutes', 'posture', 'wall', 'stretch'];
const MINS = [5, 10, 15, 20];

export default function Today() {
  const insets = useSafeAreaInsets();
  const { state, nextPlanDay, streak } = useStore();
  const { isPro } = usePro();
  const p = state.profile;
  const today = dayKey();
  const doneToday = !!state.log[today];
  const plan = useMemo(() => planSession(p, nextPlanDay), [p, nextPlanDay]);
  const quick = useMemo(() => quickSession(p, today), [p, today]);
  const locked = !isPro && nextPlanDay > FREE_DAYS;
  const allDone = state.planDone.length >= 28;
  const [focus, setFocus] = useState<Focus | 'mix'>('core');
  const [mins, setMins] = useState(p.minutes);

  const week = useMemo(() => {
    const now = new Date();
    const mon = addDays(now, -((now.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(mon, i);
      return { k: dayKey(d), l: 'MTWTFSS'[i], today: dayKey(d) === today, done: !!state.log[dayKey(d)] };
    });
  }, [state.log, today]);

  const openPlan = () => {
    if (locked) router.push({ pathname: '/paywall', params: { from: 'plan' } });
    else router.push({ pathname: '/session', params: { key: plan.key } });
  };

  const openCustom = () => {
    if (!isPro) return router.push({ pathname: '/paywall', params: { from: 'custom' } });
    router.push({ pathname: '/session', params: { key: `custom-${focus}-${mins}-${Date.now() % 100000}` } });
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 40 }}>
      <View style={st.head}>
        <View>
          <Text style={st.hello}>{greeting()}</Text>
          <Text style={st.sub}>{doneToday ? 'You moved today. Lovely.' : 'Ten quiet minutes is enough.'}</Text>
        </View>
        <View style={st.streak}>
          <Icon.flame size={18} color={C.clay} />
          <Text style={st.streakNum}>{streak}</Text>
        </View>
      </View>

      <View style={st.week}>
        {week.map(d => (
          <View key={d.k} style={{ alignItems: 'center', gap: 6 }}>
            <Text style={[st.wl, d.today && { color: C.text }]}>{d.l}</Text>
            <View style={[st.dot, d.done && st.dotDone, d.today && !d.done && st.dotToday]}>
              {d.done ? <Icon.check size={13} color={C.ink} /> : null}
            </View>
          </View>
        ))}
      </View>

      <Card style={st.hero} onPress={openPlan}>
        <View style={st.heroFig}>
          <Figure move={plan.items[1]?.moveId ?? plan.items[0].moveId} size={250} playing period={3.4} />
        </View>
        <Label style={{ color: C.clay }}>{allDone ? 'Plan complete, round two' : `Day ${nextPlanDay} of 28`}</Label>
        <Text style={st.heroTitle}>{plan.title}</Text>
        <Text style={st.heroMeta}>{fmtMin(plan.totalSecs)} · {moveCount(plan)} moves · no kit</Text>
        <Button title={locked ? 'Unlock day ' + nextPlanDay : 'Start'} onPress={openPlan} style={{ marginTop: 16 }} />
      </Card>

      <Card style={st.quick} onPress={() => router.push({ pathname: '/session', params: { key: quick.key } })}>
        <View style={{ flex: 1 }}>
          <Label>Free every day</Label>
          <Text style={st.quickTitle}>Five-minute reset</Text>
          <Text style={st.quickSub}>For the days that get away from you.</Text>
        </View>
        <View style={st.playBtn}>
          <Icon.play size={20} color={C.ink} />
        </View>
      </Card>

      <Text style={st.section}>Make your own</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 20 }} style={{ marginHorizontal: -20, paddingLeft: 20 }}>
        {FOCI.map(f => (
          <Chip key={f} label={f === 'mix' ? 'Full body' : FOCUS_LABEL[f]} on={focus === f} onPress={() => setFocus(f)} />
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
        {MINS.map(m => (
          <Pressable key={m} onPress={() => { tap(); setMins(m); }} style={[st.min, mins === m && st.minOn]}>
            <Text style={[st.minText, mins === m && { color: C.ink }]}>{m} min</Text>
          </Pressable>
        ))}
      </View>
      <Button title="Build session" kind="dark" onPress={openCustom} style={{ marginTop: 14 }} />
      {!isPro ? <Text style={st.proHint}>Part of Matlet Pro</Text> : null}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  hello: { fontFamily: F.serif, fontSize: 30, color: C.text },
  sub: { fontFamily: F.body, fontSize: 15, color: C.dim, marginTop: 4 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.claySoft, paddingHorizontal: 12, height: 36, borderRadius: 18 },
  streakNum: { fontFamily: F.semi, fontSize: 16, color: C.clayDeep },
  week: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 22, marginBottom: 18, paddingHorizontal: 4 },
  wl: { fontFamily: F.semi, fontSize: 12, color: C.faint },
  dot: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: C.sage },
  dotToday: { borderWidth: 2, borderColor: C.clay, backgroundColor: C.bg },
  hero: { padding: 20, borderRadius: 28 },
  heroFig: { backgroundColor: C.claySoft, borderRadius: 22, alignItems: 'center', justifyContent: 'center', height: 175, marginBottom: 16, overflow: 'hidden' },
  heroTitle: { fontFamily: F.serif, fontSize: 26, color: C.text, marginTop: 6 },
  heroMeta: { fontFamily: F.body, fontSize: 14.5, color: C.dim, marginTop: 4 },
  quick: { flexDirection: 'row', alignItems: 'center', marginTop: 14, backgroundColor: C.sageSoft, borderColor: C.sageSoft },
  quickTitle: { fontFamily: F.semi, fontSize: 17, color: C.text, marginTop: 4 },
  quickSub: { fontFamily: F.body, fontSize: 14, color: C.dim, marginTop: 2 },
  playBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.sage, alignItems: 'center', justifyContent: 'center' },
  section: { fontFamily: F.serif, fontSize: 22, color: C.text, marginTop: 30, marginBottom: 12 },
  min: { flex: 1, height: 42, borderRadius: 14, borderWidth: 1, borderColor: C.line, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  minOn: { backgroundColor: C.clay, borderColor: C.clay },
  minText: { fontFamily: F.medium, fontSize: 14, color: C.text },
  proHint: { fontFamily: F.body, fontSize: 13, color: C.faint, textAlign: 'center', marginTop: 8 },
});
