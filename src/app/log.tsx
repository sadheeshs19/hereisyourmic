import { router } from 'expo-router';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chevron, Lock } from '../components/icons';
import { Card, Eyebrow, PrimaryButton } from '../components/ui';
import { usePro } from '../lib/pro';
import { DAY, fmtDate, fmtTime, startOfDay } from '../lib/puppy';
import { LogEvent, LogKind, useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const NAMES: Record<LogKind, string> = { pee: 'Pee outside', poo: 'Poo outside', accident: 'Accident inside', meal: 'Meal', nap: 'Nap' };
const DOT: Record<LogKind, string> = { pee: C.sky, poo: C.moss, accident: C.warn, meal: C.faint, nap: C.faint };

export default function Log() {
  const insets = useSafeAreaInsets();
  const store = useStore();
  const { isPro } = usePro();
  const today = startOfDay(Date.now());
  const days = isPro ? 14 : 1;

  const groups: { day: number; items: LogEvent[] }[] = [];
  for (let i = 0; i < days; i++) {
    const day = today - i * DAY;
    const items = store.logs.filter(l => l.t >= day && l.t < day + DAY);
    if (items.length || i === 0) groups.push({ day, items });
  }

  const remove = (ev: LogEvent) =>
    Alert.alert('Remove this entry?', `${NAMES[ev.kind]} at ${fmtTime(ev.t)}`, [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => store.removeLog(ev.id) },
    ]);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[s.top, { paddingTop: insets.top + 8 }]}>
        <Pressable accessibilityLabel="Back" onPress={() => router.back()} hitSlop={10} style={s.back}>
          <Chevron dir="left" color={C.text} size={22} />
        </Pressable>
        <Text style={s.h}>Log</Text>
        <View style={s.back} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: insets.bottom + 30 }}>
        {groups.map(g => {
          const out = g.items.filter(i => i.kind === 'pee' || i.kind === 'poo').length;
          const acc = g.items.filter(i => i.kind === 'accident').length;
          return (
            <Card key={g.day}>
              <View style={s.rowBetween}>
                <Eyebrow>{g.day === today ? 'Today' : g.day === today - DAY ? 'Yesterday' : fmtDate(g.day)}</Eyebrow>
                <Text style={s.sum}>
                  {out} outside · {acc} {acc === 1 ? 'accident' : 'accidents'}
                </Text>
              </View>
              {g.items.length === 0 ? <Text style={s.empty}>Nothing logged yet.</Text> : null}
              {g.items.map(ev => (
                <Pressable key={ev.id} onLongPress={() => remove(ev)} style={s.item}>
                  <View style={[s.dot, { backgroundColor: DOT[ev.kind] }]} />
                  <Text style={s.name}>{NAMES[ev.kind]}</Text>
                  <Text style={s.time}>{fmtTime(ev.t)}</Text>
                </Pressable>
              ))}
            </Card>
          );
        })}
        <Text style={s.hint}>Press and hold an entry to remove it.</Text>
        {!isPro ? (
          <Card style={{ alignItems: 'center', gap: 10 }}>
            <Lock size={20} color={C.dim} />
            <Text style={[s.name, { textAlign: 'center' }]}>See the last 2 weeks and spot patterns in accidents.</Text>
            <PrimaryButton label="Unlock with Plus" onPress={() => router.push('/paywall')} style={{ alignSelf: 'stretch' }} />
          </Card>
        ) : null}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 6 },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  h: { fontFamily: F.serif, fontSize: 20, color: C.text },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  sum: { fontFamily: F.medium, fontSize: 13, color: C.dim },
  empty: { fontFamily: F.body, fontSize: 14, color: C.dim, paddingVertical: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line },
  dot: { width: 10, height: 10, borderRadius: 5 },
  name: { flex: 1, fontFamily: F.medium, fontSize: 15, color: C.text },
  time: { fontFamily: F.body, fontSize: 14, color: C.dim },
  hint: { fontFamily: F.body, fontSize: 12, color: C.faint, textAlign: 'center' },
});
