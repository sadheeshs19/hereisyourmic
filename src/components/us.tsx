import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { MIN_SCORE, daysTogether, nextAnniversary } from '../lib/rules.ts';
import { useStore } from '../lib/store';
import { UI } from '../lib/theme';
import { Btn, Card, PadSheet, Row, T, useTheme } from './ui';

export function Us() {
  const { snap: s } = useStore();
  const t = useTheme();
  const snap = s!;
  const { since, today } = snap.pad;
  const next = since ? nextAnniversary(since, today) : null;
  const { same, total } = snap.score;
  const both = snap.rounds.filter((r) => r.theirs).length;
  const pct = total ? Math.round((same / total) * 100) : 0;
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 28 }}>
      <PadSheet style={{ marginBottom: 18 }}>
        <View style={{ padding: 20 }}>
          {since && next ? <>
            <T center c={t.mine} style={{ fontFamily: UI.bold, fontSize: 76, lineHeight: 84 }} adjustsFontSizeToFit numberOfLines={1}>{daysTogether(since, today).toLocaleString()}</T>
            <T k="strong" center c={t.ink}>days together</T>
            <T center c={t.ink} style={{ marginTop: 10 }}>{next.days === 0 ? `Happy anniversary. ${next.years} ${next.years === 1 ? 'year' : 'years'} today!` : `${next.days} ${next.days === 1 ? 'day' : 'days'} until ${next.years === 1 ? 'your first anniversary' : `${next.years} years`}`}</T>
            <Btn quiet title="Change the date" onPress={() => router.push('/since')} />
          </> : <>
            <T k="head" center c={t.ink}>When did you two begin?</T>
            <T center c={t.ink} style={{ marginVertical: 10 }}>Set the date to count your days and see your next anniversary coming.</T>
            <Btn title="Set the date" onPress={() => router.push('/since')} />
          </>}
        </View>
      </PadSheet>
      <PadSheet paper="plain" style={{ marginBottom: 18 }}>
        <View style={{ padding: 20 }}>
          <T k="head" c={t.ink}>How alike do you choose?</T>
          {total >= MIN_SCORE ? <>
            <T c={t.mine} style={{ fontFamily: UI.bold, fontSize: 48, lineHeight: 56, marginTop: 6 }}>{pct}% the same</T>
            <View accessible={false} style={{ flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', backgroundColor: t.rule, marginVertical: 8 }}><View style={{ width: `${pct}%`, backgroundColor: t.mine }} /></View>
            <T k="small" c={t.ink}>{`${same} of ${total} choices matched, from ${both} ${both === 1 ? 'round' : 'rounds'} you both finished. Just for fun: opposites do fine too.`}</T>
          </> : <T c={t.ink} style={{ marginTop: 6 }}>{`Your score appears after ${MIN_SCORE} shared choices. You have ${total} so far. Play This or That, or answer the daily question.`}</T>}
        </View>
      </PadSheet>
      <Card>
        <Row title="Theme, paper and handwriting" note="Changes the pad for both of you" onPress={() => router.push('/style')} />
        <Row title="Widgets" note="Add TwoPad to your Home or Lock Screen" onPress={() => router.push('/widget')} />
        <Row title="Earlier pages" onPress={() => router.push('/history')} />
      </Card>
    </ScrollView>
  );
}
