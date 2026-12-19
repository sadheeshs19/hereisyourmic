import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { TabHeader } from '../components/header';
import { Chevron, Lock } from '../components/icons';
import { Bar, Card, PlusBadge, Tick } from '../components/ui';
import { FREE_WEEKS, WEEKS } from '../lib/plan';
import { usePro } from '../lib/pro';
import { DAY, Profile, fmtDate, planWeek } from '../lib/puppy';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

export default function PlanTab({ profile }: { profile: Profile }) {
  const store = useStore();
  const { isPro } = usePro();
  const current = planWeek(profile);
  const [open, setOpen] = useState<number | null>(current);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <TabHeader eyebrow="Your 90-day plan" title="Week by week" sub="A few small steps each week. Tick them off as you go." />
      <View style={{ paddingHorizontal: 16, gap: 10 }}>
        {WEEKS.map(w => {
          const locked = w.n > FREE_WEEKS && !isPro;
          const doneN = w.tasks.filter((_, i) => store.done[`week:${w.n}:${i}`]).length;
          const isOpen = open === w.n;
          const start = profile.home + (w.n - 1) * 7 * DAY;
          const when = w.n === 0 ? 'Before day 1' : `${fmtDate(start)} to ${fmtDate(start + 6 * DAY)}`;
          return (
            <Card key={w.n} style={[w.n === current && { borderColor: C.accent, borderWidth: 1.5 }, { padding: 0 }]}>
              <Pressable
                onPress={() => (locked ? router.push('/paywall') : setOpen(isOpen ? null : w.n))}
                style={s.head}
              >
                <View style={[s.num, w.n === current && { backgroundColor: C.accent }, doneN === w.tasks.length && { backgroundColor: C.moss }]}>
                  <Text style={[s.numText, (w.n === current || doneN === w.tasks.length) && { color: C.onAccent }]}>{w.n === 0 ? '0' : w.n}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.title}>{w.title}</Text>
                  <Text style={s.when}>
                    {w.n === current ? 'This week · ' : ''}
                    {when}
                  </Text>
                </View>
                {locked ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <PlusBadge />
                    <Lock size={16} color={C.faint} />
                  </View>
                ) : (
                  <Chevron dir={isOpen ? 'down' : 'right'} color={C.faint} />
                )}
              </Pressable>
              {!locked ? (
                <View style={{ paddingHorizontal: 16, paddingBottom: isOpen ? 16 : 12 }}>
                  <Bar value={doneN / w.tasks.length} color={doneN === w.tasks.length ? C.moss : C.accent} />
                </View>
              ) : null}
              {isOpen && !locked ? (
                <View style={s.body}>
                  <Text style={s.goal}>{w.goal}</Text>
                  {w.tasks.map((t, i) => (
                    <Tick key={i} on={!!store.done[`week:${w.n}:${i}`]} onPress={() => store.toggleDone(`week:${w.n}:${i}`)} label={t} />
                  ))}
                  <View style={s.tip}>
                    <Text style={s.tipText}>{w.tip}</Text>
                  </View>
                </View>
              ) : null}
            </Card>
          );
        })}
        {!isPro ? (
          <Pressable onPress={() => router.push('/paywall')}>
            <Card style={{ backgroundColor: C.accentSoft, borderColor: C.accentSoft }}>
              <Text style={s.title}>Unlock all 13 weeks</Text>
              <Text style={[s.when, { color: C.text }]}>Plus potty and vaccine reminders, and the full socialising checklist.</Text>
            </Card>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  num: { width: 36, height: 36, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: F.semi, fontSize: 15, color: C.text },
  title: { fontFamily: F.serif, fontSize: 19, color: C.text },
  when: { fontFamily: F.body, fontSize: 13, color: C.dim, marginTop: 2 },
  body: { paddingHorizontal: 16, paddingBottom: 16 },
  goal: { fontFamily: F.medium, fontSize: 15, lineHeight: 21, color: C.text, marginBottom: 4 },
  tip: { backgroundColor: C.surface2, borderRadius: 14, padding: 14, marginTop: 8 },
  tipText: { fontFamily: F.serifItalic, fontSize: 15, lineHeight: 22, color: C.text },
});
