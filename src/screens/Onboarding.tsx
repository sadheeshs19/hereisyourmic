import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bloom } from '../Bloom';
import type { Petal } from '../garden';
import { Icon, type IconName } from '../icons';
import { planFor } from '../plan';
import { usePurchases } from '../purchases';
import { CYCLES, GOALS, HARD, LAST } from '../quiz';
import { scheduleDailyReminder, timeLabel } from '../reminders';
import { addDays, dayKey, daysBetween, useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Button, Card, Choice, Display, tap, useReduceMotion, useTheme } from '../ui';
import { DIETS, LEVELS } from './Me';

const TIMES = [
  [7, 0],
  [8, 0],
  [12, 0],
  [18, 0],
] as const;

const WELCOME: Petal[] = Array.from({ length: 29 }, (_, i) => (i < 5 ? 'period' : i % 3 === 1 ? 'quiet' : 'tended'));
const QUESTIONS = 9; // steps 1 to 9; the reveal is step 10

export function Onboarding({ onDone }: { onDone: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const still = useReduceMotion();
  const { s, update } = useStore();
  const [step, setStep] = useState(0);
  const [last, setLast] = useState('');
  const [time, setTime] = useState<[number, number]>([8, 0]);
  const fade = useRef(new Animated.Value(1)).current;
  const scroll = useRef<ScrollViewInstance>(null);

  const go = (n: number) => {
    const swap = () => {
      setStep(n);
      scroll.current?.scrollTo({ y: 0, animated: false });
    };
    if (still) return swap();
    Animated.timing(fade, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => {
      swap();
      Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    });
  };
  const next = () => go(step + 1);

  if (step > QUESTIONS) return <Reveal onDone={onDone} />;

  let body: ReactNode = null;
  let cta: ReactNode = <Button title="Continue" onPress={next} />;
  const ask = (title: string, sub: string) => (
    <>
      <Display>{title}</Display>
      <Body style={{ marginTop: 8, marginBottom: 20 }}>{sub}</Body>
    </>
  );

  if (step === 0) {
    body = (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View style={{ alignItems: 'center', marginBottom: 30 }}>
          <Bloom petals={WELCOME} size={250} label="A flower made of peach and rose petals" />
        </View>
        <Text accessibilityRole="header" style={{ fontFamily: FONTS.display, fontSize: 38, lineHeight: 46, color: t.ink }}>
          Hi, I’m Ovella.
        </Text>
        <Body style={{ fontSize: 18, lineHeight: 26, color: t.ink, marginTop: 10 }}>A small daily plan for life with PCOS, from someone who’s on your side.</Body>
      </View>
    );
    cta = (
      <>
        <Button title="Make my plan" onPress={next} />
        <Text style={{ fontFamily: FONTS.medium, fontSize: 14, color: t.soft, textAlign: 'center', marginTop: 12 }}>Two minutes. No account. Stays on your phone.</Text>
      </>
    );
  } else if (step === 1) {
    body = (
      <>
        {ask('What should I call you?', 'A first name or a nickname. Or skip it.')}
        <TextInput
          value={s.name}
          onChangeText={(v) => update({ name: v.slice(0, 24) })}
          placeholder="Your name"
          placeholderTextColor={t.faint}
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="done"
          style={[styles.input, { borderColor: t.line, color: t.ink, backgroundColor: t.card }]}
        />
      </>
    );
    cta = <Button title={s.name.trim() ? 'Continue' : 'Skip'} onPress={next} />;
  } else if (step === 2) {
    body = (
      <>
        {ask('What would feel good right now?', 'Pick as many as you like.')}
        {GOALS.map(([g, sub]) => {
          const on = s.goals.includes(g);
          return <Choice key={g} multi title={g} sub={sub} selected={on} onPress={() => update({ goals: on ? s.goals.filter((x) => x !== g) : [...s.goals, g] })} />;
        })}
      </>
    );
    cta = <Button title="Continue" disabled={!s.goals.length} onPress={next} />;
  } else if (step === 3) {
    body = (
      <>
        {ask('What makes it hard?', 'No wrong answer. It helps me size your days.')}
        {HARD.map(([id, name, sub]) => (
          <Choice key={id} title={name} sub={s.hard === id ? sub : undefined} selected={s.hard === id} onPress={() => update({ hard: id })} />
        ))}
      </>
    );
    cta = <Button title="Continue" disabled={!s.hard} onPress={next} />;
  } else if (step === 4) {
    body = (
      <>
        {ask('How do you eat?', 'Every meal will fit this. You can change it later.')}
        {DIETS.map(([d, name]) => (
          <Choice key={d} title={name} selected={s.diet === d} onPress={() => update({ diet: d })} />
        ))}
      </>
    );
  } else if (step === 5) {
    body = (
      <>
        {ask('How much do you move now?', 'We start where you are. Gentle is a real answer.')}
        {LEVELS.map(([n, name, sub]) => (
          <Choice key={n} title={name} sub={sub} selected={s.level === n} onPress={() => update({ level: n })} />
        ))}
      </>
    );
  } else if (step === 6) {
    body = (
      <>
        {ask('How are your periods, usually?', 'Whatever they do, your garden can hold it.')}
        {CYCLES.map((c) => (
          <Choice key={c} title={c} selected={s.cycleType === c} onPress={() => update({ cycleType: c })} />
        ))}
      </>
    );
    cta = <Button title="Continue" disabled={!s.cycleType} onPress={next} />;
  } else if (step === 7) {
    body = (
      <>
        {ask('When did your last one start?', 'A rough guess is fine. It sets how many petals you start with.')}
        {LAST.map(([l]) => (
          <Choice key={l} title={l} selected={last === l} onPress={() => setLast(l)} />
        ))}
      </>
    );
    cta = (
      <Button
        title="Continue"
        disabled={!last}
        onPress={() => {
          const ago = LAST.find(([l]) => l === last)?.[1] ?? null;
          update({ lastStartGuess: ago === null ? '' : addDays(dayKey(), -ago) });
          next();
        }}
      />
    );
  } else if (step === 8) {
    body = (
      <>
        <Display>A quick, honest note</Display>
        <Body style={{ marginTop: 14, color: t.ink }}>Ovella is a wellness app. It helps with everyday things: meals, movement, rest, and a record of how you feel.</Body>
        <Body style={{ marginTop: 12, color: t.ink }}>It does not diagnose or treat PCOS or any other condition, and it does not replace your doctor.</Body>
        <Body style={{ marginTop: 12, color: t.ink }}>
          Please check with a doctor before big changes to your diet or exercise, and before taking any supplement. If something feels wrong, get medical help.
        </Body>
      </>
    );
    cta = <Button title="I understand" onPress={next} />;
  } else {
    body = (
      <>
        {ask('When should I say hello?', 'One soft nudge a day. Never a guilt trip.')}
        <View style={styles.times}>
          {TIMES.map(([h, m]) => (
            <View key={`${h}${m}`} style={{ width: '48.5%' }}>
              <Choice title={timeLabel(h, m)} selected={time[0] === h && time[1] === m} onPress={() => setTime([h, m])} />
            </View>
          ))}
        </View>
      </>
    );
    cta = (
      <>
        <Button
          title="Say hello then"
          onPress={async () => {
            const ok = await scheduleDailyReminder(time[0], time[1]);
            update({ reminderOn: ok, reminderHour: time[0], reminderMinute: time[1] });
            next();
          }}
        />
        <Button title="Not now" kind="ghost" style={{ marginTop: 4 }} onPress={next} />
      </>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.wrap, { backgroundColor: step === 0 ? t.hero : t.paper, paddingTop: inset.top + 10, paddingBottom: inset.bottom + 14 }]}
    >
      {step > 0 ? (
        <View style={styles.top}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={10}
            onPress={() => {
              tap();
              go(step - 1);
            }}
            style={{ transform: [{ scaleX: -1 }] }}
          >
            <Icon name="chevron" color={t.ink} />
          </Pressable>
          <View accessible accessibilityLabel={`Step ${step} of ${QUESTIONS}`} style={styles.dots}>
            {Array.from({ length: QUESTIONS }).map((_, i) => (
              <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < step ? t.accent : t.line }} />
            ))}
          </View>
        </View>
      ) : null}
      <Animated.View style={{ flex: 1, opacity: fade }}>
        <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingTop: 24, paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
          {body}
        </ScrollView>
      </Animated.View>
      <View style={{ paddingTop: 8 }}>{cta}</View>
    </KeyboardAvoidingView>
  );
}

// The end of the quiz: her flower opens, then her real plan for today, with the reason for each part.
function Reveal({ onDone }: { onDone: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const still = useReduceMotion();
  const { s } = useStore();
  const { isPremium } = usePurchases();
  const today = dayKey();
  const plan = useMemo(() => planFor({ ...s, quizV: 2 }, today), [s, today]);
  const total = s.lastStartGuess ? daysBetween(s.lastStartGuess, today) + 1 : 1;
  const [shown, setShown] = useState(1);
  const rise = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (still) {
      setShown(total);
      rise.setValue(1);
      return;
    }
    let n = 1;
    const id = setInterval(() => {
      n += 1;
      if (n >= total) clearInterval(id);
      setShown(Math.min(n, total));
    }, Math.max(24, 1100 / total));
    Animated.timing(rise, { toValue: 1, duration: 500, delay: 700, useNativeDriver: true }).start();
    return () => clearInterval(id);
  }, [still, total, rise]);

  const petals = useMemo<Petal[]>(() => Array.from({ length: shown }, (_, i) => (total > 1 && i < 4 ? 'period' : i === shown - 1 ? 'tended' : 'quiet')), [shown, total]);
  const diet = DIETS.find(([d]) => d === s.diet)?.[1] ?? '';
  const level = LEVELS.find(([n]) => n === s.level)?.[1].toLowerCase() ?? 'gentle';
  const hard = HARD.find(([id]) => id === s.hard);
  const goal = s.goals[0]?.toLowerCase() ?? 'a kinder day';
  const quick = s.hard === 'time' || s.hard === 'tired';

  const rows: [IconName, string, string, string, boolean][] = [
    ['meal', `Breakfast, ${plan.meals.breakfast.mins} min`, plan.meals.breakfast.name, [quick ? 'Quick to make' : 'Easy to make', s.diet === 'any' ? 'nothing off the menu' : diet.toLowerCase()].join(', '), true],
    ['habit', 'One small habit', plan.habit.text, `Because you picked \u201C${goal}\u201D`, true],
    ['move', `Movement, ${plan.move.mins} min`, plan.move.name, quick ? `Kept short, at a ${level} level` : `At a ${level} level, like you said`, false],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={{ position: 'absolute', top: -600, left: 0, right: 0, height: 600, backgroundColor: t.hero }} />
        <View style={[styles.hero, { backgroundColor: t.hero, paddingTop: inset.top + 20 }]}>
          <Bloom petals={petals} size={200} label="Your first flower" />
          <Text accessibilityRole="header" style={{ fontFamily: FONTS.display, fontSize: 32, lineHeight: 40, color: t.ink, marginTop: 14, textAlign: 'center' }}>
            {s.name.trim() ? `${s.name.trim()}, this is yours` : 'This one is yours'}
          </Text>
          <Body style={{ color: t.ink, textAlign: 'center', marginTop: 6 }}>
            {total > 1 ? `Your flower starts with about ${total} petals. It gets a new one every day.` : 'Your flower starts with one petal. It gets a new one every day.'}
          </Body>
        </View>
        <Animated.View style={{ paddingHorizontal: 20, opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}>
          <Text accessibilityRole="header" style={{ fontFamily: FONTS.display, fontSize: 22, lineHeight: 29, color: t.ink, marginTop: 26, marginBottom: 12 }}>
            Your plan for today
          </Text>
          <Card style={{ paddingVertical: 4 }}>
            {rows.map(([icon, label, title, why, free], i) => (
              <View key={label} style={[styles.row, i ? { borderTopWidth: 1, borderColor: t.line } : null]}>
                <Icon name={icon} size={26} color={t.accent} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FONTS.medium, fontSize: 13, color: t.faint }}>{label}</Text>
                  <Text style={{ fontFamily: FONTS.bold, fontSize: 17, lineHeight: 23, color: t.ink }}>{title}</Text>
                  <Body style={{ fontSize: 14, lineHeight: 20, marginTop: 1 }}>{why}</Body>
                </View>
                {!isPremium ? <Text style={{ fontFamily: FONTS.bold, fontSize: 13, color: free ? t.leaf : t.accent }}>{free ? 'Free' : 'Plus'}</Text> : null}
              </View>
            ))}
          </Card>
          <View style={[styles.promise, { backgroundColor: t.hero }]}>
            <Text style={{ fontFamily: FONTS.display, fontSize: 20, lineHeight: 27, color: t.ink }}>{hard ? hard[2] : 'One clear plan, no rules'}</Text>
            <Body style={{ color: t.ink, fontSize: 15, marginTop: 6 }}>
              Miss a day, or ten, and your flower keeps growing. On a hard day, tap “Make today lighter” and I’ll leave you just one small thing.
            </Body>
          </View>
        </Animated.View>
      </ScrollView>
      <View style={{ paddingHorizontal: 22, paddingTop: 10, paddingBottom: inset.bottom + 14 }}>
        <Button title="Start today" onPress={onDone} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 22 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 32 },
  dots: { flex: 1, flexDirection: 'row', gap: 5, marginRight: 8 },
  input: { borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 18, height: 58, fontSize: 18, fontFamily: FONTS.medium },
  times: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  hero: { alignItems: 'center', paddingHorizontal: 24, paddingBottom: 26, borderBottomLeftRadius: 36, borderBottomRightRadius: 36 },
  row: { flexDirection: 'row', gap: 14, paddingVertical: 15 },
  promise: { borderRadius: 28, padding: 20, marginTop: 14 },
});
