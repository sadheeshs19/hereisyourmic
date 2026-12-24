import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bloom } from '../Bloom';
import { pastBlooms } from '../garden';
import { Icon } from '../icons';
import { usePurchases } from '../purchases';
import { addDays, bleeding, cycleInfo, dayKey, fromKey, useStore, type Flow, type State } from '../store';
import { FONTS } from '../theme';
import { Body, Card, Chip, Label, Scale, tap, useTheme } from '../ui';

const FLOWS: [Flow, string][] = [
  ['none', 'None'],
  ['spotting', 'Spotting'],
  ['light', 'Light'],
  ['medium', 'Medium'],
  ['heavy', 'Heavy'],
];

export const SYMPTOMS = ['Cramps', 'Bloating', 'Cravings', 'Breakouts', 'Hair changes', 'Headache', 'Tired', 'Anxious', 'Low mood', 'Sore breasts', 'Poor sleep', 'Feeling good'];

const FREE_DAYS = 7;

function avg(list: number[]) {
  return list.length ? list.reduce((a, b) => a + b, 0) / list.length : null;
}

// Plain patterns from the user's own logs over the last 30 days.
function insights(s: State) {
  const today = dayKey();
  const days = Array.from({ length: 30 }, (_, i) => addDays(today, -i));
  const logged = days.filter((d) => s.logs[d]);
  const out: string[] = [];
  if (logged.length < 5) return out;

  const energyWith = avg(logged.filter((d) => (s.done[d] ?? []).includes('move') && s.logs[d].energy).map((d) => s.logs[d].energy!));
  const energyWithout = avg(logged.filter((d) => !(s.done[d] ?? []).includes('move') && s.logs[d].energy).map((d) => s.logs[d].energy!));
  if (energyWith !== null && energyWithout !== null && Math.abs(energyWith - energyWithout) >= 0.4) {
    out.push(
      energyWith > energyWithout
        ? `Your energy was ${energyWith.toFixed(1)} on days you moved, and ${energyWithout.toFixed(1)} on days you didn\u2019t.`
        : `Your energy was a little lower on days you moved (${energyWith.toFixed(1)} vs ${energyWithout.toFixed(1)}). Easier options are there on tired days.`,
    );
  }

  const moodGoodSleep = avg(logged.filter((d) => (s.logs[d].sleep ?? 0) >= 4 && s.logs[d].mood).map((d) => s.logs[d].mood!));
  const moodPoorSleep = avg(logged.filter((d) => (s.logs[d].sleep ?? 5) <= 2 && s.logs[d].mood).map((d) => s.logs[d].mood!));
  if (moodGoodSleep !== null && moodPoorSleep !== null && moodGoodSleep - moodPoorSleep >= 0.4) {
    out.push(`After good sleep your mood averaged ${moodGoodSleep.toFixed(1)}, after poor sleep ${moodPoorSleep.toFixed(1)}.`);
  }

  const counts: Record<string, number> = {};
  logged.forEach((d) => s.logs[d].symptoms.forEach((x) => (counts[x] = (counts[x] ?? 0) + 1)));
  const top = Object.entries(counts)
    .filter(([k]) => k !== 'Feeling good')
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  if (top.length) out.push(`Most logged this month: ${top.map(([k, n]) => `${k.toLowerCase()} (${n})`).join(', ')}.`);

  const good = counts['Feeling good'] ?? 0;
  if (good) out.push(`You felt good on ${good} of the ${logged.length} days you logged.`);
  return out;
}

export function Log({ openPaywall }: { openPaywall: (reason?: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, setLog } = useStore();
  const { isPremium } = usePurchases();
  const today = dayKey();
  const [day, setDay] = useState(today);
  const stripRef = useRef<ScrollViewInstance>(null);
  const log = s.logs[day] ?? { symptoms: [] };
  const cycle = cycleInfo(s, today);
  const strip = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(today, -13 + i)), [today]);
  const past = useMemo(() => pastBlooms(s, today), [s, today]);
  const notes = useMemo(() => (isPremium ? insights(s) : []), [isPremium, s]);

  const toggleSymptom = (x: string) => {
    const has = log.symptoms.includes(x);
    setLog(day, { symptoms: has ? log.symptoms.filter((y) => y !== x) : [...log.symptoms, x] });
  };

  const label = day === today ? 'Today' : day === addDays(today, -1) ? 'Yesterday' : fromKey(day).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });

  return (
    <ScrollView style={{ backgroundColor: t.paper }} contentContainerStyle={{ paddingTop: inset.top + 18, paddingHorizontal: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Text accessibilityRole="header" style={{ fontFamily: FONTS.display, fontSize: 30, lineHeight: 38, color: t.ink }}>{label === 'Today' ? 'How was today?' : label}</Text>

      <ScrollView
        ref={stripRef}
        onContentSizeChange={() => stripRef.current?.scrollToEnd({ animated: false })}
        horizontal
        showsHorizontalScrollIndicator={false} style={{ marginTop: 14, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {strip.map((d) => {
          const on = d === day;
          const old = -Math.round((fromKey(d).getTime() - fromKey(today).getTime()) / 86_400_000) >= FREE_DAYS;
          const lockedDay = old && !isPremium;
          const f = s.logs[d]?.flow;
          return (
            <Pressable
              key={d}
              onPress={() => {
                tap();
                if (lockedDay) openPaywall('See and edit your full history');
                else setDay(d);
              }}
              style={[styles.day, { borderColor: on ? t.ink : t.line, backgroundColor: on ? t.ink : t.card, opacity: lockedDay ? 0.5 : 1 }]}
            >
              <Text style={{ fontFamily: FONTS.medium, fontSize: 12, color: on ? t.paper : t.faint }}>{fromKey(d).toLocaleDateString(undefined, { weekday: 'narrow' })}</Text>
              <Text style={{ fontFamily: FONTS.bold, fontSize: 16, color: on ? t.paper : t.ink, marginTop: 2 }}>{fromKey(d).getDate()}</Text>
              <View style={[styles.mini, { backgroundColor: bleeding(f) ? t.petalPeriod : s.logs[d] ? t.petalTended : 'transparent' }]} />
            </Pressable>
          );
        })}
      </ScrollView>

      <Card style={{ marginTop: 18 }}>
        <Label style={{ marginBottom: 10 }}>Period</Label>
        <View style={styles.chips}>
          {FLOWS.map(([f, name]) => (
            <Chip key={f} title={name} on={(log.flow ?? 'none') === f && log.flow !== undefined} color={f === 'none' ? t.ink : t.blood} onPress={() => setLog(day, { flow: f })} />
          ))}
        </View>
      </Card>

      <Card style={{ marginTop: 12 }}>
        <Label style={{ marginBottom: 12 }}>Energy</Label>
        <Scale value={log.energy} onChange={(n) => setLog(day, { energy: n })} low="Drained" high="Full of energy" />
        <Label style={{ marginTop: 20, marginBottom: 12 }}>Mood</Label>
        <Scale value={log.mood} onChange={(n) => setLog(day, { mood: n })} low="Low" high="Great" />
        <Label style={{ marginTop: 20, marginBottom: 12 }}>Last night’s sleep</Label>
        <Scale value={log.sleep} onChange={(n) => setLog(day, { sleep: n })} low="Poor" high="Deep" />
      </Card>

      <Card style={{ marginTop: 12 }}>
        <Label style={{ marginBottom: 10 }}>Anything else?</Label>
        <View style={styles.chips}>
          {SYMPTOMS.map((x) => (
            <Chip key={x} title={x} on={log.symptoms.includes(x)} onPress={() => toggleSymptom(x)} />
          ))}
        </View>
        <TextInput
          value={log.note ?? ''}
          onChangeText={(v) => setLog(day, { note: v })}
          placeholder="A note for yourself (optional)"
          placeholderTextColor={t.faint}
          multiline
          style={[styles.note, { borderColor: t.line, color: t.ink, fontFamily: FONTS.body }]}
        />
      </Card>

      <Text accessibilityRole="header" style={[styles.h2, { color: t.ink }]}>Your garden</Text>
      <Card>
        {cycle.day ? (
          <>
            <Text style={{ fontFamily: FONTS.display, fontSize: 24, lineHeight: 31, color: t.ink }}>
              {cycle.estimated ? 'About day ' : 'Day '}
              {cycle.day}
            </Text>
            <Body style={{ fontSize: 14, marginTop: 4 }}>
              {cycle.estimated
                ? 'Based on what you told us when you joined. Log the days you bleed for a real record.'
                : `Since your period started on ${fromKey(cycle.lastStart!).toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}.`}
            </Body>
            {cycle.lengths.length ? (
              <Body style={{ fontSize: 14, marginTop: 8 }}>
                Your last {cycle.lengths.length === 1 ? 'cycle was' : `${cycle.lengths.length} cycles averaged`} {cycle.average} days
                {cycle.lengths.length > 1 ? ` (${cycle.lengths.slice(-4).join(', ')})` : ''}.
              </Body>
            ) : null}
            {cycle.day > 90 ? (
              <Body style={{ fontSize: 14, marginTop: 8, color: t.blood }}>It has been over three months since your last logged period. It is a good idea to mention this to your doctor.</Body>
            ) : null}
          </>
        ) : (
          <Body style={{ fontSize: 14 }}>Log the days you bleed above. Each cycle becomes a flower here, and a record you can take to your doctor.</Body>
        )}
        {past.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 16, marginHorizontal: -18 }} contentContainerStyle={{ paddingHorizontal: 18, gap: 12 }}>
            {past.map((b) => (
              <View key={b.start} style={[styles.past, { backgroundColor: t.hero }]}>
                <Bloom petals={b.petals} size={92} label={`A finished flower with ${b.days} petals`} />
                <Text style={{ fontFamily: FONTS.bold, fontSize: 14, color: t.ink, marginTop: 6 }}>{b.days} days</Text>
                <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.soft }}>from {fromKey(b.start).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</Text>
              </View>
            ))}
          </ScrollView>
        ) : null}
        <Body style={{ fontSize: 13, lineHeight: 18, marginTop: 12, color: t.faint }}>Ovella does not predict periods or fertile days, and is not a form of contraception.</Body>
      </Card>

      <Text accessibilityRole="header" style={[styles.h2, { color: t.ink }]}>Your patterns</Text>
      {isPremium ? (
        <Card>
          {notes.length ? (
            notes.map((n) => (
              <Body key={n} style={{ fontSize: 14, marginBottom: 8 }}>
                {'\u2022'}  {n}
              </Body>
            ))
          ) : (
            <Body style={{ fontSize: 14 }}>Log on 5 days or more and your patterns will show here.</Body>
          )}
          <Body style={{ fontSize: 13, marginTop: 6, color: t.faint }}>Patterns from your own logs, not medical advice.</Body>
        </Card>
      ) : (
        <Pressable onPress={() => openPaywall('See patterns in how you feel')}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name="lock" size={20} color={t.accent} />
              <Text style={{ fontFamily: FONTS.bold, fontSize: 17, color: t.ink }}>What your good days share</Text>
            </View>
            <Body style={{ fontSize: 14, marginTop: 4 }}>Ovella Plus sets your logs next to your sleep and movement, so you can see what tends to go together.</Body>
          </Card>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  day: { width: 46, paddingVertical: 8, borderRadius: 16, borderWidth: 1, alignItems: 'center' },
  h2: { fontFamily: FONTS.display, fontSize: 22, lineHeight: 29, marginTop: 30, marginBottom: 12 },
  past: { borderRadius: 22, paddingVertical: 14, width: 124, alignItems: 'center' },
  mini: { width: 6, height: 6, borderRadius: 3, marginTop: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  note: { borderWidth: 1, borderRadius: 14, padding: 12, marginTop: 14, minHeight: 70, fontSize: 15, textAlignVertical: 'top' },
});
