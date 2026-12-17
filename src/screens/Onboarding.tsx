import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CATEGORIES, WORD_BY_ID } from '../data';
import { scheduleDailyReminder, timeLabel } from '../reminders';
import { useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Button, Choice, Display, Label, useTheme } from '../ui';

const GOALS = [
  ['Speak with more confidence', 'Find the right word when it counts'],
  ['Do better at work', 'Sharper emails, meetings and interviews'],
  ['Read and write better', 'Understand more, say it better'],
  ['Get ready for an exam', 'IELTS, TOEFL, SAT, GRE and more'],
  ['I just love words', 'Collect rare and beautiful ones'],
];
const LEVELS = [
  ['I know the basics', 'Start me with useful everyday words'],
  ['I am pretty good', 'Mix in some harder words'],
  ['I am a word nerd', 'Challenge me'],
];
const DAILY = [
  [5, 'Easy', 'About 1 minute a day'],
  [10, 'Steady', 'About 2 minutes a day'],
  [15, 'Serious', 'About 3 minutes a day'],
  [20, 'Intense', 'About 4 minutes a day'],
] as const;
const TIMES = [
  [8, 0],
  [9, 0],
  [12, 30],
  [18, 0],
  [21, 0],
] as const;

export function Onboarding({ onDone }: { onDone: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, update } = useStore();
  const [step, setStep] = useState(0);
  const [time, setTime] = useState<[number, number]>([9, 0]);
  const fade = useRef(new Animated.Value(1)).current;

  const go = (n: number) => {
    Animated.timing(fade, { toValue: 0, duration: 140, useNativeDriver: true }).start(() => {
      setStep(n);
      Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    });
  };

  const total = 6;
  const sample = WORD_BY_ID['beautiful:serendipity'];

  let body: React.ReactNode = null;
  let cta: React.ReactNode = null;

  if (step === 0) {
    body = (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text style={{ fontFamily: FONTS.displayBold, fontSize: 64, color: t.ink, letterSpacing: -2 }}>Lexora</Text>
        <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 24, color: t.soft, marginTop: 4 }}>A few new words a day.{'\n'}Say exactly what you mean.</Text>
        <View style={[styles.preview, { backgroundColor: t.card, borderColor: t.line }]}>
          <Label>{sample.pos}</Label>
          <Text style={{ fontFamily: FONTS.display, fontSize: 36, color: t.ink, marginTop: 8 }}>{sample.word}</Text>
          <Text style={{ fontFamily: FONTS.medium, color: t.accent, marginTop: 2 }}>{sample.say}</Text>
          <Body style={{ marginTop: 12 }}>{sample.meaning}</Body>
        </View>
      </View>
    );
    cta = <Button title="Get started" onPress={() => go(1)} />;
  } else if (step === 1) {
    body = (
      <>
        <Display>What brings you here?</Display>
        <Body style={{ marginTop: 8, marginBottom: 22 }}>We will pick words that fit your goal.</Body>
        {GOALS.map(([g, sub]) => (
          <Choice key={g} title={g} sub={sub} selected={s.goal === g} onPress={() => update({ goal: g })} />
        ))}
      </>
    );
    cta = <Button title="Continue" disabled={!s.goal} onPress={() => go(2)} />;
  } else if (step === 2) {
    body = (
      <>
        <Display>How is your vocabulary today?</Display>
        <Body style={{ marginTop: 8, marginBottom: 22 }}>Be honest. You can change this any time.</Body>
        {LEVELS.map(([l, sub]) => (
          <Choice key={l} title={l} sub={sub} selected={s.level === l} onPress={() => update({ level: l })} />
        ))}
      </>
    );
    cta = <Button title="Continue" disabled={!s.level} onPress={() => go(3)} />;
  } else if (step === 3) {
    body = (
      <>
        <Display>How many new words a day?</Display>
        <Body style={{ marginTop: 8, marginBottom: 22 }}>Small and steady wins. Most people pick 10.</Body>
        {DAILY.map(([n, name, sub]) => (
          <Choice key={n} title={`${n} words \u00B7 ${name}`} sub={sub} selected={s.dailyGoal === n} onPress={() => update({ dailyGoal: n })} />
        ))}
      </>
    );
    cta = <Button title="Continue" onPress={() => go(4)} />;
  } else if (step === 4) {
    body = (
      <>
        <Display>Pick your topics</Display>
        <Body style={{ marginTop: 8, marginBottom: 22 }}>Choose as many as you like.</Body>
        {CATEGORIES.map((c) => {
          const on = s.categories.includes(c.id);
          return (
            <Choice
              key={c.id}
              title={c.title}
              sub={c.blurb}
              selected={on}
              right={c.free ? 'FREE' : undefined}
              onPress={() => update({ categories: on ? s.categories.filter((x) => x !== c.id) : [...s.categories, c.id] })}
            />
          );
        })}
      </>
    );
    cta = <Button title="Continue" disabled={s.categories.length === 0} onPress={() => go(5)} />;
  } else if (step === 5) {
    body = (
      <>
        <Display>When should we remind you?</Display>
        <Body style={{ marginTop: 8, marginBottom: 22 }}>People who set a reminder are far more likely to keep their streak.</Body>
        <View style={styles.times}>
          {TIMES.map(([h, m]) => {
            const on = time[0] === h && time[1] === m;
            return (
              <View key={`${h}${m}`} style={{ width: '48%' }}>
                <Choice title={timeLabel(h, m)} selected={on} onPress={() => setTime([h, m])} />
              </View>
            );
          })}
        </View>
      </>
    );
    cta = (
      <>
        <Button
          title="Remind me"
          onPress={async () => {
            const ok = await scheduleDailyReminder(time[0], time[1]);
            update({ reminderOn: ok, reminderHour: time[0], reminderMinute: time[1] });
            go(6);
          }}
        />
        <Button title="Not now" kind="ghost" style={{ marginTop: 4 }} onPress={() => go(6)} />
      </>
    );
  } else {
    body = <Building onDone={onDone} />;
  }

  return (
    <View style={[styles.wrap, { backgroundColor: t.paper, paddingTop: inset.top + 12, paddingBottom: inset.bottom + 16 }]}>
      {step > 0 && step < total ? (
        <View style={[styles.bar, { backgroundColor: t.line }]}>
          <View style={{ width: `${(step / total) * 100}%`, height: '100%', backgroundColor: t.accent, borderRadius: 3 }} />
        </View>
      ) : null}
      <Animated.View style={{ flex: 1, opacity: fade }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: 22 }} showsVerticalScrollIndicator={false}>
          {body}
        </ScrollView>
      </Animated.View>
      <View>{cta}</View>
    </View>
  );
}

function Building({ onDone }: { onDone: () => void }) {
  const t = useTheme();
  const { s } = useStore();
  const p = useRef(new Animated.Value(0)).current;
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const id = p.addListener(({ value }) => setPct(Math.round(value * 100)));
    Animated.timing(p, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start(() => setTimeout(onDone, 350));
    return () => p.removeListener(id);
  }, [p, onDone]);
  const lines = [`Goal: ${s.goal.toLowerCase()}`, `${s.dailyGoal} words a day`, `${s.categories.length} topic${s.categories.length === 1 ? '' : 's'} picked`];
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <Text style={{ fontFamily: FONTS.displayBold, fontSize: 72, color: t.ink }}>{pct}%</Text>
      <Display style={{ marginTop: 4 }}>Building your word plan</Display>
      <View style={[styles.bar, { backgroundColor: t.line, marginTop: 24 }]}>
        <Animated.View style={{ height: '100%', borderRadius: 3, backgroundColor: t.accent, width: p.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
      </View>
      <View style={{ marginTop: 28 }}>
        {lines.map((l, i) => (
          <Body key={l} style={{ marginBottom: 8, opacity: pct > (i + 1) * 28 ? 1 : 0.25 }}>
            {'\u2713'}  {l}
          </Body>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 22 },
  bar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  preview: { marginTop: 36, padding: 22, borderRadius: 24, borderWidth: 1, transform: [{ rotate: '-1.5deg' }] },
  times: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
});
