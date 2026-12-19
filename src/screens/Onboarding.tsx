import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MEAL_BY_ID } from '../data/meals';
import { scheduleDailyReminder, timeLabel } from '../reminders';
import { addDays, dayKey, useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Button, Choice, Display, Label, useTheme } from '../ui';
import { DIETS, LEVELS } from './Me';

const GOALS = [
  ['Steadier energy', 'Fewer afternoon crashes'],
  ['Fewer cravings', 'Feel full and in control'],
  ['Understand my cycle', 'Keep a clear record'],
  ['Feel at home in my body', 'Weight, skin and hair worries'],
  ['A calmer mood', 'Less stress, better sleep'],
  ['Simple, healthy meals', 'Without overthinking food'],
];
const CYCLES = ['Fairly regular', 'Irregular', 'Very far apart', 'I\u2019m not sure'];
const LAST: [string, number | null][] = [
  ['This week', 3],
  ['1 to 2 weeks ago', 10],
  ['3 to 4 weeks ago', 24],
  ['Longer ago', 45],
  ['I don\u2019t remember', null],
];
const TIMES = [
  [7, 0],
  [8, 0],
  [12, 0],
  [18, 0],
] as const;

export function Onboarding({ onDone }: { onDone: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, update } = useStore();
  const [step, setStep] = useState(0);
  const [last, setLast] = useState<string>('');
  const [time, setTime] = useState<[number, number]>([8, 0]);
  const fade = useRef(new Animated.Value(1)).current;

  const go = (n: number) => {
    Animated.timing(fade, { toValue: 0, duration: 140, useNativeDriver: true }).start(() => {
      setStep(n);
      Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    });
  };

  const total = 7;
  const sample = MEAL_BY_ID['b-yogurt'];
  let body: React.ReactNode = null;
  let cta: React.ReactNode = null;

  if (step === 0) {
    body = (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text style={{ fontFamily: FONTS.displayBold, fontSize: 64, color: t.ink, letterSpacing: -2 }}>Ovella</Text>
        <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 24, color: t.soft, marginTop: 4, lineHeight: 31 }}>
          A gentle daily plan,{'\n'}made for life with PCOS.
        </Text>
        <View style={[styles.preview, { backgroundColor: t.card, borderColor: t.line }]}>
          <Label>Today’s breakfast</Label>
          <Text style={{ fontFamily: FONTS.display, fontSize: 24, color: t.ink, marginTop: 8 }}>{sample.name}</Text>
          <Body style={{ marginTop: 6, fontSize: 15 }}>{sample.why}</Body>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            {['Meals', 'Movement', 'Check-in'].map((x) => (
              <View key={x} style={[styles.tag, { borderColor: t.line }]}>
                <Text style={{ fontFamily: FONTS.medium, fontSize: 12, color: t.soft }}>{x}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
    cta = <Button title="Make my plan" onPress={() => go(1)} />;
  } else if (step === 1) {
    body = (
      <>
        <Display>What would help most?</Display>
        <Body style={{ marginTop: 8, marginBottom: 22 }}>Pick as many as you like.</Body>
        {GOALS.map(([g, sub]) => {
          const on = s.goals.includes(g);
          return <Choice key={g} title={g} sub={sub} selected={on} onPress={() => update({ goals: on ? s.goals.filter((x) => x !== g) : [...s.goals, g] })} />;
        })}
      </>
    );
    cta = <Button title="Continue" disabled={!s.goals.length} onPress={() => go(2)} />;
  } else if (step === 2) {
    body = (
      <>
        <Display>How do you eat?</Display>
        <Body style={{ marginTop: 8, marginBottom: 22 }}>Your meals will fit this. You can change it later.</Body>
        {DIETS.map(([d, name]) => (
          <Choice key={d} title={name} selected={s.diet === d} onPress={() => update({ diet: d })} />
        ))}
      </>
    );
    cta = <Button title="Continue" onPress={() => go(3)} />;
  } else if (step === 3) {
    body = (
      <>
        <Display>How much do you move now?</Display>
        <Body style={{ marginTop: 8, marginBottom: 22 }}>We start where you are. Gentle is perfectly fine.</Body>
        {LEVELS.map(([n, name, sub]) => (
          <Choice key={n} title={name} sub={sub} selected={s.level === n} onPress={() => update({ level: n })} />
        ))}
      </>
    );
    cta = <Button title="Continue" onPress={() => go(4)} />;
  } else if (step === 4) {
    body = (
      <>
        <Display>About your cycle</Display>
        <Body style={{ marginTop: 8, marginBottom: 16 }}>How are your periods usually?</Body>
        {CYCLES.map((c) => (
          <Choice key={c} title={c} selected={s.cycleType === c} onPress={() => update({ cycleType: c })} />
        ))}
        <Body style={{ marginTop: 14, marginBottom: 16 }}>When did your last one start?</Body>
        {LAST.map(([l]) => (
          <Choice key={l} title={l} selected={last === l} onPress={() => setLast(l)} />
        ))}
      </>
    );
    cta = (
      <Button
        title="Continue"
        disabled={!s.cycleType || !last}
        onPress={() => {
          const ago = LAST.find(([l]) => l === last)?.[1] ?? null;
          update({ lastStartGuess: ago === null ? '' : addDays(dayKey(), -ago) });
          go(5);
        }}
      />
    );
  } else if (step === 5) {
    body = (
      <>
        <Display>A quick, honest note</Display>
        <Body style={{ marginTop: 14 }}>Ovella is a wellness app. It helps with everyday habits like meals, movement, sleep and keeping a record of how you feel.</Body>
        <Body style={{ marginTop: 12 }}>It does not diagnose or treat PCOS or any other condition, and it does not replace your doctor.</Body>
        <Body style={{ marginTop: 12 }}>Please check with a doctor before big changes to your diet or exercise, and before taking any supplement. If something feels wrong, get medical help.</Body>
      </>
    );
    cta = <Button title="I understand" onPress={() => go(6)} />;
  } else if (step === 6) {
    body = (
      <>
        <Display>When should your plan arrive?</Display>
        <Body style={{ marginTop: 8, marginBottom: 22 }}>One gentle nudge a day. No spam.</Body>
        <View style={styles.times}>
          {TIMES.map(([h, m]) => (
            <View key={`${h}${m}`} style={{ width: '48%' }}>
              <Choice title={timeLabel(h, m)} selected={time[0] === h && time[1] === m} onPress={() => setTime([h, m])} />
            </View>
          ))}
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
            go(7);
          }}
        />
        <Button title="Not now" kind="ghost" style={{ marginTop: 4 }} onPress={() => go(7)} />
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
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: 22, paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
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
  const diet = DIETS.find(([d]) => d === s.diet)?.[1] ?? '';
  const lines = [`Meals: ${diet.toLowerCase()}`, `Movement: ${LEVELS.find(([n]) => n === s.level)?.[1].toLowerCase()}`, `Focus: ${s.goals[0]?.toLowerCase() ?? 'feeling better'}`];
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <Text style={{ fontFamily: FONTS.displayBold, fontSize: 72, color: t.ink }}>{pct}%</Text>
      <Display style={{ marginTop: 4 }}>Making your plan</Display>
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
  tag: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  times: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
});
