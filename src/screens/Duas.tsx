import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DUAS } from '../data/content';
import { refLabel, verses } from '../data/quran';
import { FONTS } from '../theme';
import { Body, Display, tap, useTheme } from '../ui';
import { shareVerse, Verse } from '../Verse';
import { TopBar, VerseSheet } from './Reader';

export function Duas({ id, onBack, openPaywall, openReader }: { id: string; onBack: () => void; openPaywall: (r?: string) => void; openReader: (s: number, a: number) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const [sheet, setSheet] = useState<{ s: number; a: number } | null>(null);
  const set = DUAS.find((d) => d.id === id) ?? DUAS[0];
  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <TopBar title="Duas" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: inset.bottom + 30 }}>
        <Display>{set.title}</Display>
        <Text style={{ fontFamily: FONTS.verseItalic, fontSize: 19, color: t.soft, marginTop: 4 }}>{set.sub}</Text>
        {set.items.map((d) => (
          <View key={refLabel(d.ref)} style={{ marginTop: 28 }}>
            <Text style={{ fontFamily: FONTS.display, fontSize: 20, lineHeight: 26, color: t.ink }}>{d.who}</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
              <Pressable accessibilityRole="button" hitSlop={12} onPress={() => (tap(), openReader(d.ref.s, d.ref.from))}>
                <Text style={{ fontFamily: FONTS.bold, fontSize: 14, color: t.accent }}>{refLabel(d.ref)}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" hitSlop={12} onPress={() => (tap(), shareVerse(d.ref.s, d.ref.from, d.ref.to))}>
                <Text style={{ fontFamily: FONTS.bold, fontSize: 14, color: t.accent }}>Share</Text>
              </Pressable>
            </View>
            {verses(d.ref).map((v) => (
              <Verse key={`${v.s}:${v.a}`} s={v.s} a={v.a} compact onPress={() => setSheet(v)} />
            ))}
          </View>
        ))}
        <Body style={{ fontSize: 14, lineHeight: 20, marginTop: 24, color: t.faint }}>Each dua is shown inside its whole verse, with nothing added or removed.</Body>
      </ScrollView>
      <VerseSheet target={sheet} onClose={() => setSheet(null)} openPaywall={openPaywall} />
    </View>
  );
}
