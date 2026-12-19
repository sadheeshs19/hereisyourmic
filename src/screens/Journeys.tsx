import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FEELINGS, JOURNEYS } from '../data/content';
import { usePurchases } from '../purchases';
import { useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Display, Label, tap, useTheme } from '../ui';

export function Journeys({ openJourney, openFeeling, openPaywall }: { openJourney: (id: string) => void; openFeeling: (id: string) => void; openPaywall: (r?: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s } = useStore();
  const { isPremium } = usePurchases();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.paper }} contentContainerStyle={{ paddingTop: inset.top + 18, paddingHorizontal: 20, paddingBottom: 30 }}>
      <Display>Journeys</Display>
      <Body style={{ marginTop: 4 }}>The women whose stories the Quran tells, in their own verses.</Body>
      {JOURNEYS.map((j, i) => {
        const locked = !j.free && !isPremium;
        const done = s.journeysDone.includes(j.id);
        return (
          <Pressable
            key={j.id}
            onPress={() => (tap(), locked ? openPaywall('Walk with the women of the Quran') : openJourney(j.id))}
            style={({ pressed }) => [styles.card, { backgroundColor: i % 2 ? t.card : t.wash, borderColor: t.line, opacity: pressed ? 0.9 : 1 }]}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Label style={{ color: done ? t.gold : t.accent }}>{done ? 'Read \u2713' : `${j.passages.length} ${j.passages.length === 1 ? 'passage' : 'passages'}`}</Label>
              {locked ? <Text style={{ fontFamily: FONTS.bold, fontSize: 11, color: t.faint }}>PREMIUM</Text> : j.free && !isPremium ? <Text style={{ fontFamily: FONTS.bold, fontSize: 11, color: t.accent }}>FREE</Text> : null}
            </View>
            <Text style={{ fontFamily: FONTS.display, fontSize: 27, color: t.ink, marginTop: 6 }}>{j.title}</Text>
            <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 17, color: t.soft }}>{j.who}</Text>
          </Pressable>
        );
      })}
      <Text style={{ fontFamily: FONTS.display, fontSize: 24, color: t.ink, marginTop: 28 }}>Verses for how you feel</Text>
      <View style={styles.grid}>
        {FEELINGS.map((f) => {
          const locked = !f.free && !isPremium;
          return (
            <Pressable
              key={f.id}
              onPress={() => (tap(), locked ? openPaywall('Verses for every feeling') : openFeeling(f.id))}
              style={({ pressed }) => [styles.tile, { backgroundColor: t.card, borderColor: t.line, opacity: pressed ? 0.85 : 1 }]}
            >
              <Text style={{ fontFamily: FONTS.bold, fontSize: 15, color: t.ink }}>{f.label}</Text>
              <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: t.faint, marginTop: 2 }}>{locked ? 'Premium' : `${f.refs.length} passages`}</Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 22, borderWidth: 1, padding: 18, marginTop: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  tile: { width: '48%', borderRadius: 16, borderWidth: 1, padding: 14 },
});
