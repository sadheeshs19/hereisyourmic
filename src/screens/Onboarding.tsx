import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArchWindow, Icon, Star, type IconName } from '../art';
import { INTENTIONS, START_FOR } from '../data/content';
import { arabic, english, surah, TOTAL_VERSES } from '../data/quran';
import { scheduleDailyReminder, timeLabel } from '../reminders';
import { useStore, type State } from '../store';
import { CREAM, FONTS, SKY_GOLD } from '../theme';
import { Body, Button, Choice, Display, tap, useTheme } from '../ui';

const RHYTHMS: { id: State['rhythm']; title: string; sub: string }[] = [
  { id: 'morning', title: 'In the morning', sub: 'Before the day gets loud' },
  { id: 'evening', title: 'In the evening', sub: 'When things slow down' },
  { id: 'both', title: 'A little of both', sub: 'A verse to begin, a verse to end' },
];
const GOALS = [
  { n: 5, title: '5 verses', sub: 'About 3 minutes a day' },
  { n: 10, title: '10 verses', sub: 'About 6 minutes a day' },
  { n: 20, title: '20 verses', sub: 'About 12 minutes a day' },
  { n: 40, title: '40 verses', sub: 'About 25 minutes a day' },
];
const MORNING = [5, 6, 7, 8];
const EVENING = [19, 20, 21, 22];

/** Plain arithmetic, said plainly: how long the whole Quran takes at this pace. */
export function paceLabel(perDay: number) {
  const months = Math.round(TOTAL_VERSES / perDay / 30.4);
  if (months < 12) return `about ${months} months`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return `about ${y} ${y === 1 ? 'year' : 'years'}${m ? ` and ${m} ${m === 1 ? 'month' : 'months'}` : ''}`;
}

function PlanLine({ i, icon, title, sub }: { i: number; icon: IconName; title: string; sub: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((still) => {
      if (!live) return;
      if (still) v.setValue(1);
      else Animated.timing(v, { toValue: 1, duration: 550, delay: 500 + i * 260, useNativeDriver: true }).start();
    });
    return () => {
      live = false;
    };
  }, [v, i]);
  return (
    <Animated.View style={[styles.line, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }]}>
      <Icon name={icon} size={26} color={SKY_GOLD} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: FONTS.display, fontSize: 19, lineHeight: 25, color: CREAM }}>{title}</Text>
        <Text style={{ fontFamily: FONTS.body, fontSize: 15, lineHeight: 21, color: CREAM, opacity: 0.88, marginTop: 1 }}>{sub}</Text>
      </View>
    </Animated.View>
  );
}

export function Onboarding({ onDone }: { onDone: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, update } = useStore();
  const [step, setStep] = useState(0);
  const [rhythm, setRhythm] = useState<State['rhythm'] | ''>('');
  const [mHour, setM] = useState(7);
  const [eHour, setE] = useState(21);
  const [gentle, setGentle] = useState<boolean | null>(null);
  const [asking, setAsking] = useState(false);
  const last = 6;
  const next = () => setStep((x) => x + 1);

  // The second half of 13:28, in Arabic and in Pickthall's English.
  const en = english(13, 28);
  const cut = en.indexOf('Verily in the remembrance');
  const heroEn = cut >= 0 ? en.slice(cut) : '';
  const name = s.name.trim();

  const remind = async (yes: boolean) => {
    if (yes) {
      setAsking(true);
      const main = rhythm === 'evening' ? eHour : mHour;
      const ok = await scheduleDailyReminder(main, 0);
      const second = ok && rhythm === 'both' ? await scheduleDailyReminder(eHour, 0, 'second') : false;
      update({ reminderOn: ok, reminderHour: main, reminderMinute: 0, secondOn: second, secondHour: eHour });
      setAsking(false);
    }
    next();
  };

  if (step === 0) {
    return (
      <LinearGradient colors={t.sky.night} locations={[0, 0.6, 1]} style={{ flex: 1, paddingTop: inset.top + 20, paddingBottom: inset.bottom + 14, paddingHorizontal: 24 }}>
        <StatusBar style="light" />
        <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
          <ArchWindow width={200} sky={t.sky.evening} p={0.3} gold={SKY_GOLD} moon={CREAM} />
          <Text accessibilityRole="header" style={{ fontFamily: FONTS.display, fontSize: 46, lineHeight: 56, color: CREAM, marginTop: 20 }}>Ayelle</Text>
          <Text style={{ fontFamily: FONTS.body, fontSize: 17, lineHeight: 25, color: CREAM, textAlign: 'center', marginTop: 4 }}>The Quran, in the rhythm of a woman{'\u2019'}s life.</Text>
          <Text style={{ fontFamily: FONTS.arabic, fontSize: 25, lineHeight: 56, color: SKY_GOLD, textAlign: 'center', writingDirection: 'rtl', marginTop: 20 }}>{arabic(13, 28).split(' ').slice(-5).join(' ')}</Text>
          <Text style={{ fontFamily: FONTS.verseItalic, fontSize: 18, lineHeight: 25, color: CREAM, textAlign: 'center' }}>{`${heroEn ? `${heroEn}\n` : ''}Ar-Ra\u2019d 13:28`}</Text>
        </ScrollView>
        <Button kind="cream" title="Begin" onPress={next} />
        <Text style={styles.small}>Reading the whole Quran is always free.</Text>
      </LinearGradient>
    );
  }

  if (step === last) {
    const start = surah(s.start);
    const m = rhythm !== 'evening';
    const e = rhythm !== 'morning';
    const lines: [IconName, string, string][] = [
      ...(m ? [['sun', `Morning${s.reminderOn ? `, ${timeLabel(mHour, 0)}` : ''}`, 'One verse, one dua, one intention'] as [IconName, string, string]] : []),
      ['read', `${s.dailyGoal} verses, from ${start.tr}`, `${GOALS.find((g) => g.n === s.dailyGoal)?.sub ?? 'A few minutes a day'}, Arabic with the meaning`],
      ...(e ? [['moon', `Evening${s.reminderOn ? `, ${timeLabel(eHour, 0)}` : ''}`, 'One verse, one dua, one reflection'] as [IconName, string, string]] : []),
      ...(gentle ? [['leaf', 'Gentle days', 'Your streak rests when you do'] as [IconName, string, string]] : []),
    ];
    return (
      <LinearGradient colors={t.sky[m ? 'morning' : 'evening']} locations={[0, 0.75, 1]} style={{ flex: 1, paddingTop: inset.top + 20, paddingBottom: inset.bottom + 14, paddingHorizontal: 24 }}>
        <StatusBar style="light" />
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
          <View style={{ alignItems: 'center' }}>
            <ArchWindow width={132} sky={t.sky.evening} p={0.12} gold={SKY_GOLD} moon={CREAM} />
          </View>
          <Text accessibilityRole="header" style={{ fontFamily: FONTS.display, fontSize: 31, lineHeight: 39, color: CREAM, textAlign: 'center', marginTop: 16 }}>{name ? `${name}, this is your day` : 'This is your day'}</Text>
          <Text style={{ fontFamily: FONTS.verseItalic, fontSize: 19, lineHeight: 26, color: CREAM, textAlign: 'center', marginTop: 4 }}>{INTENTIONS.find((i) => i.id === s.intention)?.title}</Text>
          <View style={styles.planBox}>
            {lines.map(([icon, a, b], i) => (
              <PlanLine key={a} i={i} icon={icon} title={a} sub={b} />
            ))}
          </View>
          <Text style={{ fontFamily: FONTS.body, fontSize: 15, lineHeight: 22, color: CREAM, textAlign: 'center', marginTop: 16 }}>
            {`At this pace the whole Quran takes ${paceLabel(s.dailyGoal)}. Change it any time.${rhythm === 'both' ? ' One quiet moment a day is free, and Premium opens both.' : ''}`}
          </Text>
        </ScrollView>
        <Button kind="cream" title="Begin my first day" onPress={onDone} style={{ marginTop: 12 }} />
      </LinearGradient>
    );
  }

  let body: React.ReactNode = null;
  let footer: React.ReactNode = null;

  if (step === 1) {
    body = (
      <>
        <Display>What should we call you?</Display>
        <Body style={{ marginTop: 6 }}>For your greeting only. It stays on this phone.</Body>
        <TextInput
          value={s.name}
          onChangeText={(v) => update({ name: v })}
          accessibilityLabel="Your first name"
          placeholder="Your first name"
          placeholderTextColor={t.faint}
          autoCapitalize="words"
          returnKeyType="next"
          onSubmitEditing={next}
          style={[styles.input, { borderColor: t.line, backgroundColor: t.card, color: t.ink }]}
        />
      </>
    );
    footer = <Button title={name ? 'Continue' : 'Skip'} kind={name ? 'primary' : 'outline'} onPress={next} />;
  } else if (step === 2) {
    body = (
      <>
        <Display style={{ marginBottom: 18 }}>{name ? `${name}, what brings you here?` : 'What brings you here?'}</Display>
        {INTENTIONS.map((i) => (
          <Choice key={i.id} title={i.title} sub={i.sub} selected={s.intention === i.id} onPress={() => update({ intention: i.id, start: START_FOR[i.id] ?? 1 })} />
        ))}
      </>
    );
    footer = <Button title="Continue" onPress={next} disabled={!s.intention} />;
  } else if (step === 3) {
    const Hours = ({ list, value, set }: { list: number[]; value: number; set: (h: number) => void }) => (
      <View style={styles.hours}>
        {list.map((h) => (
          <Pressable key={h} accessibilityRole="radio" accessibilityState={{ checked: value === h }} onPress={() => (tap(), set(h))} style={[styles.hour, { borderColor: value === h ? t.accent : t.line, backgroundColor: value === h ? t.wash : t.card }]}>
            <Text style={{ fontFamily: FONTS.medium, fontSize: 15, color: t.ink }}>{timeLabel(h, 0)}</Text>
          </Pressable>
        ))}
      </View>
    );
    body = (
      <>
        <Display style={{ marginBottom: 18 }}>When is your quiet moment?</Display>
        {RHYTHMS.map((r) => (
          <Choice key={r.id} title={r.title} sub={r.sub} selected={rhythm === r.id} onPress={() => (setRhythm(r.id), update({ rhythm: r.id }))} />
        ))}
        {rhythm === 'morning' || rhythm === 'both' ? <Hours list={MORNING} value={mHour} set={setM} /> : null}
        {rhythm === 'evening' || rhythm === 'both' ? <Hours list={EVENING} value={eHour} set={setE} /> : null}
      </>
    );
    footer = (
      <>
        <Button title={rhythm === 'both' ? 'Remind me at these times' : 'Remind me then'} onPress={() => remind(true)} disabled={!rhythm || asking} />
        <Button title="No reminders" kind="ghost" onPress={() => remind(false)} disabled={!rhythm || asking} style={{ marginTop: 4 }} />
      </>
    );
  } else if (step === 4) {
    body = (
      <>
        <Display>How much feels right each day?</Display>
        <Body style={{ marginTop: 6, marginBottom: 18 }}>Small and steady is a good place to start.</Body>
        {GOALS.map((g) => (
          <Choice key={g.n} title={g.title} sub={g.sub} selected={s.dailyGoal === g.n} onPress={() => update({ dailyGoal: g.n })} />
        ))}
      </>
    );
    footer = <Button title="Continue" onPress={next} />;
  } else {
    body = (
      <>
        <View style={[styles.leaf, { backgroundColor: t.wash }]}>
          <Icon name="leaf" size={32} color={t.accent} />
        </View>
        <Display style={{ marginTop: 16 }}>Some days ask for less</Display>
        <Body style={{ marginTop: 8, marginBottom: 20 }}>On your period, after a birth, or when you{'\u2019'}re unwell, gentle mode lets your streak rest instead of break. Only you can see it.</Body>
        <Choice title="Keep it in my plan" sub={'I\u2019ll turn it on when I need it'} selected={gentle === true} onPress={() => setGentle(true)} />
        <Choice title="Not for me" sub="You can find it on Today if that changes" selected={gentle === false} onPress={() => setGentle(false)} />
      </>
    );
    footer = <Button title="Show my plan" onPress={next} disabled={gentle === null} />;
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.paper }}>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      <View style={{ flex: 1, paddingTop: inset.top + 8, paddingBottom: inset.bottom + 14, paddingHorizontal: 22 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={12} onPress={() => setStep(step - 1)} style={{ width: 44, height: 44, justifyContent: 'center' }}>
            <Text style={{ fontSize: 28, color: t.ink }}>{'\u2039'}</Text>
          </Pressable>
          <View accessible accessibilityLabel={`Step ${step} of 5`} style={{ flexDirection: 'row', gap: 9, alignItems: 'center' }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} size={i === step ? 16 : 11} color={i <= step ? t.gold : t.line} />
            ))}
          </View>
          <View style={{ width: 44 }} />
        </View>
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: 18, paddingBottom: 20 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {body}
        </ScrollView>
        {footer}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  small: { fontFamily: FONTS.medium, fontSize: 14, color: CREAM, textAlign: 'center', marginTop: 12 },
  input: { marginTop: 22, height: 60, borderRadius: 16, borderWidth: 1, paddingHorizontal: 18, fontSize: 19, fontFamily: FONTS.medium },
  hours: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  hour: { borderWidth: 1.5, borderRadius: 999, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center' },
  leaf: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  planBox: { marginTop: 20, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(235,203,146,0.55)', backgroundColor: 'rgba(33,12,32,0.34)', paddingHorizontal: 18, paddingVertical: 6 },
  line: { flexDirection: 'row', gap: 16, alignItems: 'center', paddingVertical: 13 },
});
