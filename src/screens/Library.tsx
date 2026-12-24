import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { arabic, english, globalIndex, HAS_ENGLISH, SURAHS, surah } from '../data/quran';
import { useStore } from '../store';
import { FONTS } from '../theme';
import { Display, tap, useTheme } from '../ui';

export function Library({ openReader }: { openReader: (s: number, a?: number) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s } = useStore();
  const [tab, setTab] = useState<'surahs' | 'saved'>('surahs');
  const [q, setQ] = useState('');
  const readSet = useMemo(() => new Set(s.read), [s.read]);

  const list = useMemo(() => {
    const k = q.trim().toLowerCase().replace(/[-'\u2019 ]/g, '');
    if (!k) return SURAHS;
    return SURAHS.filter((x) => String(x.n) === k || x.tr.toLowerCase().replace(/[-'\u2019 ]/g, '').includes(k) || x.en.toLowerCase().replace(/ /g, '').includes(k) || x.ar.includes(q.trim()));
  }, [q]);

  const progress = (n: number) => {
    const info = surah(n);
    let c = 0;
    const g0 = globalIndex(n, 1);
    for (let i = 0; i < info.ayas; i++) if (readSet.has(g0 + i)) c++;
    return c / info.ayas;
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.paper, paddingTop: inset.top + 18 }}>
      <View style={{ paddingHorizontal: 20 }}>
        <Display>Read</Display>
        <View style={[styles.seg, { backgroundColor: t.wash }]}>
          {(['surahs', 'saved'] as const).map((id) => (
            <Pressable key={id} onPress={() => (tap(), setTab(id))} style={[styles.segBtn, tab === id && { backgroundColor: t.card }]}>
              <Text style={{ fontFamily: FONTS.bold, fontSize: 14, color: tab === id ? t.ink : t.soft }}>{id === 'surahs' ? 'Surahs' : `Saved (${s.bookmarks.length})`}</Text>
            </Pressable>
          ))}
        </View>
        {tab === 'surahs' ? (
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search by name or number"
            placeholderTextColor={t.faint}
            style={[styles.search, { backgroundColor: t.card, borderColor: t.line, color: t.ink, fontFamily: FONTS.body }]}
          />
        ) : null}
      </View>
      {tab === 'surahs' ? (
        <FlatList
          data={list}
          keyExtractor={(x) => String(x.n)}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
          renderItem={({ item }) => {
            const p = progress(item.n);
            return (
              <Pressable onPress={() => (tap(), openReader(item.n))} style={({ pressed }) => [styles.row, { borderColor: t.line, opacity: pressed ? 0.7 : 1 }]}>
                <View style={[styles.num, { borderColor: p >= 1 ? t.gold : t.line, backgroundColor: p >= 1 ? t.gold : 'transparent' }]}>
                  <Text style={{ fontFamily: FONTS.bold, fontSize: 12, color: p >= 1 ? '#2C1529' : t.soft, transform: [{ rotate: '-45deg' }] }}>{item.n}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FONTS.bold, fontSize: 16, color: t.ink }}>{item.tr}</Text>
                  <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: t.faint, marginTop: 1 }}>
                    {`${item.en} \u00B7 ${item.ayas} verses${p > 0 && p < 1 ? ` \u00B7 ${Math.round(p * 100)}% read` : ''}`}
                  </Text>
                </View>
                <Text style={{ fontFamily: FONTS.arabic, fontSize: 22, color: t.accent }}>{item.ar}</Text>
              </Pressable>
            );
          }}
        />
      ) : (
        <FlatList
          data={s.bookmarks}
          keyExtractor={(b) => `${b.s}:${b.a}`}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20, flexGrow: 1 }}
          ListEmptyComponent={
            <Text style={{ fontFamily: FONTS.body, color: t.faint, fontSize: 15, textAlign: 'center', marginTop: 60, lineHeight: 22 }}>
              Tap any verse while reading and choose Bookmark.{'\n'}Your saved verses will be here.
            </Text>
          }
          renderItem={({ item }) => (
            <Pressable onPress={() => (tap(), openReader(item.s, item.a))} style={({ pressed }) => [styles.saved, { borderColor: t.line, opacity: pressed ? 0.7 : 1 }]}>
              <Text style={{ fontFamily: FONTS.bold, fontSize: 13, color: t.accent }}>{`${surah(item.s).tr} ${item.s}:${item.a}`}</Text>
              <Text style={{ fontFamily: FONTS.arabic, fontSize: 20, lineHeight: 40, color: t.ink, textAlign: 'right', writingDirection: 'rtl', marginTop: 4 }}>
                {arabic(item.s, item.a)}
              </Text>
              {HAS_ENGLISH ? (
                <Text numberOfLines={2} style={{ fontFamily: FONTS.verse, fontSize: 17, lineHeight: 24, color: t.soft, marginTop: 2 }}>{english(item.s, item.a)}</Text>
              ) : null}
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  seg: { flexDirection: 'row', borderRadius: 14, padding: 4, marginTop: 14 },
  segBtn: { flex: 1, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  search: { height: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 16, fontSize: 16, marginTop: 12, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, gap: 14 },
  num: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '45deg' }] },
  saved: { paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
});
