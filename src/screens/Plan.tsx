import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TOTAL_VERSES } from '../data/quran';
import { dayKey, useStore } from '../store';
import { Body, Button, Choice, Display, Label, useTheme } from '../ui';
import { TopBar } from './Reader';

const OPTIONS = [
  { days: 30, title: '30 days', sub: 'About 208 verses a day, like a Ramadan khatm' },
  { days: 60, title: '60 days', sub: 'About 104 verses a day' },
  { days: 90, title: '3 months', sub: 'About 70 verses a day' },
  { days: 180, title: '6 months', sub: 'About 35 verses a day' },
  { days: 365, title: 'One year', sub: 'About 17 verses a day' },
];

export function Plan({ onBack }: { onBack: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, update } = useStore();
  const left = TOTAL_VERSES - s.read.length;
  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <TopBar title="Khatm plan" onBack={onBack} />
      <View style={{ flex: 1, padding: 22, paddingBottom: inset.bottom + 16 }}>
        <Label style={{ color: t.goldInk }}>Finish the Quran</Label>
        <Display style={{ marginTop: 6 }}>How long would you like to take?</Display>
        <Body style={{ marginTop: 6, marginBottom: 18 }}>
          {s.read.length ? `You have ${left.toLocaleString()} verses left. ` : ''}Gentle days don{'\u2019'}t count against you: the plan spreads what{'\u2019'}s left over the days remaining.
        </Body>
        {OPTIONS.map((o) => (
          <Choice key={o.days} title={o.title} sub={o.sub} selected={s.plan?.days === o.days} onPress={() => update({ plan: { days: o.days, start: dayKey() } })} />
        ))}
        <View style={{ flex: 1 }} />
        {s.plan ? <Button title="Stop my plan" kind="ghost" onPress={() => (update({ plan: null }), onBack())} /> : null}
        <Button title="Done" onPress={onBack} disabled={!s.plan} />
      </View>
    </View>
  );
}
