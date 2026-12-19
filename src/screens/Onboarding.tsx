import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { arabic, english } from '../data/quran';
import { INTENTIONS } from '../data/content';
import { scheduleDailyReminder, timeLabel } from '../reminders';
import { useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Button, Choice, Display, Label, useTheme } from '../ui';

const GOALS = [
  { n: 5, title: '5 verses a day', sub: 'About 3 minutes' },
  { n: 10, title: '10 verses a day', sub: 'About 6 minutes' },
  { n: 20, title: '20 verses a day', sub: 'About 12 minutes' },
  { n: 40, title: '40 verses a day', sub: 'Finish the Quran in about 5 months' },
];
const TIMES = [
  { h: 6, m: 0, sub: 'After Fajr' },
  { h: 13, m: 0, sub: 'At lunch' },
  { h: 20, m: 0, sub: 'In the evening' },
  { h: 22, m: 0, sub: 'Before sleep' },
];

export function Onboarding({ onDone }: { onDone: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, update } = useStore();
  const [step, setStep] = useState(0);
  const [time, setTime] = useState<number | null>(2);
  const steps = 5;

  const next = () => setStep((x) => x + 1);
  // The second half of 13:28, in Arabic and (when the translation is bundled) in Pickthall's English.
  const en1328 = english(13, 28);
  const cut = en1328.indexOf('Verily in the remembrance');
  const heroEn = cut >= 0 ? en1328.slice(cut) : '';

  const finish = async (withReminder: boolean) => {
    if (withReminder && time !== null) {
      const tm = TIMES[time];
      const ok = await scheduleDailyReminder(tm.h, tm.m);
      update({ reminderOn: ok, reminderHour: tm.h, reminderMinute: tm.m });
    }
    onDone();
  };

  let body: React.ReactNode = null;
  let footer: React.ReactNode = null;

  if (step === 0) {
    body = (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text style={{ fontFamily: FONTS.arabic, fontSize: 30, lineHeight: 64, color: t.accent, textAlign: 'center', writingDirection: 'rtl' }}>{arabic(13, 28).split(' ').slice(-5).join(' ')}</Text>
        <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 19, color: t.soft, textAlign: 'center', marginTop: 4 }}>{heroEn ? `${heroEn} (13:28)` : 'Ar-Ra\u2019d 13:28'}</Text>
        <Display style={{ textAlign: 'center', marginTop: 36, fontSize: 44 }}>Ayelle</Display>
        <Body style={{ textAlign: 'center', marginTop: 8, fontSize: 17 }}>The Quran, made for the way you live.{'\n'}Read, understand and come back to it every day.</Body>
      </View>
    );
    footer = <Button title="Begin" onPress={next} />;
  } else if (step === 1) {
    body = (
      <>
        <Label>About you</Label>
        <Display style={{ marginTop: 8 }}>What should we call you?</Display>
        <Body style={{ marginTop: 6 }}>Only used for your greeting. It stays on this phone.</Body>
        <TextInput
          value={s.name}
          onChangeText={(name) => update({ name })}
          placeholder="Your first name"
          placeholderTextColor={t.faint}
          autoCapitalize="words"
          returnKeyType="next"
          onSubmitEditing={next}
          style={[styles.input, { borderColor: t.line, backgroundColor: t.card, color: t.ink, fontFamily: FONTS.medium }]}
        />
      </>
    );
    footer = <Button title={s.name.trim() ? 'Continue' : 'Skip'} kind={s.name.trim() ? 'primary' : 'outline'} onPress={next} />;
  } else if (step === 2) {
    body = (
      <>
        <Label>Your intention</Label>
        <Display style={{ marginTop: 8, marginBottom: 18 }}>What would you love to do with the Quran this year?</Display>
        {INTENTIONS.map((i) => (
          <Choice key={i.id} title={i.title} sub={i.sub} selected={s.intention === i.id} onPress={() => update({ intention: i.id })} />
        ))}
      </>
    );
    footer = <Button title="Continue" onPress={next} disabled={!s.intention} />;
  } else if (step === 3) {
    body = (
      <>
        <Label>Daily goal</Label>
        <Display style={{ marginTop: 8 }}>How much feels right each day?</Display>
        <Body style={{ marginTop: 6, marginBottom: 18 }}>Small and steady is best. You can change it any time.</Body>
        {GOALS.map((g) => (
          <Choice key={g.n} title={g.title} sub={g.sub} selected={s.dailyGoal === g.n} onPress={() => update({ dailyGoal: g.n })} />
        ))}
        <View style={[styles.off, { backgroundColor: t.wash }]}>
          <Text style={{ fontFamily: FONTS.bold, color: t.ink, fontSize: 15 }}>Your streak waits for you</Text>
          <Text style={{ fontFamily: FONTS.body, color: t.soft, fontSize: 14, lineHeight: 20, marginTop: 4 }}>
            On days you aren{'\u2019'}t reciting, like your period, turn on Days off. Your streak pauses instead of breaking, and you can still read the meanings.
          </Text>
        </View>
      </>
    );
    footer = <Button title="Continue" onPress={next} />;
  } else {
    body = (
      <>
        <Label>Reminder</Label>
        <Display style={{ marginTop: 8 }}>When should we remind you?</Display>
        <Body style={{ marginTop: 6, marginBottom: 18 }}>One gentle reminder a day. Nothing else.</Body>
        {TIMES.map((tm, i) => (
          <Choice key={tm.h} title={timeLabel(tm.h, tm.m)} sub={tm.sub} selected={time === i} onPress={() => setTime(i)} />
        ))}
      </>
    );
    footer = (
      <>
        <Button title="Remind me" onPress={() => finish(true)} />
        <Button title="Not now" kind="ghost" onPress={() => finish(false)} style={{ marginTop: 6 }} />
      </>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.paper }}>
      <View style={{ flex: 1, paddingTop: inset.top + 14, paddingBottom: inset.bottom + 14, paddingHorizontal: 22 }}>
        <View style={styles.dots}>
          {Array.from({ length: steps }).map((_, i) => (
            <View key={i} style={[styles.dot, { backgroundColor: i <= step ? t.accent : t.line }]} />
          ))}
        </View>
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: 20, paddingBottom: 20 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {body}
        </ScrollView>
        {footer}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: 'row', gap: 6 },
  dot: { flex: 1, height: 3, borderRadius: 2 },
  input: { marginTop: 22, height: 58, borderRadius: 16, borderWidth: 1, paddingHorizontal: 18, fontSize: 18 },
  off: { padding: 16, borderRadius: 16, marginTop: 8 },
});
