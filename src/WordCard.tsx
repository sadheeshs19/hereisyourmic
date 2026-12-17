import * as Speech from 'expo-speech';
import { Share, StyleSheet, Text, View } from 'react-native';
import { categoryOf, type Word } from './data';
import { useStore } from './store';
import { FONTS } from './theme';
import { IconButton, Label, useTheme } from './ui';

export function speak(word: Word) {
  Speech.stop().catch(() => {});
  Speech.speak(word.word, { rate: 0.85 });
}

// Puts the word itself in italics inside its example sentence.
function Example({ word, text }: { word: string; text: string }) {
  const t = useTheme();
  const stem = word.toLowerCase().replace(/e$/, '').slice(0, Math.max(4, word.length - 2));
  const parts = text.split(/(\s+)/);
  return (
    <Text style={[styles.example, { color: t.soft }]}>
      {parts.map((p, i) =>
        p.toLowerCase().replace(/[^a-z-]/g, '').startsWith(stem) ? (
          <Text key={i} style={{ fontFamily: FONTS.displayItalic, color: t.ink }}>
            {p}
          </Text>
        ) : (
          p
        ),
      )}
    </Text>
  );
}

export function WordCard({ word, compact }: { word: Word; compact?: boolean }) {
  const t = useTheme();
  const { s, toggle } = useStore();
  const saved = s.saved.includes(word.id);
  const learned = s.learned.includes(word.id);
  const cat = categoryOf(word.category);
  const size = word.word.length > 12 ? 40 : word.word.length > 9 ? 48 : 58;

  return (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line }, compact && { flex: 0 }]}>
      <View style={styles.top}>
        <View style={[styles.tag, { backgroundColor: t.dark ? t.line : cat.tint }]}>
          <Text style={{ fontFamily: FONTS.medium, fontSize: 12, color: t.dark ? t.ink : '#2A2433' }}>{cat.title}</Text>
        </View>
        <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 15, color: t.faint }}>{word.pos}</Text>
      </View>

      <View style={[styles.middle, compact && { paddingVertical: 28 }]}>
        <Text adjustsFontSizeToFit numberOfLines={1} style={{ fontFamily: FONTS.display, fontSize: size, color: t.ink, letterSpacing: -1.2 }}>
          {word.word}
        </Text>
        <Text style={{ fontFamily: FONTS.medium, fontSize: 15, color: t.accent, marginTop: 6, letterSpacing: 0.6 }}>{word.say}</Text>
        <View style={[styles.rule, { backgroundColor: t.line }]} />
        <Text style={{ fontFamily: FONTS.body, fontSize: 19, lineHeight: 28, color: t.ink, textAlign: 'center' }}>{word.meaning}</Text>
        <View style={{ height: 18 }} />
        <Label>For example</Label>
        <Example word={word.word} text={word.example} />
      </View>

      <View style={styles.actions}>
        <IconButton glyph={'\u{1F50A}'} label="Hear it" onPress={() => speak(word)} />
        <IconButton glyph={saved ? '\u2665' : '\u2661'} label={saved ? 'Saved' : 'Save'} active={saved} onPress={() => toggle('saved', word.id)} />
        <IconButton glyph={'\u2713'} label={learned ? 'Known' : 'I know it'} active={learned} onPress={() => toggle('learned', word.id)} />
        <IconButton
          glyph={'\u2197'}
          label="Share"
          onPress={() => Share.share({ message: `${word.word} (${word.pos}): ${word.meaning}\n\u201C${word.example}\u201D` }).catch(() => {})}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 32, borderWidth: 1, padding: 22, justifyContent: 'space-between' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  middle: { alignItems: 'center', paddingHorizontal: 6 },
  rule: { width: 36, height: 2, borderRadius: 1, marginVertical: 22 },
  example: { fontFamily: FONTS.body, fontSize: 16, lineHeight: 24, textAlign: 'center', marginTop: 8 },
  actions: { flexDirection: 'row', justifyContent: 'space-between' },
});
