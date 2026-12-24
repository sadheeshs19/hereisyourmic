import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { arabic, arabicNumber, english, HAS_ENGLISH, surah } from './data/quran';
import { useStore } from './store';
import { FONTS } from './theme';
import { tap, useTheme } from './ui';

export function shareVerse(s: number, a: number, to?: number) {
  const end = to ?? a;
  const ar: string[] = [];
  const en: string[] = [];
  for (let i = a; i <= end; i++) {
    ar.push(arabic(s, i));
    if (HAS_ENGLISH) en.push(english(s, i));
  }
  const label = `${surah(s).tr} ${s}:${a}${end !== a ? `\u2013${end}` : ''}`;
  Share.share({ message: `${ar.join(' ')}\n\n${en.join(' ')}\n\n${label}`.replace(/\n\n\n\n/g, '\n\n') }).catch(() => {});
}

// One verse: Arabic, then the English meaning. Tapping it opens the verse actions.
export function Verse({ s, a, onPress, compact }: { s: number; a: number; onPress?: () => void; compact?: boolean }) {
  const t = useTheme();
  const { s: st } = useStore();
  const marked = st.bookmarks.some((b) => b.s === s && b.a === a);
  const note = st.notes[`${s}:${a}`];
  const showAr = st.showArabic || !HAS_ENGLISH || !st.showEnglish;
  const showEn = HAS_ENGLISH && st.showEnglish;
  return (
    <Pressable
      onPress={
        onPress
          ? () => {
              tap();
              onPress();
            }
          : undefined
      }
      style={({ pressed }) => [styles.wrap, { borderColor: t.line, opacity: pressed ? 0.85 : 1, paddingVertical: compact ? 12 : 18 }]}
    >
      <View style={styles.top}>
        <View style={[styles.num, { borderColor: marked ? t.accent : t.line, backgroundColor: marked ? t.accent : 'transparent' }]}>
          <Text style={{ fontFamily: FONTS.bold, fontSize: 11, color: marked ? t.accentInk : t.soft }}>{a}</Text>
        </View>
        {note ? <Text style={{ fontFamily: FONTS.medium, fontSize: 12, color: t.goldInk }}>{'\u270E'} note</Text> : null}
      </View>
      {showAr ? (
        <Text style={{ fontFamily: FONTS.arabic, fontSize: st.arabicSize, lineHeight: st.arabicSize * 2.05, color: t.ink, textAlign: 'right', writingDirection: 'rtl' }}>
          {arabic(s, a)}
          <Text style={{ color: t.goldInk }}>{` \uFD3F${arabicNumber(a)}\uFD3E`}</Text>
        </Text>
      ) : null}
      {showEn ? (
        <Text style={{ fontFamily: FONTS.verse, fontSize: 19, lineHeight: 28, color: showAr ? t.soft : t.ink, marginTop: showAr ? 8 : 0 }}>{english(s, a)}</Text>
      ) : null}
      {note ? (
        <View style={[styles.note, { backgroundColor: t.wash }]}>
          <Text style={{ fontFamily: FONTS.body, fontSize: 14, color: t.ink, lineHeight: 20 }}>{note}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { borderBottomWidth: StyleSheet.hairlineWidth },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  num: { minWidth: 28, height: 28, paddingHorizontal: 6, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  note: { marginTop: 10, padding: 12, borderRadius: 12 },
});
