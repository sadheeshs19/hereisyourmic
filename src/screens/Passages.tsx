import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FEELINGS, JOURNEYS } from '../data/content';
import { globalIndex, refLabel, verses, type Ref } from '../data/quran';
import { useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Button, Display, Label, tap, useTheme } from '../ui';
import { shareVerse, Verse } from '../Verse';
import { ReadingOptions, TopBar, VerseSheet } from './Reader';

function Passage({ r, note, onVerse, onOpen }: { r: Ref; note?: string; onVerse: (s: number, a: number) => void; onOpen: (s: number, a: number) => void }) {
  const t = useTheme();
  return (
    <View style={{ marginTop: 26 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={() => (tap(), onOpen(r.s, r.from))}>
          <Text style={{ fontFamily: FONTS.bold, fontSize: 13, color: t.accent, letterSpacing: 0.5 }}>{`${refLabel(r)}  \u203A`}</Text>
        </Pressable>
        <Pressable onPress={() => (tap(), shareVerse(r.s, r.from, r.to))} hitSlop={10}>
          <Text style={{ fontFamily: FONTS.medium, fontSize: 13, color: t.faint }}>Share</Text>
        </Pressable>
      </View>
      {note ? <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 18, color: t.soft, marginTop: 4, lineHeight: 24 }}>{note}</Text> : null}
      {verses(r).map((v) => (
        <Verse key={`${v.s}:${v.a}`} s={v.s} a={v.a} compact onPress={() => onVerse(v.s, v.a)} />
      ))}
    </View>
  );
}

export function Passages({
  kind,
  id,
  onBack,
  openPaywall,
  openReader,
}: {
  kind: 'journey' | 'feeling';
  id: string;
  onBack: () => void;
  openPaywall: (r?: string) => void;
  openReader: (s: number, a: number) => void;
}) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s: st, update, markRead } = useStore();
  const [sheet, setSheet] = useState<{ s: number; a: number } | null>(null);
  const [opts, setOpts] = useState(false);
  const journey = kind === 'journey' ? JOURNEYS.find((j) => j.id === id) : undefined;
  const feeling = kind === 'feeling' ? FEELINGS.find((f) => f.id === id) : undefined;
  const items = journey ? journey.passages : (feeling?.refs ?? []).map((ref) => ({ ref, note: '' }));
  const done = journey ? st.journeysDone.includes(journey.id) : false;

  const finish = () => {
    const idx = items.flatMap((p) => verses(p.ref).map((v) => globalIndex(v.s, v.a)));
    markRead(idx);
    if (journey && !done) update({ journeysDone: [...st.journeysDone, journey.id] });
    onBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <TopBar
        title={journey ? 'Women of the Quran' : 'Verses for how you feel'}
        onBack={onBack}
        right={
          <Pressable accessibilityLabel="Reading options" hitSlop={12} onPress={() => (tap(), setOpts(true))}>
            <Text style={{ fontFamily: FONTS.bold, fontSize: 16, color: t.ink }}>Aa</Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: inset.bottom + 30 }}>
        <Label style={{ color: t.accent }}>{journey ? 'Journey' : 'When you feel'}</Label>
        <Display style={{ marginTop: 6 }}>{journey ? journey.title : feeling?.label}</Display>
        {journey ? (
          <>
            <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 19, color: t.soft, marginTop: 2 }}>{journey.who}</Text>
            <Body style={{ marginTop: 12 }}>{journey.intro}</Body>
          </>
        ) : (
          <Body style={{ marginTop: 8 }}>Read slowly. Stay with the verse that speaks to you.</Body>
        )}
        {items.map((p) => (
          <Passage key={refLabel(p.ref)} r={p.ref} note={p.note} onVerse={(s, a) => setSheet({ s, a })} onOpen={openReader} />
        ))}
        <Button title={journey ? (done ? 'Read again later' : 'I\u2019ve read this journey') : 'Done'} onPress={finish} style={{ marginTop: 28 }} />
      </ScrollView>
      <VerseSheet target={sheet} onClose={() => setSheet(null)} openPaywall={openPaywall} />
      <ReadingOptions visible={opts} onClose={() => setOpts(false)} />
    </View>
  );
}
