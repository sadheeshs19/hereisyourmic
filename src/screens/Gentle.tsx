import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../art';
import { usePurchases } from '../purchases';
import { daysBetween, dayKey, nextGentle, useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Button, Display, Switch, tap, useTheme } from '../ui';
import { TopBar } from './Reader';

const nice = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });

export function Gentle({ onBack, openPaywall, openDuas }: { onBack: () => void; openPaywall: (r?: string) => void; openDuas: (id: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, update, setDaysOff } = useStore();
  const { isPremium } = usePurchases();
  const day = s.daysOff ? daysBetween(s.daysOffSince, dayKey()) + 1 : 0;
  const next = nextGentle(s.gentleStarts);
  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <TopBar title="Gentle mode" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: inset.bottom + 30 }}>
        <View style={[styles.leaf, { backgroundColor: t.wash }]}>
          <Icon name="leaf" size={34} color={t.accent} filled={s.daysOff} />
        </View>
        <Display style={{ marginTop: 18 }}>{s.daysOff ? 'Rest. Your rhythm is safe.' : 'Some days ask for less'}</Display>
        <Body style={{ marginTop: 8 }}>
          {s.daysOff
            ? day > s.gentleLength
              ? `Today is day ${day}. Turn gentle mode off whenever you\u2019re ready. There is no hurry.`
              : `Today is day ${day}. Your streak is resting, and these days show as a leaf, never as missed.`
            : 'For your period, after a birth, when you\u2019re unwell, or any time. Your streak waits, and nothing counts as missed.'}
        </Body>
        <Button title={s.daysOff ? 'I\u2019m back' : 'Turn on gentle mode'} onPress={() => setDaysOff(!s.daysOff)} style={{ marginTop: 20 }} />

        <Text style={[styles.h, { color: t.ink }]}>While you rest</Text>
        {[
          ['Read the meanings', s.showArabic ? 'Show English only while you read' : 'English only is on. Tap to show Arabic again', () => update({ showArabic: !s.showArabic, showEnglish: true })],
          ['Stay with a dua', 'Words for when it feels heavy', () => openDuas('heavy')],
        ].map(([a, b, fn]) => (
          <Pressable key={a as string} accessibilityRole="button" onPress={() => (tap(), (fn as () => void)())} style={({ pressed }) => [styles.row, { borderColor: t.line, opacity: pressed ? 0.7 : 1 }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: t.ink }]}>{a as string}</Text>
              <Body style={styles.small}>{b as string}</Body>
            </View>
          </Pressable>
        ))}

        <Text style={[styles.h, { color: t.ink }]}>Follow my cycle</Text>
        <View style={[styles.row, { borderColor: t.line }]}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={[styles.rowTitle, { color: t.ink }]}>A quiet heads-up</Text>
            <Body style={styles.small}>
              {s.gentleAware && isPremium
                ? next
                  ? `Based on the dates you turned gentle mode on, the next may be around ${nice(next)}.`
                  : 'After you\u2019ve used gentle mode three times, Today will let you know when it may be near.'
                : 'Today can show a small note when gentle days may be near. Premium.'}
            </Body>
          </View>
          <Switch label="Follow my cycle" on={s.gentleAware && isPremium} onPress={() => (isPremium ? update({ gentleAware: !s.gentleAware }) : openPaywall('A rhythm that follows yours'))} />
        </View>
        <View style={{ paddingVertical: 16 }}>
          <Text style={[styles.rowTitle, { color: t.ink }]}>My gentle days usually last</Text>
          <View style={styles.pills}>
            {[3, 5, 7, 10].map((n) => {
              const on = s.gentleLength === n;
              return (
                <Pressable key={n} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => (tap(), update({ gentleLength: n }))} style={[styles.pill, { borderColor: on ? t.accent : t.line, backgroundColor: on ? t.accent : t.card }]}>
                  <Text style={{ fontFamily: FONTS.bold, fontSize: 15, color: on ? t.accentInk : t.ink }}>{`${n} days`}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        {s.gentleStarts.length ? (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              Alert.alert('Clear these dates?', 'Ayelle will forget when you turned gentle mode on. Your streak stays.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: () => update({ gentleStarts: [] }) },
              ])
            }
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <Text style={{ fontFamily: FONTS.bold, fontSize: 15, color: t.accent }}>Clear my gentle dates</Text>
          </Pressable>
        ) : null}
        <Body style={[styles.small, { color: t.faint, marginTop: 14 }]}>
          These dates stay on this phone and never appear in a notification. They are only for planning your reading, not for health or fertility. What you recite on these days is between you, Allah and the scholars you follow.
        </Body>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  leaf: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center' },
  h: { fontFamily: FONTS.display, fontSize: 21, marginTop: 32, marginBottom: 2 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  rowTitle: { fontFamily: FONTS.bold, fontSize: 16 },
  small: { fontSize: 14, lineHeight: 20, marginTop: 2 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  pill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' },
});
