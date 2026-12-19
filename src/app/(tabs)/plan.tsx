import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../components/icons';
import { Card } from '../../components/ui';
import { usePro } from '../../lib/pro';
import { FREE_DAYS, PLAN } from '../../lib/session';
import { useStore } from '../../lib/store';
import { C, F } from '../../lib/theme';

export default function Plan() {
  const insets = useSafeAreaInsets();
  const { state, nextPlanDay } = useStore();
  const { isPro } = usePro();
  const done = state.planDone.length;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 40 }}>
      <Text style={st.title}>Your 28 days</Text>
      <Text style={st.sub}>{state.profile.minutes} minutes a day. Do them in order, at your pace.</Text>
      <View style={st.bar}>
        <View style={[st.barFill, { width: `${(done / 28) * 100}%` }]} />
      </View>
      <Text style={st.count}>{done} of 28 done</Text>
      {[0, 1, 2, 3].map(w => (
        <View key={w} style={{ marginTop: 18 }}>
          <Text style={st.week}>Week {w + 1}</Text>
          {PLAN.slice(w * 7, w * 7 + 7).map(d => {
            const isDone = state.planDone.includes(d.day);
            const lock = !isPro && d.day > FREE_DAYS;
            const cur = d.day === nextPlanDay;
            return (
              <Card
                key={d.day}
                style={[st.row, cur && { borderColor: C.clay, borderWidth: 1.5 }]}
                onPress={() =>
                  lock
                    ? router.push({ pathname: '/paywall', params: { from: 'plan' } })
                    : router.push({ pathname: '/session', params: { key: `plan-${d.day}` } })
                }
              >
                <View style={[st.num, isDone && { backgroundColor: C.sage }]}>
                  {isDone ? <Icon.check size={16} color={C.ink} /> : <Text style={st.numText}>{d.day}</Text>}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={st.dayTitle}>{d.title}</Text>
                  <Text style={st.dayNote}>{d.note}</Text>
                </View>
                {lock ? <Icon.lock size={18} color={C.faint} /> : cur ? <Text style={st.up}>Up next</Text> : null}
              </Card>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  title: { fontFamily: F.serif, fontSize: 30, color: C.text },
  sub: { fontFamily: F.body, fontSize: 15, color: C.dim, marginTop: 4 },
  bar: { height: 8, borderRadius: 4, backgroundColor: C.soft, marginTop: 18, overflow: 'hidden' },
  barFill: { height: 8, backgroundColor: C.sage },
  count: { fontFamily: F.medium, fontSize: 13, color: C.dim, marginTop: 6 },
  week: { fontFamily: F.semi, fontSize: 12, letterSpacing: 1.4, color: C.faint, textTransform: 'uppercase', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, marginBottom: 8, borderRadius: 20 },
  num: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.claySoft, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: F.semi, fontSize: 15, color: C.clayDeep },
  dayTitle: { fontFamily: F.semi, fontSize: 16, color: C.text },
  dayNote: { fontFamily: F.body, fontSize: 13.5, color: C.dim, marginTop: 2 },
  up: { fontFamily: F.semi, fontSize: 12, color: C.clay },
});
